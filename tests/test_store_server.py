import json
import os
import socket
import tempfile
import threading
import unittest
from pathlib import Path
from urllib.error import HTTPError
from urllib.request import Request, urlopen
from unittest.mock import patch

import store_server


class FakeMySQLCursor:
    def __init__(self):
        self.query = None
        self.parameters = None

    def execute(self, query, parameters):
        self.query = query
        self.parameters = parameters


class FakeMySQLDriverConnection:
    def __init__(self):
        self.started_transactions = 0

    def cursor(self, dictionary=False):
        return FakeMySQLCursor()

    def start_transaction(self):
        self.started_transactions += 1


class MySQLAdapterTests(unittest.TestCase):
    def test_adapter_translates_placeholders_and_starts_transactions(self):
        driver_connection = FakeMySQLDriverConnection()
        connection = store_server.MySQLConnection(driver_connection)

        cursor = connection.execute(
            "SELECT id FROM products WHERE id = ?", ("comb",)
        )
        self.assertEqual(cursor.query, "SELECT id FROM products WHERE id = %s")
        self.assertEqual(cursor.parameters, ("comb",))

        connection.execute("BEGIN IMMEDIATE")
        self.assertEqual(driver_connection.started_transactions, 1)


class StoreNotificationTests(unittest.TestCase):
    @patch.dict(os.environ, {"SMTP_PASSWORD": "test-app-password"})
    @patch("store_server.smtplib.SMTP")
    def test_order_email_is_sent_to_the_store_address(self, smtp_factory):
        order = {
            "id": 42,
            "subtotal_pkr": 1100,
            "items": [{"name": "Comb", "quantity": 1, "price_pkr": 1100}],
        }
        customer = {
            "name": "Test Customer",
            "email": "customer@example.com",
            "phone": "+923001234567",
            "city": "Lahore",
        }

        store_server.send_order_notification(order, customer)

        smtp = smtp_factory.return_value.__enter__.return_value
        message = smtp.send_message.call_args.args[0]
        self.assertEqual(message["To"], store_server.STORE_ADMIN_EMAIL)
        self.assertEqual(message["Reply-To"], "customer@example.com")
        self.assertIn("Comb x 1", message.get_content())

    @patch.dict(os.environ, {"SMTP_PASSWORD": ""})
    def test_missing_email_credentials_are_reported(self):
        with self.assertRaisesRegex(store_server.StoreNotificationError, "not configured"):
            store_server.send_order_notification(
                {"id": 1, "subtotal_pkr": 1, "items": []},
                {"name": "Test", "email": "customer@example.com", "phone": "1234567"},
            )


class StoreDatabaseTests(unittest.TestCase):
    def setUp(self):
        self.temp_dir = tempfile.TemporaryDirectory()
        self.db_path = Path(self.temp_dir.name) / "store.sqlite3"
        store_server.initialize_database(self.db_path)

    def tearDown(self):
        self.temp_dir.cleanup()

    def test_seed_products_use_owner_prices_and_unknown_stock(self):
        products = store_server.get_products(self.db_path)
        self.assertEqual(
            [(row["id"], row["price_pkr"], row["stock"]) for row in products],
            [
                ("comb", 1100, None),
                ("oil", 950, None),
                ("perfume", 3050, None),
                ("cream", 950, None),
                ("loofah", 450, None),
            ],
        )

    def test_catalog_migration_updates_old_seed_and_preserves_catalog_prices(self):
        with store_server.connect_db(self.db_path) as connection:
            connection.execute(
                "UPDATE products SET name = ?, price_pkr = ? WHERE id = ?",
                ("Perfume Oil", 3050, "perfume"),
            )
            connection.execute(
                "UPDATE products SET price_pkr = ? WHERE id = ?",
                (1099, "comb"),
            )
            connection.execute("DELETE FROM products WHERE id IN (?, ?)", ("oil", "loofah"))

        store_server.initialize_database(self.db_path)
        products = {product["id"]: product for product in store_server.get_products(self.db_path)}
        self.assertEqual(products["comb"]["price_pkr"], 1100)
        self.assertEqual(products["perfume"]["name"], "Perfume")
        self.assertEqual(products["perfume"]["price_pkr"], 3050)
        self.assertEqual(
            (products["oil"]["name"], products["oil"]["category"], products["oil"]["price_pkr"]),
            ("Hair Oil", "hair", 950),
        )
        self.assertEqual(
            (products["loofah"]["name"], products["loofah"]["price_pkr"]),
            ("Natural Loofah Bath Sponge", 450),
        )

    def test_hair_oil_and_loofah_can_be_ordered_at_their_listed_prices(self):
        order = store_server.create_order(
            {
                "customer": {
                    "name": "Test Customer",
                    "email": "customer@example.com",
                    "phone": "03121400272",
                    "city": "Lahore",
                },
                "items": [{"id": "oil", "quantity": 1}, {"id": "loofah", "quantity": 1}],
            },
            self.db_path,
        )
        self.assertEqual(order["subtotal_pkr"], 1400)
        self.assertEqual(
            [(item["name"], item["price_pkr"]) for item in order["items"]],
            [("Hair Oil", 950), ("Natural Loofah Bath Sponge", 450)],
        )

    def test_order_request_saves_customer_and_price_snapshots(self):
        order = store_server.create_order(
            {
                "customer": {
                    "name": "Test Customer",
                    "email": "customer@example.com",
                    "phone": "03121400272",
                    "city": "Lahore",
                },
                "items": [{"id": "comb", "quantity": 2}, {"id": "cream", "quantity": 1}],
            },
            self.db_path,
        )
        self.assertEqual(order["status"], "pending_confirmation")
        self.assertEqual(order["subtotal_pkr"], 3150)
        self.assertEqual(
            [(item["id"], item["price_pkr"], item["quantity"]) for item in order["items"]],
            [("comb", 1100, 2), ("cream", 950, 1)],
        )
        rows = store_server.list_orders(self.db_path)
        self.assertEqual(len(rows), 1)
        self.assertEqual(rows[0]["phone"], "+923121400272")
        self.assertEqual(rows[0]["email"], "customer@example.com")

    def test_stock_is_checked_then_decremented_on_confirmation(self):
        store_server.set_stock("comb", 2, self.db_path)
        with self.assertRaises(store_server.StoreError) as error:
            store_server.create_order(
                {
                    "customer": {
                        "name": "Test Customer",
                        "email": "customer@example.com",
                        "phone": "03121400272",
                    },
                    "items": [{"id": "comb", "quantity": 3}],
                },
                self.db_path,
            )
        self.assertEqual(error.exception.status, 409)

        order = store_server.create_order(
            {
                "customer": {
                    "name": "Test Customer",
                    "email": "customer@example.com",
                    "phone": "03121400272",
                },
                "items": [{"id": "comb", "quantity": 2}],
            },
            self.db_path,
        )
        store_server.confirm_order(order["id"], self.db_path)
        self.assertEqual(store_server.get_products(self.db_path)[0]["stock"], 0)
        with self.assertRaisesRegex(ValueError, "already confirmed"):
            store_server.confirm_order(order["id"], self.db_path)

    def test_invalid_customer_or_item_is_rejected(self):
        with self.assertRaises(store_server.StoreError):
            store_server.create_order(
                {
                    "customer": {
                        "name": "Test Customer",
                        "email": "customer@example.com",
                        "phone": "invalid",
                    },
                    "items": [{"id": "comb", "quantity": 1}],
                },
                self.db_path,
            )
        with self.assertRaises(store_server.StoreError):
            store_server.create_order(
                {
                    "customer": {
                        "name": "Test Customer",
                        "email": "customer@example.com",
                        "phone": "03121400272",
                    },
                    "items": [{"id": "unknown", "quantity": 1}],
                },
                self.db_path,
            )

        with self.assertRaisesRegex(store_server.StoreError, "valid email"):
            store_server.create_order(
                {
                    "customer": {
                        "name": "Test Customer",
                        "email": "not-an-email",
                        "phone": "03121400272",
                    },
                    "items": [{"id": "comb", "quantity": 1}],
                },
                self.db_path,
            )

    def test_deleting_last_order_removes_customer_details(self):
        order = store_server.create_order(
            {
                "customer": {
                    "name": "Delete Me",
                    "email": "delete@example.com",
                    "phone": "03001234567",
                },
                "items": [{"id": "cream", "quantity": 1}],
            },
            self.db_path,
        )
        store_server.delete_order(order["id"], self.db_path)
        self.assertEqual(store_server.list_orders(self.db_path), [])
        with store_server.connect_db(self.db_path) as connection:
            self.assertEqual(connection.execute("SELECT COUNT(*) FROM customers").fetchone()[0], 0)

    def test_existing_customer_email_is_updated_on_next_order(self):
        for email in ("first@example.com", "updated@example.com"):
            store_server.create_order(
                {
                    "customer": {
                        "name": "Returning Customer",
                        "email": email,
                        "phone": "03001234567",
                    },
                    "items": [{"id": "comb", "quantity": 1}],
                },
                self.db_path,
            )

        with store_server.connect_db(self.db_path) as connection:
            row = connection.execute(
                "SELECT email FROM customers WHERE phone = ?", ("+923001234567",)
            ).fetchone()
        self.assertEqual(row["email"], "updated@example.com")

    def test_initialization_adds_email_to_existing_database(self):
        legacy_path = Path(self.temp_dir.name) / "legacy.sqlite3"
        with store_server.connect_db(legacy_path) as connection:
            connection.execute(
                """
                CREATE TABLE customers (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    name TEXT NOT NULL,
                    phone TEXT NOT NULL UNIQUE,
                    city TEXT NOT NULL DEFAULT '',
                    created_at TEXT NOT NULL,
                    updated_at TEXT NOT NULL
                )
                """
            )

        store_server.initialize_database(legacy_path)
        with store_server.connect_db(legacy_path) as connection:
            columns = {
                row["name"] for row in connection.execute("PRAGMA table_info(customers)")
            }
        self.assertIn("email", columns)

    def test_database_initialization_preserves_managed_prices(self):
        store_server.set_price("comb", 1200, self.db_path)
        store_server.initialize_database(self.db_path)
        self.assertEqual(store_server.get_products(self.db_path)[0]["price_pkr"], 1200)

    def test_server_uses_next_port_when_requested_port_is_busy(self):
        occupied_socket = socket.socket()
        occupied_socket.bind(("127.0.0.1", 0))
        occupied_socket.listen()
        occupied_port = occupied_socket.getsockname()[1]
        server = None
        try:
            server = store_server.create_server(occupied_port, self.db_path)
            self.assertNotEqual(server.server_port, occupied_port)
        finally:
            if server:
                server.server_close()
            occupied_socket.close()

    def test_http_api_reads_catalog_saves_requests_and_hides_database_file(self):
        server = store_server.StoreHTTPServer(
            ("127.0.0.1", 0), store_server.StoreRequestHandler, db_path=self.db_path
        )
        thread = threading.Thread(target=server.serve_forever, daemon=True)
        thread.start()
        base_url = f"http://127.0.0.1:{server.server_port}"
        try:
            with urlopen(f"{base_url}/api/products") as response:
                catalog = json.loads(response.read())
            self.assertEqual(catalog[0]["price_pkr"], 1100)

            request = Request(
                f"{base_url}/api/orders",
                data=json.dumps(
                    {
                        "customer": {
                            "name": "API Customer",
                            "email": "api@example.com",
                            "phone": "03001234567",
                        },
                        "items": [{"id": "perfume", "quantity": 1}],
                    }
                ).encode(),
                headers={"Content-Type": "application/json"},
                method="POST",
            )
            with urlopen(request) as response:
                created = json.loads(response.read())
                self.assertEqual(response.status, 201)
            self.assertEqual(created["subtotal_pkr"], 3050)
            self.assertFalse(created["email_notification_sent"])
            self.assertIn("not configured", created["email_notification_error"])

            cross_origin_request = Request(
                f"{base_url}/api/orders",
                data=json.dumps(
                    {
                        "customer": {"name": "Blocked", "phone": "03001234567"},
                        "items": [{"id": "cream", "quantity": 1}],
                    }
                ).encode(),
                headers={
                    "Content-Type": "application/json",
                    "Origin": "https://attacker.example",
                },
                method="POST",
            )
            with self.assertRaises(HTTPError) as cross_origin_error:
                urlopen(cross_origin_request)
            self.assertEqual(cross_origin_error.exception.code, 403)
            cross_origin_error.exception.close()

            with self.assertRaises(HTTPError) as error:
                urlopen(f"{base_url}/data/store.sqlite3")
            self.assertEqual(error.exception.code, 404)
            error.exception.close()
        finally:
            server.shutdown()
            server.server_close()
            thread.join(timeout=2)


if __name__ == "__main__":
    unittest.main()
