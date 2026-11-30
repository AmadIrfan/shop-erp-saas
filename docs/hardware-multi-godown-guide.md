# 🛠️ Hardware Store POS & Multi-Godown Architecture Guide

## Overview
Hardware, plumbing, and electrical retail businesses (such as **"THS"**) face unique operational requirements:
- Large product catalogs with thousands of SKUs (pipes, valves, sanitary fittings, paints, tools, fasteners, wiring).
- A central **Main Shop Billing Office** where walk-in customers pay and counter billing takes place.
- Multiple physical **Godowns / Warehouses** located nearby or adjacent to the shop for bulk and hazardous goods.

---

## 🏛️ Physical Topology & Location Hierarchy

```
┌──────────────────────────────────────────────────────────────┐
│                    THS - Main Shop POS                       │
│        (Counter Terminal: POS-01 · Front Sales Floor)        │
└──────────────┬───────────────────────────────┬───────────────┘
               │                               │
               ▼                               ▼
┌──────────────────────────────┐ ┌──────────────────────────────┐
│  Godown 1: Bulk & Heavy      │ │  Godown 2: Hardware & Tools  │
│  (Pipes, Steel, Sanitary)    │ │  (Fasteners, Tools, Cables)  │
└──────────────────────────────┘ └──────────────────────────────┘
               │
               ▼
┌──────────────────────────────┐
│  Godown 3: Paints & Solvents │
│  (Enamels, Primers, Drums)   │
└──────────────────────────────┘
```

### 1. Main Shop / Billing Counter (`MAIN_SHOP`)
- Primary front-facing sales counter and display shelves.
- Dedicated register (`POS-01`) running offline PostgreSQL with instant barcode and search access.
- Handles checkout, cash drawer reconciliation, and customer receipts.

### 2. Godown 1: Bulk & Heavy Stock (`GODOWN_1`)
- Heavy materials: G.I. pipes, PVC conduits, steel rebars, sewer lines, sanitary fittings.
- Stock items are often delivered directly to customer vehicles from this godown via delivery challans.

### 3. Godown 2: Hardware & Tools (`GODOWN_2`)
- High-density bins: Screws, nuts, bolts, hinges, power drills, angle grinders, and electrical wiring.
- Bin mapping ensures fast pick and packing.

### 4. Godown 3: Paints & Solvents (`GODOWN_3`)
- Specialized chemical storage: Primers, distempers, weather sheets, thinners, and epoxy coatings.
- Isolated storage complies with safety standards.

---

## 💳 Payment Tenders Architecture (PostgreSQL-Driven)
All transactions support multi-tender checkout mapped directly to the `@shops/db` `payment_methods` table:
1. **Cash (PKR)**: Primary walk-in tender with denomination counting.
2. **Raast Instant QR (SBP)**: Zero-fee instant digital bank payment.
3. **Debit / Credit Card (PayPak / 1Link)**: Integrated POS card swipe/chip.
4. **JazzCash / EasyPaisa**: Quick mobile wallet merchant till scan.
5. **Customer Khata (Udhaar / Store Credit)**: Tracks customer balances and contractor credit ledgers.
6. **Online Bank Transfer (IBFT)**: For large wholesale transactions and contractor supply orders.
7. **Bank Cheque**: Cheque deposit logging with reference tracking.

---

## 🚀 Setup Wizard Flow (4 Consolidated Steps)
1. **Store & Regional Identity**: Store name ("THS"), Hardware & Sanitary Store vertical, PKR currency, and phone.
2. **Shop & Godowns**: Main Shop Counter + 3 Godowns (expandable, minimum 1 godown).
3. **POS Terminal, Payments & Receipt**: Register configuration, DB payment method toggles, GST tax, and 80mm/58mm thermal receipt.
4. **Master Security & Local Backup**: Master owner PIN, admin credentials, and PC folder path for auto-backups.

