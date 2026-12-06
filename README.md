Spice & Saffron POS

Description

Spice & Saffron POS is a unified restaurant ordering, Kitchen Display System (KDS), and Admin POS web application built around a single-file architecture with real-time cross-tab synchronization and optional Google Firebase Cloud Firestore persistence. Customers can scan table-specific QR codes (?table=X) to open the menu with their table number pre-fetched—or switch between Dine-In and Parcel—customize items in an editable cart, select a payment option, earn and redeem loyalty points (Order Value / 1000), and follow their order across four live status stages. On the kitchen side, staff manage orders across Waiting, Preparing, and a 10-second Completed recall window with delay flagging and a Head Chef login-protected archive, while administrators control the menu with automatic live queue indicators, generate printable table QRs, manage loyalty customers and Head Chef credentials, and monitor local/cloud background sync retries.

Key Features

1. Customer Page

QR Entry & Mode Switcher: Opening with ?table=X fetches the table number automatically for Dine-In; opening directly offers QR scanning or Parcel takeaway. Customers can toggle between Dine-In and Parcel before placing the final order.

Menu & Editable Cart: Browse dishes with pricing (₹) and estimated preparation times (mins), filter by category or search, adjust item quantities, remove items, and add kitchen notes.

Payment Options: Choose Online (UPI / Card), Cash at Table, or Pay at Counter.

Loyalty Points System (Order Value / 1000): Customers enter their 10-digit phone number and name at checkout (or use Check My Points). Points are automatically calculated and saved on order placement, and existing balances can be redeemed for a discount on subsequent orders.

4-Stage Live Order Tracker: Tracks orders dynamically through:

Received order (before appearing in the Kitchen Waiting queue)

Waiting (listed in the Kitchen Waiting section)

Preparing (actively being prepared in Kitchen, including any DELAYED flag)

Completed / Getting it on to your table (or ready for Parcel pickup)

2. Kitchen Page (KDS)

Three Operational Queues: Organized into 1. Waiting, 2. Preparing (with live elapsed timers), and 3. Completed (10s Recall).

10-Second Recall & Delay Tagging: Completed orders remain on the board for 10 seconds so staff can move an order back to Preparing or return it with a DELAYED badge before it moves to the archive.

Head Chef Protected Archive: Clicking All Completed Orders requires Head Chef credentials created in the Admin Panel.

3. Admin Panel

Menu & Live Queue Indicator: Add or remove food items with price and prep time, with automatic badges showing active orders/quantities in the queue for each item.

Points & Customers: Add or delete customers, adjust point balances, configure the point redemption rate (default ₹100 per point), and export customer records to CSV.

Table QR Generator: Generate and print table QR links (?table=X) and test table flows directly.

Head Chef Logins: Create and revoke Head Chef accounts used to unlock the completed orders archive on the Kitchen page.

Data, Local Backup & Firebase Cloud: View local storage and Firebase sync status (kept out of the Customer and Kitchen views), run non-blocking background retries, export/restore full .JSON backups or .CSV order reports, and connect Google Firebase Cloud Firestore with a two-tier connection strategy (forced long-polling + memory cache with fallback to standard Firestore transport).

Quick Setup & Usage

Open index.html in a modern web browser (or host it on a web server / Google Sites embed).

Use the top bar to switch between Customer Page, Kitchen Page (KDS), and Admin Panel, or test ?table=1 through ?table=4 from the URL simulator.

To enable cloud sync, open Admin Panel → Data & Firebase Cloud, paste or enter your Firebase configuration (apiKey, projectId, authDomain, appId, and Firestore document path), configure your Firestore security rules, and click Connect & Sync Firebase.
