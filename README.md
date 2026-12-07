# 🍽️ Spice & Saffron POS

A fast, zero-dependency restaurant ordering, Kitchen Display System (KDS), and loyalty POS suite—powered by a self-contained single-file HTML/CSS/JavaScript architecture and real-time Google Firebase Cloud Firestore synchronization.

---

🌐 **Live Web App:** https://sahio2803.github.io/Spice-Saffron-POS/

👤 **Built by:** Sahil Gupta (@sahio2803) · GitHub

### ✨ Key Features

- **QR Dine-In & Parcel Ordering (?table=X):** Auto-fetches table numbers directly from scanned table QR codes or lets guests switch seamlessly between Dine-In and Parcel takeaway with an editable cart and kitchen notes.

- **Loyalty Points Engine (Order Value / 1000):** Automatically registers customers by phone number and name, awards Payable Total / 1000 points on every order, and lets guests redeem points for instant discounts.

- **4-Stage Live Customer Order Tracker:** Real-time order progression (Received order → Waiting → Preparing → Completed / On the way to table) with instant DELAYED alerts when flagged by the kitchen.

- **Kitchen Display System (KDS) & 10s Recall:** Live three-column kitchen board (Waiting, Preparing, Completed) with prep timers, a 10-second recall/delay-tag window, and a Head Chef login-protected completed order archive.

- **Admin POS, Table QRs & Backup:** Manage menu items with live queue indicators, print table QR cards, manage customer loyalty balances, export .csv/.json backups, and sync across devices via Google Firebase Cloud Firestore (with session-only apiKey entry).

---

### 🛠️ Tech Stack

- **Architecture:** Self-contained single-file HTML5, Tailwind CSS, and Vanilla JavaScript (ES6+)

- **Authentication & Access:** Head Chef credential gate for completed order archives + Firebase Anonymous Auth

- **Database:** Google Firebase Cloud Firestore (onSnapshot real-time sync) with resilient local storage fallback

- **Hosting:** GitHub Pages (sahio2803.github.io/Spice-Saffron-POS)

---

### 🚀 Quick Start

- **Live At:** https://sahio2803.github.io/Spice-Saffron-POS/.

- **Use the top bar to switch between `Customer Page`, `Kitchen Page (KDS)`, and `Admin Panel`.**

- **Open Admin Panel → Data & Firebase Cloud, enter your Firebase apiKey (cleared automatically on reload), and click Connect & Sync Firebase for multi-device sync.**
