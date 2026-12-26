import type { Client } from "pg";

export const INITIAL_UNITS_OF_MEASURE = [
  { code: "PCS", name: "Piece / Item", category: "COUNT", symbol: "pcs", allowDecimal: false, conversionFactor: "1.0000", displayOrder: 1 },
  { code: "DOZEN", name: "Dozen (12 Pcs)", category: "COUNT", symbol: "doz", allowDecimal: false, baseUnitCode: "PCS", conversionFactor: "12.0000", displayOrder: 2 },
  { code: "BOX", name: "Box / Pack", category: "PACKAGING", symbol: "box", allowDecimal: false, conversionFactor: "1.0000", displayOrder: 3 },
  { code: "KG", name: "Kilogram", category: "WEIGHT", symbol: "kg", allowDecimal: true, conversionFactor: "1.0000", displayOrder: 4 },
  { code: "GRAM", name: "Gram", category: "WEIGHT", symbol: "g", allowDecimal: true, baseUnitCode: "KG", conversionFactor: "0.0010", displayOrder: 5 },
  { code: "MTR", name: "Meter", category: "LENGTH", symbol: "m", allowDecimal: true, conversionFactor: "1.0000", displayOrder: 6 },
  { code: "FT", name: "Feet / Foot", category: "LENGTH", symbol: "ft", allowDecimal: true, conversionFactor: "1.0000", displayOrder: 7 },
  { code: "INCH", name: "Inches", category: "LENGTH", symbol: "in", allowDecimal: true, baseUnitCode: "FT", conversionFactor: "0.0833", displayOrder: 8 },
  { code: "CM", name: "Centimeter", category: "LENGTH", symbol: "cm", allowDecimal: true, baseUnitCode: "MTR", conversionFactor: "0.0100", displayOrder: 9 },
  { code: "MM", name: "Millimeter", category: "LENGTH", symbol: "mm", allowDecimal: true, baseUnitCode: "MTR", conversionFactor: "0.0010", displayOrder: 10 },
  { code: "SHEET", name: "Sheet", category: "AREA", symbol: "sheet", allowDecimal: false, conversionFactor: "1.0000", displayOrder: 11 },
  { code: "ROLL", name: "Roll", category: "PACKAGING", symbol: "roll", allowDecimal: false, conversionFactor: "1.0000", displayOrder: 12 },
  { code: "SET", name: "Set / Pair", category: "COUNT", symbol: "set", allowDecimal: false, conversionFactor: "1.0000", displayOrder: 13 },
  { code: "BAG", name: "Bag / Bori", category: "PACKAGING", symbol: "bag", allowDecimal: false, conversionFactor: "1.0000", displayOrder: 14 },
  { code: "LTR", name: "Liter", category: "VOLUME", symbol: "L", allowDecimal: true, conversionFactor: "1.0000", displayOrder: 15 },
  { code: "ML", name: "Milliliter", category: "VOLUME", symbol: "ml", allowDecimal: true, baseUnitCode: "LTR", conversionFactor: "0.0010", displayOrder: 16 },
];

export const INITIAL_HARDWARE_CATEGORIES = [
  { name: "Sanitary & Plumbing", slug: "sanitary-plumbing", icon: "plumbing", description: "Pipes, taps, PPRC, PVC fittings, and valves", displayOrder: 1 },
  { name: "Electrical & Wiring", slug: "electrical-wiring", icon: "bolt", description: "Cables, switches, breakers, lights, and conduits", displayOrder: 2 },
  { name: "Paints & Solvents", slug: "paints-solvents", icon: "format_paint", description: "Enamels, distempers, primers, thinners, and brushes", displayOrder: 3 },
  { name: "Hand & Power Tools", slug: "hand-power-tools", icon: "construction", description: "Drills, grinders, wrenches, hammers, and screwdrivers", displayOrder: 4 },
  { name: "Fasteners & Fitting Hardware", slug: "fasteners-hardware", icon: "build", description: "Screws, nuts, bolts, hinges, door handles, locks, and nails", displayOrder: 5 },
  { name: "Foam Sheets & Cushions", slug: "foam-cushions", icon: "bed", description: "Foam mattresses, sheets, sofa foam, memory foam, and bonded foam", displayOrder: 6 },
  { name: "Plywood & Wood Sheets", slug: "plywood-sheets", icon: "layers", description: "Commercial plywood, MDF, chipboard, and laminates", displayOrder: 7 },
  { name: "Adhesives & Sealants", slug: "adhesives-sealants", icon: "hardware", description: "SamadBond, silicon sealants, wood glue, and epoxy", displayOrder: 8 },
];

export async function seedCatalogDefaults(client: Client): Promise<void> {
  for (const u of INITIAL_UNITS_OF_MEASURE) {
    await client.query(
      `INSERT INTO units_of_measure (code, name, category, symbol, allow_decimal, base_unit_code, conversion_factor, display_order, is_active)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, true)
       ON CONFLICT (code) DO UPDATE SET
         name = EXCLUDED.name, category = EXCLUDED.category, symbol = EXCLUDED.symbol,
         allow_decimal = EXCLUDED.allow_decimal, conversion_factor = EXCLUDED.conversion_factor, display_order = EXCLUDED.display_order`,
      [u.code, u.name, u.category, u.symbol, u.allowDecimal, u.baseUnitCode || null, u.conversionFactor, u.displayOrder]
    );
  }

  for (const cat of INITIAL_HARDWARE_CATEGORIES) {
    await client.query(
      `INSERT INTO categories (name, slug, icon, description, display_order, is_active)
       VALUES ($1, $2, $3, $4, $5, true)
       ON CONFLICT (slug) DO UPDATE SET
         name = EXCLUDED.name, icon = EXCLUDED.icon, description = EXCLUDED.description, display_order = EXCLUDED.display_order`,
      [cat.name, cat.slug, cat.icon, cat.description, cat.displayOrder]
    );
  }
}
