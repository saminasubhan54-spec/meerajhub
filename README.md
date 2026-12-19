# Meeraj Store

The standalone storefront uses Python's built-in HTTP server and a local SQLite database. It
does not require Shopify or third-party Python packages.

## Run the store

1. Open this project folder in VS Code.
2. Open **Terminal → New Terminal**.
3. Run the setup script:

   ```powershell
   .\run-store.ps1
   ```

4. For email notifications, enter a Gmail **App Password** when prompted. Press Enter to skip
   email setup for now; orders will still save.
5. Open the URL printed in the terminal (normally `http://127.0.0.1:8000`). If that port is in
   use, the server selects the next available local port. Keep the terminal open while using it.

The local SQLite database is created automatically and needs no database username or password.
Do not open the `.html` file directly; use the local URL printed by the running store server.

On the first run, the app creates `data/meeraj.sqlite3` and seeds:

| Product | Price |
| --- | ---: |
| Comb | Rs. 1,100 |
| Perfume Oil | Rs. 950 |
| Perfume | Rs. 3,050 |
| Cream | Rs. 950 |
| Natural Loofah Bath Sponge | Rs. 450 |

These are the prices supplied by Meeraj. Stock starts as **untracked** because quantities have
not been provided. The database is local and excluded from Git. The server binds to
`127.0.0.1`; this setup is not publicly available to customers online.
When an existing database starts, missing products are added and the legacy Comb price is updated
from Rs. 1,099 to Rs. 1,100; saved orders and other customized prices are preserved.

## Use the existing MySQL database

The store defaults to SQLite. To save new products and orders in the existing local MySQL
database instead, install the optional driver:

```powershell
python -m pip install -r requirements-mysql.txt
```

Run the MySQL launcher below. It securely prompts locally for your MySQL password and Gmail App
Password; credentials are not saved in the project. Gmail requires 2-Step Verification and an
App Password. The site emails new order summaries to `saminasubhan54@gmail.com`.

```powershell
.\run-store-mysql.ps1
```

On startup, the app creates any missing store tables and seeds missing products without
overwriting existing prices. The MySQL user needs permission to create tables and read/write
within `meeraj`. If `STORE_DB_ENGINE` is not set to `mysql`, the app continues using SQLite.
Existing SQLite orders are left untouched and are not automatically copied to MySQL.

## Orders and customer details

Submitting the cart saves the customer's name, email, phone number, optional city, selected
products, quantities, and price snapshots in the selected database. Each request starts as
`pending_confirmation`; it is not a confirmed order. The page then provides a WhatsApp link so
delivery, payment, availability, and final terms can be agreed directly. After an order is saved,
the page provides separate prefilled WhatsApp links for both Meeraj numbers; the customer must
open each link and press Send. The server sends an order summary email to the store email address
when SMTP is configured.

Contact-form enquiries open WhatsApp and are not saved to the order database. The database is
not encrypted and has no automatic retention period. Keep this computer account private, back up
the database securely, and delete records when they are no longer needed. Do not expose this
development server to the public internet.

## Manage the local catalog and orders

Run these commands from the project folder:

```powershell
python store_server.py orders
python store_server.py set-price comb 1100
python store_server.py set-stock comb 10
python store_server.py confirm-order 1
python store_server.py cancel-order 1
python store_server.py delete-order 1
```

Product IDs: `comb`, `oil`, `perfume`, `cream`, `loofah`. Update each stock quantity before
relying on inventory checks. Stock is deducted only when a pending request is confirmed. `orders` displays customer
contact details in the local terminal. Cancel a pending request before deleting it;
`delete-order` also removes that customer's record if they have no other orders. Confirmed
orders cannot be deleted from the order history.

To change the default prices, use `set-price` with a product ID and whole-number PKR amount.
Database initialization preserves any prices you have already changed.

## Tests

```powershell
python -m unittest discover -s tests -v
```
