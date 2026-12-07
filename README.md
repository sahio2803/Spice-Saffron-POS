#🍽️ Spice & Saffron POS

Real-Time QR Dine-In Ordering · Kitchen Display System (KDS) · Loyalty Points & Firebase Cloud POS

Version: v3.1

Live Demo: https://sahio2803.github.io/Spice-Saffron-POS/

Author: Sahil Gupta (sahio2803)

Personal Website: https://sahio2803.neocities.org

GitHub: https://github.com/sahio2803

✨ Overview

Spice & Saffron POS is a full-featured, zero-build restaurant operations suite combining a QR-enabled Customer Ordering Page, a real-time Kitchen Display System (KDS), and a centralized Admin Control Panel inside a single responsive web application.

Guests can scan a table's unique QR code (?table=X) to open the menu with their table number pre-fetched—or switch seamlessly between Dine-In and Parcel—customize items in an editable cart, pay via multiple methods, earn and redeem loyalty points (Order Value / 1000), and track their order across four live stages.

Meanwhile, kitchen staff coordinate Waiting, Preparing, and a 10-second Completed recall window (with delay tagging and a Head Chef login-protected archive), while administrators manage dishes with live queue indicators, table QRs, loyalty balances, Head Chef accounts, and resilient local + Google Firebase Firestore background synchronization.

🔄 End-to-End Workflow

Table QR / Direct Entry (?table=X) → Opens Customer Menu with Dine-In table linked or Parcel mode.

Editable Cart & Loyalty Points → Guests customize items, redeem points, and earn Payable Total / 1000 points.

Kitchen Display System (KDS) → Orders move through 1. Waiting → 2. Preparing → 3. Completed (10s Recall).

4-Stage Live Customer Tracker → Customers see real-time updates (Received → Waiting → Preparing → Completed / On the way to table).

Head Chef Archive & Admin POS → Head Chef login unlocks completed order archives; Admin manages menu, QRs, CRM, backups, and Firebase Firestore sync.

🚀 Core Modules

📱 1. Customer Page

Smart QR Entry (?table=X): Auto-detects Dine-In table numbers from the URL/QR or lets guests scan or pick Parcel.

Flexible Mode Toggle: Switch between Dine-In and Parcel before placing an order.

Editable Cart & Notes: Adjust quantities, remove items, add kitchen notes, and view prep times (mins) and prices (₹).

Multi-Payment Checkout: Supports Online (UPI / Card), Cash at Table, and Pay at Counter.

Loyalty Points (Order Value / 1000): Auto-registers/updates customer Name, 10-digit Phone, and earned points on order placement, with instant point redemption on future orders.

4-Stage Live Tracker: Real-time progression with DELAYED alert support if flagged by the kitchen.

🔥 2. Kitchen Page (KDS)

Three Live Columns: 1. Waiting, 2. Preparing (with live elapsed timers vs. target prep time), and 3. Completed (10s Recall).

10-Second Recall & Delay Badge: Completed orders stay visible for 10 seconds so staff can return them to Preparing or attach a DELAYED badge before auto-archiving.

Head Chef Protected Archive: Clicking All Completed Orders requires Head Chef credentials created in the Admin Panel.

🛠️ 3. Admin Panel

Menu & Live Queue Indicator: Add or remove dishes with price (₹) and prep time (mins), with live badges showing active quantities/orders in the kitchen queue.

Points & Customers CRM: Add or delete customers, adjust point balances, set the redemption value (₹ per point, default ₹100), and export customer lists to .CSV.

Table QR Generator: Generate and print table QR cards (?table=X) and simulate table scans with one click.

Head Chef Logins: Create and revoke Head Chef accounts required to unlock the kitchen's completed order archive.

Data, Backup & Firebase Cloud: Storage & background retry monitor, .JSON full backup/restore, .CSV order exports, and Google Firebase Cloud Firestore sync (where apiKey is entered per session and cleared on reload).

⚡ Quick Start

Open the live app at https://sahio2803.github.io/Spice-Saffron-POS/ (or open index.html in a browser).

Switch between Customer Page, Kitchen Page (KDS), and Admin Panel from the top bar.

To enable cloud sync, open Admin Panel → Data & Firebase Cloud, enter your Firebase apiKey, and click Connect & Sync Firebase.

👨‍💻 Author

Sahil Gupta (sahio2803)

Website: https://sahio2803.neocities.org

GitHub: https://github.com/sahio2803
