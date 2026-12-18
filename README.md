# 🍽️ Spice & Saffron POS

> A fast, zero-dependency **restaurant ordering, Kitchen Display System (KDS), and loyalty POS suite** — powered by modular HTML, CSS, and JavaScript files with real-time **Google Firebase Cloud Firestore** synchronization.

🌐 **Live Web App:** [https://sahio2803.github.io/Spice-Saffron-POS/](https://sahio2803.github.io/Spice-Saffron-POS/)  
👤 **Built by:** [Sahil Gupta (`@sahio2803`)](https://sahio2803.neocities.org) · [GitHub](https://github.com/sahio2803)  
🏷️ **Version:** `v3.1`

---

## ✨ Key Features

### 📱 Customer Ordering

- **QR Dine-In & Parcel Ordering (`?table=X`):** Auto-fetches table numbers directly from scanned table QR codes or lets guests switch seamlessly between **Dine-In** and **Parcel** takeaway.
  - Includes **Veg / Non-Veg / Egg** dietary indicators and a **Veg Only** filter toggle.
  - Features a **sticky search & category bar**, editable cart, collapsible kitchen notes, and one-tap **Reorder**.
- **Loyalty Points Engine (`Order Value / 1000`):** Automatically registers customers by 10-digit phone number and name, awards `Payable Total / 1000` points on every order, and lets guests redeem points for instant discounts.
- **4-Stage Live Customer Order Tracker:** Real-time order progression (`Received order` → `Waiting` → `Preparing` → `Completed / On the way to table`) with instant `DELAYED` alerts when flagged by the kitchen.

### 🔥 Kitchen Display System (KDS)

- **Live Three-Column Board & 10s Recall:** Real-time `Waiting`, `Preparing`, and `Completed` columns with an **All-Day active batch strip** and color-coded urgency timers.
- **10-Second Recall Window:** Completed orders remain visible for 10 seconds so staff can return them to `Preparing` or attach a `DELAYED` badge before auto-archiving.
- **Head Chef Protected Archive:** Clicking **All Completed Orders** requires Head Chef login credentials created in the **Admin Panel**.

### ⚙️ Admin Panel & Cloud Sync

- **Menu & Queue Indicators:** Add/remove dishes with **inline price & prep time editing** and live badges showing active orders/quantities in the kitchen queue.
- **Loyalty CRM & Table QR Generator:** Adjust customer point balances, configure redemption rates (`₹` per point), print table QR cards (`?table=X`), and export `.csv` / `.json` backups.
- **Two-Tier Firebase Cloud Firestore Sync:** Resilient local storage + background retry engine backed by real-time Firestore `onSnapshot` synchronization.

---

## 🛠️ Tech Stack

| Layer | Technology |
| :--- | :--- |
| **Architecture** | Modular HTML5 (`index.html`), custom CSS (`style.css`), Tailwind CSS, Vanilla JS (`app.js`) |
| **Authentication** | Head Chef credential gate for completed order archive + Firebase Anonymous Auth |
| **Database** | Google Firebase Cloud Firestore (`onSnapshot` real-time sync) with local storage fallback |
| **Hosting** | GitHub Pages (`sahio2803.github.io/Spice-Saffron-POS`) |

---

## 📁 Project Structure

```text
Spice-Saffron-POS/
├── index.html   # Core HTML structure & Firebase module loader
├── style.css    # Custom scrollbars, QR scanline animation & print styles
├── app.js       # POS logic, KDS board, Loyalty engine & Firestore sync
└── README.md    # GitHub project documentation
```

---

## 🚀 Quick Start

1. Open the live app at [https://sahio2803.github.io/Spice-Saffron-POS/](https://sahio2803.github.io/Spice-Saffron-POS/).
2. Use the top bar to switch between **Customer Page**, **Kitchen Page (KDS)**, and **Admin Panel**.
3. Open **Admin Panel → Data & Firebase Cloud** to connect multi-device sync:
   - Enter your Firebase `apiKey` and click **Connect & Sync Firebase**.
   - Ensure `sahio2803.github.io` is added under **Authentication → Settings → Authorized domains**.

> [!IMPORTANT]
> For security, the Firebase `apiKey` is **intentionally left blank** and is never saved to `localStorage` or `sessionStorage`. You will be prompted to enter it once per session whenever you reload the page.

---

## ✅ Feature Checklist

- [x] QR Dine-In (`?table=X`) & Parcel ordering flow
- [x] Loyalty Points calculation (`Order Value / 1000`) & instant redemption
- [x] Real-time Kitchen KDS with **All-Day** batch counter & 10-second recall
- [x] Head Chef login-protected Completed Orders Archive
- [x] Two-tier Firebase Cloud Firestore sync with offline retry queue

---

## 📄 Author

- **Name:** Sahil Gupta (`@sahio2803`)
- **Website:** [https://sahio2803.neocities.org](https://sahio2803.neocities.org)
- **GitHub:** [https://github.com/sahio2803](https://github.com/sahio2803)