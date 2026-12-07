# Invoice Studio (Version 1)

**Created by Tirth Patel**

An offline-first, fast **GST Tax Invoice & Small-Shop POS Billing** web application built as a self-contained single-file app (`index.html`). Designed for Indian retail shops, kirana stores, and small businesses with zero server lock-in and complete device-level privacy.

## Key Features

- **Dual Billing Modes**: Instant switcher at the top for **Simple Bill (Cash Memo)** and **GST Bill** (`Tax Invoice` / `Proforma Invoice`) with CGST + SGST/UTGST or IGST calculation and Indian amount-in-words (Lakh/Crore).
- **Dual Output (Print & PDF)**:
  - **Thermal POS Receipt**: 58mm / 80mm monospace receipt layout with store details, date/time, POS & cashier info, scannable invoice barcode, and custom footer.
  - **Vector PDF**: Clean minimal **A4 / A5** tax invoice with logo, signature, and dynamic UPI payment QR code (shown for `Partial Paid` due amount and `Unpaid` bills).
- **Store Item Catalog & Voice Input**: Pre-save items by **Weight (`kg`/`g`)**, **Volume (`L`/`ml`)**, or **Package (`Pack`/`Nos`)** with instant per-bill rate editing, a **`By ₹` amount-to-weight/volume** calculator, and **Gujarati (`gu-IN`) / English (`en-IN`)** voice input.
- **Payment Tracking & History**: Movable **Paid / Partial Paid / Unpaid** stamps on both PDF and Receipt, `Today / Yesterday / This Month / All Time` sales summary, daily shop expenses & net cash tally, Return / Credit Note support, 1-click WhatsApp reminders, and direct UPI QR sharing.
- **CA & GST Ready Exports**: Export **Sales CSV** and **GSTR-1 HSN / GST Rate Summary CSV** filtered by Single Day, Month, Calendar/Financial Year, or All Time.
- **Multi-Business & Privacy First**: Manage multiple business profiles on one device, optional 4-digit App Lock PIN, Dark/Light mode, PWA Home Screen install, and optional **E2E Encrypted (AES-256-GCM) 6-Digit Multi-Phone Sync** with Owner Approval.
