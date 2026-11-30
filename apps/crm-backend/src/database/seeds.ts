export const INITIAL_CURRENCIES = [
  { code: "PKR", name: "Pakistani Rupee", symbol: "Rs", symbolPlacement: "PREFIX", decimalPlaces: 2, isDefault: true },
  { code: "USD", name: "US Dollar", symbol: "$", symbolPlacement: "PREFIX", decimalPlaces: 2, isDefault: false },
  { code: "AED", name: "UAE Dirham", symbol: "د.إ", symbolPlacement: "SUFFIX", decimalPlaces: 2, isDefault: false },
  { code: "SAR", name: "Saudi Riyal", symbol: "﷼", symbolPlacement: "SUFFIX", decimalPlaces: 2, isDefault: false },
  { code: "GBP", name: "British Pound", symbol: "£", symbolPlacement: "PREFIX", decimalPlaces: 2, isDefault: false },
  { code: "EUR", name: "Euro", symbol: "€", symbolPlacement: "SUFFIX", decimalPlaces: 2, isDefault: false },
  { code: "CAD", name: "Canadian Dollar", symbol: "C$", symbolPlacement: "PREFIX", decimalPlaces: 2, isDefault: false },
  { code: "AUD", name: "Australian Dollar", symbol: "A$", symbolPlacement: "PREFIX", decimalPlaces: 2, isDefault: false },
  { code: "CNY", name: "Chinese Yuan", symbol: "¥", symbolPlacement: "PREFIX", decimalPlaces: 2, isDefault: false },
  { code: "TRY", name: "Turkish Lira", symbol: "₺", symbolPlacement: "PREFIX", decimalPlaces: 2, isDefault: false },
];

export const INITIAL_COUNTRIES = [
  { isoCode: "PK", name: "Pakistan", phoneCode: "+92", defaultCurrencyCode: "PKR" },
  { isoCode: "AE", name: "United Arab Emirates", phoneCode: "+971", defaultCurrencyCode: "AED" },
  { isoCode: "SA", name: "Saudi Arabia", phoneCode: "+966", defaultCurrencyCode: "SAR" },
  { isoCode: "GB", name: "United Kingdom", phoneCode: "+44", defaultCurrencyCode: "GBP" },
  { isoCode: "US", name: "United States", phoneCode: "+1", defaultCurrencyCode: "USD" },
  { isoCode: "CA", name: "Canada", phoneCode: "+1", defaultCurrencyCode: "CAD" },
  { isoCode: "TR", name: "Turkey", phoneCode: "+90", defaultCurrencyCode: "TRY" },
];

export const INITIAL_PAYMENT_METHODS = [
  { code: "CASH", displayName: "Cash (PKR)", icon: "payments", isEnabled: true, allowsChange: true, requiresReference: false, requiresCustomerReference: false, displayOrder: 1 },
  { code: "CARD", displayName: "Debit / Credit Card (PayPak / 1Link)", icon: "credit_card", isEnabled: true, allowsChange: false, requiresReference: true, requiresCustomerReference: false, displayOrder: 2 },
  { code: "RAAST", displayName: "Raast Instant QR (SBP)", icon: "qr_code_2", isEnabled: true, allowsChange: false, requiresReference: true, requiresCustomerReference: false, displayOrder: 3 },
  { code: "JAZZCASH", displayName: "JazzCash Merchant Till", icon: "phone_android", isEnabled: true, allowsChange: false, requiresReference: true, requiresCustomerReference: false, displayOrder: 4 },
  { code: "EASYPAISA", displayName: "Easypaisa QR / Till", icon: "smartphone", isEnabled: true, allowsChange: false, requiresReference: true, requiresCustomerReference: false, displayOrder: 5 },
  { code: "STORE_CREDIT", displayName: "Customer Khata (Udhaar)", icon: "account_balance_wallet", isEnabled: true, allowsChange: false, requiresReference: false, requiresCustomerReference: true, displayOrder: 6 },
  { code: "BANK_TRANSFER", displayName: "Direct Online Bank Transfer (IBFT)", icon: "account_balance", isEnabled: true, allowsChange: false, requiresReference: true, requiresCustomerReference: false, displayOrder: 7 },
  { code: "CHEQUE", displayName: "Bank Cheque", icon: "receipt", isEnabled: false, allowsChange: false, requiresReference: true, requiresCustomerReference: true, displayOrder: 8 },
];

export const INITIAL_DENOMINATIONS = [
  { currencyCode: "PKR", value: "100.00", displayLabel: "Rs 100", displayOrder: 1 },
  { currencyCode: "PKR", value: "500.00", displayLabel: "Rs 500", displayOrder: 2 },
  { currencyCode: "PKR", value: "1000.00", displayLabel: "Rs 1000", displayOrder: 3 },
  { currencyCode: "PKR", value: "5000.00", displayLabel: "Rs 5000", displayOrder: 4 },
  { currencyCode: "USD", value: "5.00", displayLabel: "$5", displayOrder: 1 },
  { currencyCode: "USD", value: "10.00", displayLabel: "$10", displayOrder: 2 },
  { currencyCode: "USD", value: "20.00", displayLabel: "$20", displayOrder: 3 },
  { currencyCode: "USD", value: "50.00", displayLabel: "$50", displayOrder: 4 },
  { currencyCode: "USD", value: "100.00", displayLabel: "$100", displayOrder: 5 },
];

export const INITIAL_INDUSTRY_TEMPLATES = [
  {
    code: "HARDWARE",
    name: "Hardware & Sanitary Store",
    icon: "construction",
    description: "Pipes, sanitary fittings, electrical supplies, paints, tools, and hardware",
    starterCategories: [
      { name: "Sanitary & Plumbing", slug: "sanitary-plumbing", description: "Pipes, taps, PPRC, PVC fittings, and valves" },
      { name: "Electrical & Wiring", slug: "electrical-wiring", description: "Cables, switches, breakers, lights, and conduits" },
      { name: "Paints & Chemicals", slug: "paints-chemicals", description: "Distempers, enamels, primers, brushes, and thinners" },
      { name: "Hand & Power Tools", slug: "tools-hardware", description: "Drills, grinders, wrenches, hammers, and screwdrivers" },
      { name: "Fasteners & Fitting Hardware", slug: "fasteners-bolts", description: "Screws, nuts, bolts, hinges, locks, and nails" },
      { name: "Building Materials", slug: "building-materials", description: "Cement, plaster, adhesives, waterproofing, and steel wire" },
    ],
  },
  {
    code: "GROCERY",
    name: "Kiryana & Supermarket",
    icon: "local_grocery_store",
    description: "Atta, daal, banaspati ghee, spices, beverages, and household staples",
    starterCategories: [
      { name: "Atta, Rice & Grains", slug: "atta-rice-grains", description: "Flour, basmati rice, and cereals" },
      { name: "Daal, Pulses & Oil", slug: "daal-pulses-oil", description: "Lentils, banaspati ghee, and cooking oil" },
      { name: "Spices & Masala", slug: "spices-masala", description: "National/Shan spices, salt, and seasoning" },
      { name: "Tea & Beverages", slug: "tea-beverages", description: "Chai patti, juices, soft drinks, and mineral water" },
      { name: "Dairy & Bakery", slug: "dairy-bakery", description: "Milk, butter, bread, and rusks" },
      { name: "Snacks & Biscuits", slug: "snacks-biscuits", description: "Chips, biscuits, and confectionery" },
    ],
  },
  {
    code: "RETAIL",
    name: "Clothing & Cloth Merchant",
    icon: "checkroom",
    description: "Unstitched lawn, ready-to-wear kurtas, formal dresses, and shawls",
    starterCategories: [
      { name: "Unstitched Lawn & Cotton", slug: "unstitched-fabric", description: "Suits and fabrics for men and women" },
      { name: "Ready-to-Wear (Kurta/Shalwar)", slug: "ready-to-wear", description: "Stitched kurtas and suits" },
      { name: "Formal & Festive Wear", slug: "formal-wear", description: "Party wear and wedding apparel" },
      { name: "Shawls & Dupattas", slug: "shawls-dupattas", description: "Pashmina shawls, chiffon dupattas" },
      { name: "Footwear & Khussa", slug: "footwear-khussa", description: "Traditional khussa, sandals, and formal shoes" },
    ],
  },
  {
    code: "ELECTRONICS",
    name: "Mobile & Electronics Shop",
    icon: "devices",
    description: "Smartphones, PTA approved devices, fast chargers, and repair parts",
    starterCategories: [
      { name: "Smartphones & Tablets", slug: "smartphones", description: "New and used PTA-approved phones" },
      { name: "Chargers & Power Banks", slug: "chargers-power", description: "Fast chargers, adapters, and cables" },
      { name: "Audio & Airpods", slug: "audio-airpods", description: "Wireless earbuds, neckbands, and speakers" },
      { name: "Mobile Covers & Glass", slug: "covers-glass", description: "Screen protectors, cases, and back wraps" },
    ],
  },
  {
    code: "PHARMACY",
    name: "Medical Store & Pharmacy",
    icon: "medication",
    description: "Prescription medicines, OTC drugs, baby care, and surgical supplies",
    starterCategories: [
      { name: "Prescription Medicines", slug: "prescription-meds", description: "Doctor prescribed pharmaceutical drugs" },
      { name: "OTC & Pain Relief", slug: "otc-pain-relief", description: "Panadol, Disprin, and syrups" },
      { name: "Baby Care & Milk Formula", slug: "baby-care", description: "Diapers, formula milk, and baby food" },
      { name: "First Aid & Surgical", slug: "first-aid-surgical", description: "Bandages, antiseptics, and thermometers" },
    ],
  },
  {
    code: "CUSTOM",
    name: "General Retail POS",
    icon: "point_of_sale",
    description: "Standard retail store with universal merchandise items",
    starterCategories: [
      { name: "General Merchandise", slug: "general", description: "Standard inventory products" },
    ],
  },
];

// Re-export hardware, configuration & setup steps seeds
export {
  INITIAL_SETUP_STEPS,
  INITIAL_STOCK_LOCATIONS,
  INITIAL_KEYBOARD_SHORTCUTS,
  INITIAL_BACKUP_CONFIGURATION,
} from "./config-seeds";

export {
  INITIAL_UNITS_OF_MEASURE,
  INITIAL_HARDWARE_CATEGORIES,
} from "./catalog-seeds";



