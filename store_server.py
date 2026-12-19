import argparse
import errno
import json
import os
import re
import smtplib
import sqlite3
import ssl
import sys
from datetime import datetime, timezone
from contextlib import contextmanager
from email.message import EmailMessage
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import unquote, urlsplit


ROOT = Path(__file__).resolve().parent
DB_PATH = ROOT / "data" / "meeraj.sqlite3"
MAX_REQUEST_BYTES = 16_384
STORE_ADMIN_EMAIL = "saminasubhan54@gmail.com"
PRODUCT_SEED = (
    ("comb", "Comb", "hair", 1100),
    ("oil", "Hair Oil", "hair", 950),
    ("perfume", "Perfume", "fragrance", 3050),
    ("cream", "Cream", "skin", 950),
    ("loofah", "Natural Loofah Bath Sponge", "bath", 450),
)
MYSQL_SCHEMA = (
    """
    CREATE TABLE IF NOT EXISTS products (
        id VARCHAR(32) NOT NULL PRIMARY KEY,
        name VARCHAR(120) NOT NULL,
        category VARCHAR(40) NOT NULL,
        price_pkr INT UNSIGNED NOT NULL,
        stock INT UNSIGNED NULL DEFAULT NULL,
        active TINYINT(1) NOT NULL DEFAULT 1,
        created_at VARCHAR(40) NOT NULL,
        updated_at VARCHAR(40) NOT NULL,
        CONSTRAINT products_price_positive CHECK (price_pkr > 0)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    """,
    """
    CREATE TABLE IF NOT EXISTS customers (
        id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(80) NOT NULL,
        email VARCHAR(254) NOT NULL DEFAULT '',
        phone VARCHAR(16) NOT NULL UNIQUE,
        city VARCHAR(80) NOT NULL DEFAULT '',
        created_at VARCHAR(40) NOT NULL,
        updated_at VARCHAR(40) NOT NULL
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    """,
    """
    CREATE TABLE IF NOT EXISTS orders (
        id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
        customer_id BIGINT UNSIGNED NOT NULL,
        status ENUM('pending_confirmation', 'confirmed', 'cancelled')
            NOT NULL DEFAULT 'pending_confirmation',
        subtotal_pkr INT UNSIGNED NOT NULL,
        created_at VARCHAR(40) NOT NULL,
        updated_at VARCHAR(40) NOT NULL,
        KEY orders_customer_id_idx (customer_id),
        KEY orders_status_created_idx (status, created_at),
        CONSTRAINT orders_customer_fk
            FOREIGN KEY (customer_id) REFERENCES customers(id),
        CONSTRAINT orders_subtotal_nonnegative CHECK (subtotal_pkr >= 0)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    """,
    """
    CREATE TABLE IF NOT EXISTS order_items (
        id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
        order_id BIGINT UNSIGNED NOT NULL,
        product_id VARCHAR(32) NOT NULL,
        product_name VARCHAR(120) NOT NULL,
        unit_price_pkr INT UNSIGNED NOT NULL,
        quantity TINYINT UNSIGNED NOT NULL,
        line_total_pkr INT UNSIGNED NOT NULL,
        KEY order_items_order_id_idx (order_id),
        KEY order_items_product_id_idx (product_id),
        CONSTRAINT order_items_order_fk
            FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
        CONSTRAINT order_items_product_fk
            FOREIGN KEY (product_id) REFERENCES products(id),
        CONSTRAINT order_items_quantity_positive CHECK (quantity > 0),
        CONSTRAINT order_items_unit_price_positive CHECK (unit_price_pkr > 0),
        CONSTRAINT order_items_line_total_positive CHECK (line_total_pkr > 0)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    """,
)


class StoreError(Exception):
    def __init__(self, status, message):
        super().__init__(message)
        self.status = status


class StoreDatabaseError(Exception):
    pass


class StoreNotificationError(Exception):
    pass


def utc_now():
    return datetime.now(timezone.utc).isoformat(timespec="seconds")


def uses_mysql(db_path=DB_PATH):
    backend = os.environ.get("STORE_DB_ENGINE", "sqlite").strip().lower()
    if backend not in {"sqlite", "mysql"}:
        raise StoreDatabaseError("STORE_DB_ENGINE must be either 'sqlite' or 'mysql'.")
    return backend == "mysql" and Path(db_path) == DB_PATH


class MySQLConnection:
    is_mysql = True

    def __init__(self, connection):
        self.connection = connection

    def execute(self, query, parameters=()):
        if query.strip().upper() == "BEGIN IMMEDIATE":
            self.connection.start_transaction()
            return None
        cursor = self.connection.cursor(dictionary=True)
        cursor.execute(query.replace("?", "%s"), parameters)
        return cursor

    def executemany(self, query, parameters):
        cursor = self.connection.cursor()
        cursor.executemany(query.replace("?", "%s"), parameters)
        return cursor

    def commit(self):
        self.connection.commit()

    def rollback(self):
        self.connection.rollback()

    def close(self):
        self.connection.close()


@contextmanager
def connect_db(db_path=DB_PATH):
    if uses_mysql(db_path):
        try:
            import mysql.connector
        except ImportError as error:
            raise StoreDatabaseError(
                "MySQL mode requires mysql-connector-python. Install it with: "
                "python -m pip install -r requirements-mysql.txt"
            ) from error

        user = os.environ.get("MYSQL_USER", "").strip()
        if not user:
            raise StoreDatabaseError("Set MYSQL_USER before starting the store in MySQL mode.")
        try:
            raw_connection = mysql.connector.connect(
                host=os.environ.get("MYSQL_HOST", "127.0.0.1"),
                port=int(os.environ.get("MYSQL_PORT", "3306")),
                user=user,
                password=os.environ.get("MYSQL_PASSWORD", ""),
                database=os.environ.get("MYSQL_DATABASE", "meeraj"),
                connection_timeout=10,
                autocommit=False,
                charset="utf8mb4",
            )
        except (mysql.connector.Error, ValueError) as error:
            raise StoreDatabaseError(
                "Could not connect to MySQL. Check MYSQL_HOST, MYSQL_PORT, "
                "MYSQL_DATABASE, MYSQL_USER, and MYSQL_PASSWORD."
            ) from error

        connection = MySQLConnection(raw_connection)
        try:
            yield connection
            connection.commit()
        except Exception:
            connection.rollback()
            raise
        finally:
            connection.close()
        return

    connection = sqlite3.connect(db_path, timeout=10)
    connection.row_factory = sqlite3.Row
    connection.execute("PRAGMA foreign_keys = ON")
    try:
        yield connection
        connection.commit()
    except Exception:
        connection.rollback()
        raise
    finally:
        connection.close()


def initialize_database(db_path=DB_PATH):
    if uses_mysql(db_path):
        with connect_db(db_path) as connection:
            for statement in MYSQL_SCHEMA:
                connection.execute(statement)
            customer_columns = {
                row["name"]
                for row in connection.execute(
                    """
                    SELECT COLUMN_NAME AS name
                    FROM information_schema.columns
                    WHERE table_schema = DATABASE()
                      AND table_name = 'customers'
                    """
                ).fetchall()
            }
            if "email" not in customer_columns:
                connection.execute(
                    "ALTER TABLE customers ADD COLUMN email VARCHAR(254) NOT NULL "
                    "DEFAULT '' AFTER name"
                )
            now = utc_now()
            connection.executemany(
                """
                INSERT IGNORE INTO products
                    (id, name, category, price_pkr, stock, active, created_at, updated_at)
                VALUES (?, ?, ?, ?, NULL, 1, ?, ?)
                """,
                [(*product, now, now) for product in PRODUCT_SEED],
            )
            connection.executemany(
                """
                UPDATE products SET name = ?, category = ?, updated_at = ?
                WHERE id = ?
                """,
                [(name, category, now, product_id) for product_id, name, category, _ in PRODUCT_SEED],
            )
            connection.execute(
                "UPDATE products SET price_pkr = ? WHERE id = ? AND price_pkr = ?",
                (1100, "comb", 1099),
            )
        return

    db_path = Path(db_path)
    db_path.parent.mkdir(parents=True, exist_ok=True)
    with connect_db(db_path) as connection:
        connection.execute("PRAGMA journal_mode = WAL")
        connection.executescript(
            """
            CREATE TABLE IF NOT EXISTS products (
                id TEXT PRIMARY KEY,
                name TEXT NOT NULL,
                category TEXT NOT NULL,
                price_pkr INTEGER NOT NULL CHECK (price_pkr > 0),
                stock INTEGER CHECK (stock IS NULL OR stock >= 0),
                active INTEGER NOT NULL DEFAULT 1 CHECK (active IN (0, 1)),
                created_at TEXT NOT NULL,
                updated_at TEXT NOT NULL
            );

            CREATE TABLE IF NOT EXISTS customers (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                name TEXT NOT NULL,
                email TEXT NOT NULL DEFAULT '',
                phone TEXT NOT NULL UNIQUE,
                city TEXT NOT NULL DEFAULT '',
                created_at TEXT NOT NULL,
                updated_at TEXT NOT NULL
            );

            CREATE TABLE IF NOT EXISTS orders (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                customer_id INTEGER NOT NULL REFERENCES customers(id),
                status TEXT NOT NULL DEFAULT 'pending_confirmation'
                    CHECK (status IN ('pending_confirmation', 'confirmed', 'cancelled')),
                subtotal_pkr INTEGER NOT NULL CHECK (subtotal_pkr >= 0),
                created_at TEXT NOT NULL,
                updated_at TEXT NOT NULL
            );

            CREATE TABLE IF NOT EXISTS order_items (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                order_id INTEGER NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
                product_id TEXT NOT NULL REFERENCES products(id),
                product_name TEXT NOT NULL,
                unit_price_pkr INTEGER NOT NULL CHECK (unit_price_pkr > 0),
                quantity INTEGER NOT NULL CHECK (quantity > 0),
                line_total_pkr INTEGER NOT NULL CHECK (line_total_pkr > 0)
            );

            CREATE INDEX IF NOT EXISTS orders_customer_id_idx ON orders(customer_id);
            CREATE INDEX IF NOT EXISTS orders_status_created_idx ON orders(status, created_at);
            """
        )
        customer_columns = {
            row["name"] for row in connection.execute("PRAGMA table_info(customers)")
        }
        if "email" not in customer_columns:
            connection.execute(
                "ALTER TABLE customers ADD COLUMN email TEXT NOT NULL DEFAULT ''"
            )
        now = utc_now()
        connection.executemany(
            """
            INSERT OR IGNORE INTO products
                (id, name, category, price_pkr, stock, active, created_at, updated_at)
            VALUES (?, ?, ?, ?, NULL, 1, ?, ?)
            """,
            [(*product, now, now) for product in PRODUCT_SEED],
        )
        connection.executemany(
            """
            UPDATE products SET name = ?, category = ?, updated_at = ?
            WHERE id = ?
            """,
            [
                (name, category, now, product_id)
                for product_id, name, category, _ in PRODUCT_SEED
            ],
        )
        connection.execute(
            "UPDATE products SET price_pkr = ? WHERE id = ? AND price_pkr = ?",
            (1100, "comb", 1099),
        )


def get_products(db_path=DB_PATH):
    with connect_db(db_path) as connection:
        rows = connection.execute(
            """
            SELECT id, name, category, price_pkr, stock
            FROM products
            WHERE active = 1
            ORDER BY CASE id
                WHEN 'comb' THEN 1
                WHEN 'oil' THEN 2
                WHEN 'perfume' THEN 3
                WHEN 'cream' THEN 4
                WHEN 'loofah' THEN 5
                ELSE 6
            END
            """
        ).fetchall()
    return [dict(row) for row in rows]


def validate_customer(customer):
    if not isinstance(customer, dict):
        raise StoreError(400, "Customer details are required.")

    name = str(customer.get("name", "")).strip()
    email = str(customer.get("email", "")).strip()
    phone = str(customer.get("phone", "")).strip()
    city = str(customer.get("city", "")).strip()
    if not name or len(name) > 80:
        raise StoreError(400, "Enter a name between 1 and 80 characters.")
    if len(email) > 254 or not re.fullmatch(r"[^@\s]+@[^@\s]+\.[^@\s]+", email):
        raise StoreError(400, "Enter a valid email address.")
    if len(city) > 80:
        raise StoreError(400, "City must be 80 characters or fewer.")

    digits = re.sub(r"\D", "", phone)
    if not 7 <= len(digits) <= 15 or not re.fullmatch(r"[+0-9()\-\s]{7,25}", phone):
        raise StoreError(400, "Enter a valid phone number.")
    if digits.startswith("00"):
        digits = digits[2:]
    elif digits.startswith("0"):
        digits = "92" + digits[1:]
    return name, email, f"+{digits}", city


def create_order(payload, db_path=DB_PATH):
    if not isinstance(payload, dict):
        raise StoreError(400, "Invalid order request.")
    name, email, phone, city = validate_customer(payload.get("customer"))
    items = payload.get("items")
    if not isinstance(items, list) or not 1 <= len(items) <= len(PRODUCT_SEED):
        raise StoreError(400, "Select at least one product.")

    quantities = {}
    for item in items:
        if not isinstance(item, dict):
            raise StoreError(400, "Invalid product in order.")
        product_id = item.get("id")
        quantity = item.get("quantity")
        if not isinstance(product_id, str) or product_id not in {
            product[0] for product in PRODUCT_SEED
        }:
            raise StoreError(400, "Unknown product.")
        if isinstance(quantity, bool) or not isinstance(quantity, int) or not 1 <= quantity <= 99:
            raise StoreError(400, "Product quantity must be between 1 and 99.")
        quantities[product_id] = quantities.get(product_id, 0) + quantity
        if quantities[product_id] > 99:
            raise StoreError(400, "Combined product quantity cannot exceed 99.")

    now = utc_now()
    with connect_db(db_path) as connection:
        connection.execute("BEGIN IMMEDIATE")
        product_rows = {}
        subtotal = 0
        for product_id, quantity in quantities.items():
            lock_clause = " FOR UPDATE" if getattr(connection, "is_mysql", False) else ""
            product = connection.execute(
                "SELECT id, name, price_pkr, stock FROM products "
                "WHERE id = ? AND active = 1" + lock_clause,
                (product_id,),
            ).fetchone()
            if product is None:
                raise StoreError(400, "A selected product is no longer available.")
            if product["stock"] is not None and quantity > product["stock"]:
                raise StoreError(409, f"Not enough stock for {product['name']}.")
            product_rows[product_id] = (product, quantity)
            subtotal += product["price_pkr"] * quantity

        customer_row = connection.execute(
            "SELECT id FROM customers WHERE phone = ?", (phone,)
        ).fetchone()
        if customer_row:
            customer_id = customer_row["id"]
            connection.execute(
                """
                UPDATE customers
                SET name = ?, email = ?, city = COALESCE(NULLIF(?, ''), city), updated_at = ?
                WHERE id = ?
                """,
                (name, email, city, now, customer_id),
            )
        else:
            cursor = connection.execute(
                """
                INSERT INTO customers (name, email, phone, city, created_at, updated_at)
                VALUES (?, ?, ?, ?, ?, ?)
                """,
                (name, email, phone, city, now, now),
            )
            customer_id = cursor.lastrowid

        cursor = connection.execute(
            """
            INSERT INTO orders (customer_id, status, subtotal_pkr, created_at, updated_at)
            VALUES (?, 'pending_confirmation', ?, ?, ?)
            """,
            (customer_id, subtotal, now, now),
        )
        order_id = cursor.lastrowid
        connection.executemany(
            """
            INSERT INTO order_items
                (order_id, product_id, product_name, unit_price_pkr, quantity, line_total_pkr)
            VALUES (?, ?, ?, ?, ?, ?)
            """,
            [
                (order_id, product_id, row["name"], row["price_pkr"], quantity,
                 row["price_pkr"] * quantity)
                for product_id, (row, quantity) in product_rows.items()
            ],
        )

    return {
        "id": order_id,
        "status": "pending_confirmation",
        "subtotal_pkr": subtotal,
        "items": [
            {
                "id": product_id,
                "name": row["name"],
                "price_pkr": row["price_pkr"],
                "quantity": quantity,
            }
            for product_id, (row, quantity) in product_rows.items()
        ],
    }


def send_order_notification(order, customer):
    smtp_host = os.environ.get("SMTP_HOST", "smtp.gmail.com")
    try:
        smtp_port = int(os.environ.get("SMTP_PORT", "587"))
    except ValueError as error:
        raise StoreNotificationError("The email notification settings are invalid.") from error
    smtp_user = os.environ.get("SMTP_USER", STORE_ADMIN_EMAIL)
    smtp_password = os.environ.get("SMTP_PASSWORD", "")
    if not smtp_user or not smtp_password:
        raise StoreNotificationError(
            "Email notifications are not configured. Set SMTP_USER and SMTP_PASSWORD."
        )

    item_lines = [
        f"- {item['name']} x {item['quantity']}: Rs. {item['price_pkr'] * item['quantity']:,}"
        for item in order["items"]
    ]
    message = EmailMessage()
    message["Subject"] = f"Meeraj order request #{order['id']}"
    message["From"] = smtp_user
    message["To"] = STORE_ADMIN_EMAIL
    message["Reply-To"] = customer["email"]
    message.set_content(
        "\n".join(
            [
                f"New order request #{order['id']} (pending confirmation)",
                "",
                f"Customer: {customer['name']}",
                f"Email: {customer['email']}",
                f"Phone: {customer['phone']}",
                f"City: {customer.get('city', '') or 'Not provided'}",
                "",
                "Items:",
                *item_lines,
                "",
                f"Items subtotal: Rs. {order['subtotal_pkr']:,}",
                "Delivery and payment are not included.",
            ]
        )
    )

    try:
        with smtplib.SMTP(smtp_host, smtp_port, timeout=10) as smtp:
            smtp.starttls(context=ssl.create_default_context())
            smtp.login(smtp_user, smtp_password)
            smtp.send_message(message)
    except (OSError, smtplib.SMTPException) as error:
        sys.stderr.write(f"SMTP error ({type(error).__name__}): {error}\n")
        raise StoreNotificationError(
            "The order was saved, but the store email could not be sent. Check SMTP settings."
        ) from error


def set_price(product_id, price_pkr, db_path=DB_PATH):
    if isinstance(price_pkr, bool) or not isinstance(price_pkr, int) or price_pkr < 1:
        raise ValueError("Price must be a positive whole number of PKR.")
    with connect_db(db_path) as connection:
        cursor = connection.execute(
            "UPDATE products SET price_pkr = ?, updated_at = ? WHERE id = ?",
            (price_pkr, utc_now(), product_id),
        )
        if cursor.rowcount == 0:
            raise ValueError("Unknown product ID.")


def set_stock(product_id, stock, db_path=DB_PATH):
    if isinstance(stock, bool) or not isinstance(stock, int) or stock < 0:
        raise ValueError("Stock must be a non-negative whole number.")
    with connect_db(db_path) as connection:
        cursor = connection.execute(
            "UPDATE products SET stock = ?, updated_at = ? WHERE id = ?",
            (stock, utc_now(), product_id),
        )
        if cursor.rowcount == 0:
            raise ValueError("Unknown product ID.")


def confirm_order(order_id, db_path=DB_PATH):
    with connect_db(db_path) as connection:
        connection.execute("BEGIN IMMEDIATE")
        lock_clause = " FOR UPDATE" if getattr(connection, "is_mysql", False) else ""
        order = connection.execute(
            "SELECT status FROM orders WHERE id = ?" + lock_clause, (order_id,)
        ).fetchone()
        if order is None:
            raise ValueError("Unknown order ID.")
        if order["status"] != "pending_confirmation":
            raise ValueError(f"Order is already {order['status']}.")

        items = connection.execute(
            "SELECT product_id, quantity, product_name FROM order_items WHERE order_id = ?",
            (order_id,),
        ).fetchall()
        for item in items:
            product = connection.execute(
                "SELECT stock FROM products WHERE id = ?" + lock_clause,
                (item["product_id"],),
            ).fetchone()
            if product["stock"] is not None and product["stock"] < item["quantity"]:
                raise ValueError(f"Not enough stock for {item['product_name']}.")

        for item in items:
            connection.execute(
                """
                UPDATE products SET stock = stock - ?, updated_at = ?
                WHERE id = ? AND stock IS NOT NULL
                """,
                (item["quantity"], utc_now(), item["product_id"]),
            )
        connection.execute(
            "UPDATE orders SET status = 'confirmed', updated_at = ? WHERE id = ?",
            (utc_now(), order_id),
        )


def cancel_order(order_id, db_path=DB_PATH):
    with connect_db(db_path) as connection:
        cursor = connection.execute(
            """
            UPDATE orders SET status = 'cancelled', updated_at = ?
            WHERE id = ? AND status = 'pending_confirmation'
            """,
            (utc_now(), order_id),
        )
        if cursor.rowcount == 0:
            raise ValueError("Order not found or is no longer pending confirmation.")


def delete_order(order_id, db_path=DB_PATH):
    with connect_db(db_path) as connection:
        connection.execute("BEGIN IMMEDIATE")
        lock_clause = " FOR UPDATE" if getattr(connection, "is_mysql", False) else ""
        order = connection.execute(
            "SELECT customer_id, status FROM orders WHERE id = ?" + lock_clause,
            (order_id,),
        ).fetchone()
        if order is None:
            raise ValueError("Unknown order ID.")
        if order["status"] == "confirmed":
            raise ValueError("Confirmed orders cannot be deleted from the order history.")
        connection.execute("DELETE FROM orders WHERE id = ?", (order_id,))
        connection.execute(
            """
            DELETE FROM customers WHERE id = ?
            AND NOT EXISTS (SELECT 1 FROM orders WHERE customer_id = ?)
            """,
            (order["customer_id"], order["customer_id"]),
        )


def list_orders(db_path=DB_PATH):
    items_expression = (
        "GROUP_CONCAT(CONCAT(i.product_name, ' x ', i.quantity) SEPARATOR ', ')"
        if uses_mysql(db_path)
        else "GROUP_CONCAT(i.product_name || ' x ' || i.quantity, ', ')"
    )
    with connect_db(db_path) as connection:
        return connection.execute(
            f"""
            SELECT o.id, o.status, o.subtotal_pkr, o.created_at,
                   c.name, c.email, c.phone, c.city,
                   {items_expression} AS items
            FROM orders o JOIN customers c ON c.id = o.customer_id
            JOIN order_items i ON i.order_id = o.id
            GROUP BY o.id, o.status, o.subtotal_pkr, o.created_at, c.name, c.email, c.phone, c.city
            ORDER BY o.id DESC
            """
        ).fetchall()


class StoreRequestHandler(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(ROOT), **kwargs)

    def send_json(self, status, payload):
        body = json.dumps(payload).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Cache-Control", "no-store")
        self.end_headers()
        self.wfile.write(body)

    def do_GET(self):
        path = urlsplit(self.path).path
        if path == "/api/health":
            self.send_json(200, {"status": "ok"})
            return
        if path == "/api/products":
            self.send_json(200, get_products(self.server.db_path))
            return
        if self.is_private_path(path):
            self.send_error(404)
            return
        super().do_GET()

    def do_HEAD(self):
        if self.is_private_path(urlsplit(self.path).path):
            self.send_error(404)
            return
        super().do_HEAD()

    def is_private_path(self, path):
        decoded = Path(unquote(path)).parts
        return any(part in {"data", ".git", "tests"} for part in decoded) or any(
            part.endswith((".sqlite", ".sqlite3", ".db", "-wal", "-shm"))
            for part in decoded
        )

    def do_POST(self):
        if urlsplit(self.path).path != "/api/orders":
            self.send_json(404, {"error": "Not found."})
            return
        origin = self.headers.get("Origin")
        if origin:
            origin_url = urlsplit(origin)
            if (
                origin_url.scheme != "http"
                or origin_url.netloc != self.headers.get("Host")
            ):
                self.send_json(403, {"error": "Cross-origin order requests are not allowed."})
                return
        try:
            content_length = int(self.headers.get("Content-Length", "0"))
        except ValueError:
            self.send_json(400, {"error": "Invalid request length."})
            return
        if content_length < 1 or content_length > MAX_REQUEST_BYTES:
            self.send_json(413, {"error": "Request is empty or too large."})
            return
        try:
            payload = json.loads(self.rfile.read(content_length).decode("utf-8"))
            order = create_order(payload, self.server.db_path)
        except (UnicodeDecodeError, json.JSONDecodeError):
            self.send_json(400, {"error": "Invalid JSON request."})
            return
        except StoreError as error:
            self.send_json(error.status, {"error": str(error)})
            return
        try:
            send_order_notification(order, payload["customer"])
            order["email_notification_sent"] = True
        except StoreNotificationError as error:
            order["email_notification_sent"] = False
            order["email_notification_error"] = str(error)
            sys.stderr.write(f"Order email notification failed: {error}\n")
        self.send_json(201, order)

    def log_message(self, format_string, *args):
        sys.stderr.write("%s - %s\n" % (self.address_string(), format_string % args))


class StoreHTTPServer(ThreadingHTTPServer):
    daemon_threads = True

    def __init__(self, address, handler, db_path=DB_PATH):
        self.db_path = Path(db_path)
        initialize_database(self.db_path)
        super().__init__(address, handler)


def create_server(start_port, db_path=DB_PATH):
    last_error = None
    for port in range(start_port, min(start_port + 100, 65536)):
        try:
            return StoreHTTPServer(("127.0.0.1", port), StoreRequestHandler, db_path)
        except OSError as error:
            if error.errno not in (errno.EADDRINUSE, errno.EACCES) and not isinstance(
                error, PermissionError
            ):
                raise
            last_error = error
    raise OSError(f"No free local port found starting at {start_port}.") from last_error


def main():
    parser = argparse.ArgumentParser(description="Meeraj local store with SQLite or MySQL")
    parser.add_argument(
        "command",
        nargs="?",
        choices=(
            "serve",
            "orders",
            "set-price",
            "set-stock",
            "confirm-order",
            "cancel-order",
            "delete-order",
        ),
        default="serve",
    )
    parser.add_argument("value", nargs="?")
    parser.add_argument("amount", nargs="?")
    parser.add_argument("--port", type=int, default=8000)
    args = parser.parse_args()

    try:
        initialize_database()
        if args.command == "serve":
            if args.port < 1 or args.port > 65535:
                parser.error("port must be between 1 and 65535")
            server = create_server(args.port)
            print(f"Meeraj store ready at http://127.0.0.1:{server.server_port}")
            if uses_mysql():
                print(f"MySQL database: {os.environ.get('MYSQL_DATABASE', 'meeraj')}")
            else:
                print(f"SQLite database: {DB_PATH}")
            server.serve_forever()
        elif args.command == "orders":
            rows = list_orders()
            if not rows:
                print("No orders yet.")
            for row in rows:
                print(
                    f"#{row['id']}  {row['status']}  Rs. {row['subtotal_pkr']}  "
                    f"{row['items']}  {row['name']}  {row['email']}  {row['phone']}  {row['city']}  "
                    f"{row['created_at']}"
                )
        elif args.command == "set-price":
            if args.value is None or args.amount is None:
                parser.error("set-price requires PRODUCT_ID PRICE_PKR")
            set_price(args.value, int(args.amount))
            print(f"Updated {args.value} price to Rs. {args.amount}.")
        elif args.command == "set-stock":
            if args.value is None or args.amount is None:
                parser.error("set-stock requires PRODUCT_ID QUANTITY")
            set_stock(args.value, int(args.amount))
            print(f"Updated {args.value} stock to {args.amount}.")
        elif args.command == "confirm-order":
            if args.value is None:
                parser.error("confirm-order requires ORDER_ID")
            confirm_order(int(args.value))
            print(f"Order #{args.value} confirmed and tracked stock deducted.")
        elif args.command == "cancel-order":
            if args.value is None:
                parser.error("cancel-order requires ORDER_ID")
            cancel_order(int(args.value))
            print(f"Order #{args.value} cancelled.")
        elif args.command == "delete-order":
            if args.value is None:
                parser.error("delete-order requires ORDER_ID")
            delete_order(int(args.value))
            print(f"Order #{args.value} and any now-unused customer record deleted.")
    except (ValueError, sqlite3.Error, StoreDatabaseError) as error:
        parser.exit(1, f"Error: {error}\n")


if __name__ == "__main__":
    main()
