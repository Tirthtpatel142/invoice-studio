<div align="center"> <a href="https://tirthtpatel142.github.io/invoice-studio/"> <img src="./public/icon-512.png" alt="Invoice Studio Logo" width="120" height="120" style="border-radius: 26px;" /> </a>
<h1>🧾 Invoice Studio</h1>
<h3> Offline-First Indian GST Billing · 58mm/80mm Thermal POS · AES-256-GCM Encrypted Multi-Phone Sync </h3>
<p> <em>Stop paying monthly subscriptions or losing billing access when shop Wi-Fi drops.<br /> Generate GST Tax Invoices, Cash Memos, Thermal Receipts, and A4/A5 Vector PDFs — right from your browser, 100% free.</em> </p>
<p> <img src="https://img.shields.io/badge/BILLING-GST_%2B_CASH_MEMO-2563EB?style=for-the-badge" alt="GST and Cash Memo" /> <img src="https://img.shields.io/badge/PRINT-58mm_%2F_80mm_POS_%2B_A4%2FA5-059669?style=for-the-badge" alt="Thermal POS and A4 PDF" /> <img src="https://img.shields.io/badge/VOICE_CATALOG-ENGLISH_%26_GUJARATI-D97706?style=for-the-badge" alt="English and Gujarati Voice" /> </p> <p> <img src="https://img.shields.io/badge/SYNC-AES--256--GCM_E2E-7C3AED?style=for-the-badge" alt="AES-256-GCM E2E Sync" /> <img src="https://img.shields.io/badge/MODE-OFFLINE--FIRST_PWA-18181B?style=for-the-badge" alt="Offline-First PWA" /> <img src="https://img.shields.io/badge/VERSION-1-09090B?style=for-the-badge" alt="Version 1" /> </p>
<p> <a href="https://tirthtpatel142.github.io/invoice-studio/"> <img src="https://img.shields.io/badge/🚀_LAUNCH_INVOICE_STUDIO-LIVE_WEB_APP-111827?style=for-the-badge" alt="Launch Invoice Studio" /> </a> <a href="https://github.com/Tirthtpatel142/invoice-studio/stargazers"> <img src="https://img.shields.io/github/stars/Tirthtpatel142/invoice-studio?style=for-the-badge&color=F59E0B&labelColor=18181B" alt="GitHub Stars" /> </a> </p>
<p> <a href="#-highlights">Highlights</a> · <a href="#-core-features">Core Features</a> · <a href="#-security--privacy-architecture">Security</a> · <a href="#-install-as-an-app-pwa">Install App</a> · <a href="#-local-development">Run Locally</a> </p> </div>
[!TIP] Zero Subscriptions · Zero Watermarks · Works Without Internet: Open Invoice Studio Live in Chrome, tap Install App, and start billing in under 10 seconds — even with mobile data turned off.
✨ Highlights
Icon
Feature
What It Solves
⚡
Instant Offline Billing
Works 100% offline in your browser with local device storage — never freezes when shop internet drops.
🧾
Dual Billing Modes
Switch in 1 tap between Simple Bill (Cash Memo) and GST Bill (Tax Invoice / Proforma Invoice).
🖨️
Thermal POS + Vector PDF
Print crisp 58mm / 80mm counter receipts OR download minimal A4 / A5 vector PDFs with smart UPI QR.
🎙️
Gujarati & English Voice
Speak item names into your Store Catalog using built-in ગુજરાતી (gu-IN) & English (en-IN) voice input.
🔐
E2E Multi-Phone Sync
Connect 2, 3, or more counter phones using a 6-Digit Code + 6-Digit PIN with AES-256-GCM encryption & Remote Wipe.
📊
Khata & GSTR-1 Exports
Track Today / Yesterday / This Month sales, daily shop expenses, Udhar reminders via WhatsApp, and export GSTR-1 HSN CSV.
🚀 Core Features
1. 🧮 Smart Indian GST & Cash Memo Engine
Automatic CGST + SGST, IGST, and UTGST (covering all 5 Indian Union Territories without legislature).
Smart Units & Rate Calculator: Supports Weight (kg/g), Volume (L/ml), and Packages (Pcs/Pack/Nos) with proportional pricing, live rate edit, and a By ₹ amount-to-weight/volume calculator.
Quick Cash Tender Chips: Exact, ₹100, ₹200, ₹500, ₹1000 with automatic Paid / Partial Paid / Unpaid status syncing.
2. 🖨️ Dual Output: Thermal POS Print & A4/A5 PDF
58mm / 80mm Thermal Receipt: Monospace POS layout with Store info, Date/Time, POS & Cashier ID, itemized totals, inline SVG barcode, and custom footer.
A4 / A5 Vector PDF: Crisp paper-white export (even in Dark Mode), movable Paid / Partial Paid / Unpaid stamps, smart UPI QR (automatically hidden on Paid bills; shown for Balance Due on Partial/Unpaid bills), and full Gujarati / Unicode share sheet PDF support.
3. 📂 History, Udhar Khata & Business Analytics
Sales Dashboard: Filter by Today, Yesterday, This Month, All Time, or custom Date Picker with GST collected strip + Daily Shop Expenses & Net Cash (Collected - Expenses).
3-Tab Payment Tracking: Clean Paid, Partial Paid, and Unpaid tabs with Total Pending Udhar bar, 1-click Mark Paid, Credit Note / Return bills, WhatsApp Udhar reminder, and direct Share UPI QR card.
Accountant-Ready Exports: Export Single Day, Monthly, Financial Year, All-Time CSV, and GSTR-1 HSN & GST Rate Summary CSV.
4. 👤 Accounts, Guest Mode & Multi-Business Profiles
Google Sign-In & Email/Password Auth: Automatically backs up and syncs your personal workspace (users/<uid>) across your own devices.
Offline Guest Mode: Start billing immediately with zero login — 100% private local storage on your device.
Multi-Business Profiles: Add, rename, or switch multiple shops with separate logos, digital signatures, bank/UPI details, and custom footers.
Personalization Drawer: Customize Accent Theme, Dark/Light Mode, UI Density, Default Bill Mode, and Default Voice Language.
🔐 Security & Privacy Architecture
[!NOTE] Privacy by Default: Every new device, new account, or Guest session starts 100% blank with strictly isolated per-account local storage (uid_<uid> vs guest).
🔒 End-to-End AES-256-GCM Encryption: Multi-phone sync encrypts all shop data client-side using PBKDF2-derived keys (6-Digit Shop Code + 6-Digit Sync PIN) stored under SHA-256 hashed room paths.
🛡️ Owner Controls & Instant Remote Wipe: Require Owner Approval for new staff phones, toggle Lock New Devices, hide the Shop Code/PIN on staff phones, enforce 5-attempt / 60s brute-force lockout, and trigger instant Remote Wipe when disconnecting a staff phone.
🧱 Firebase App Check (reCAPTCHA Enterprise): Protects the live cloud sync backend so unauthorized external sites cannot abuse the database.
🔑 Optional 4-Digit App Lock PIN + JSON Backup & Restore built directly into Settings.
📱 Install as an App (PWA)
Open https://tirthtpatel142.github.io/invoice-studio/ in Chrome or Edge.
Tap Settings → Install App (or browser menu ⋮ → Install app / Add to Home screen).
Open from your Home Screen just like a native app — works smoothly online and offline.
🛠️ Local Development
# 1. Clone the repository
git clone https://github.com/Tirthtpatel142/invoice-studio.git
cd invoice-studio

# 2. Install dependencies
npm install

# 3. Run locally
npm run dev
⭐ Support the Project
If Invoice Studio saves time at your shop counter or helps your workflow, drop a Star ⭐ on GitHub so more small business owners and developers can discover it!
<div align="center"> <sub>Crafted by <strong>Tirth Patel</strong> · <strong>Invoice Studio (Version 1)</strong></sub> </div>
