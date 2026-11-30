import type { BulkImportRowPayload } from "../types";

const TEMPLATE_HEADERS = [
  "name", "sku", "barcode", "brand", "category", "subcategory",
  "primary_unit", "price", "cost_price", "min_stock_threshold", "opening_stock",
  "allow_loose_sale", "pack_conversion_factor", "loose_unit", "loose_price",
  "length", "length_unit", "width", "width_unit", "weight", "weight_unit", "image_url",
];

const TEMPLATE_SAMPLES = [
  ["Commercial Plywood Sheet 8x4", "PLY-840", "8961001001", "Master", "Plywood & Wood Sheets", "Commercial Plywood", "SHEET", "3200", "2650", "5", "20", "false", "", "", "", "8", "FT", "4", "FT", "", "", ""],
  ["Masking Tape 20m Roll", "TAPE-20M", "8961001002", "3M", "Adhesives & Sealants", "Tapes", "ROLL", "1000", "750", "10", "30", "true", "20", "MTR", "55", "20", "MTR", "50", "MM", "", "", ""],
  ["Wood Glue 500g Pack", "GLUE-500G", "8961001003", "SamadBond", "Adhesives & Sealants", "Wood Glue", "PCS", "450", "340", "12", "45", "false", "", "", "", "", "", "", "", "500", "GRAM", ""],
];

export function downloadProductsCsvTemplate(): void {
  const lines = [
    TEMPLATE_HEADERS.join(","),
    ...TEMPLATE_SAMPLES.map((row) => row.map((cell) => `"${cell.replace(/"/g, '""')}"`).join(",")),
  ];
  const blob = new Blob([lines.join("\n")], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "shop-products-template.csv";
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

function splitCsvLine(line: string): string[] {
  const cells: string[] = [];
  let current = "";
  let inQuotes = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (ch === "," && !inQuotes) {
      cells.push(current.trim());
      current = "";
    } else {
      current += ch;
    }
  }
  cells.push(current.trim());
  return cells;
}

export function parseProductsCsv(csvText: string): {
  rows: BulkImportRowPayload[];
  parseErrors: string[];
} {
  const rawLines = csvText.replace(/\r\n/g, "\n").replace(/\r/g, "\n").split("\n").filter((l) => l.trim().length > 0);
  if (rawLines.length < 2) {
    return { rows: [], parseErrors: ["CSV file must include a header row and at least 1 product row."] };
  }

  const headers = splitCsvLine(rawLines[0]).map((h) => h.toLowerCase().replace(/\s+/g, "_"));
  const col = (name: string) => headers.indexOf(name);
  const rows: BulkImportRowPayload[] = [];
  const parseErrors: string[] = [];

  for (let i = 1; i < rawLines.length; i++) {
    const cells = splitCsvLine(rawLines[i]);
    const get = (key: string) => {
      const idx = col(key);
      return idx >= 0 ? cells[idx] ?? "" : "";
    };

    const name = get("name");
    const sku = get("sku");
    const priceNum = Number(get("price"));
    if (!name || !sku || Number.isNaN(priceNum)) {
      parseErrors.push(`Row ${i + 1}: Missing required name, sku, or valid numeric price.`);
      continue;
    }

    const looseFlag = get("allow_loose_sale").toLowerCase();
    rows.push({
      name,
      sku: sku.toUpperCase(),
      barcode: get("barcode") || undefined,
      brand: get("brand") || undefined,
      category: get("category") || undefined,
      subcategory: get("subcategory") || undefined,
      primaryUnit: get("primary_unit") || undefined,
      price: priceNum,
      costPrice: get("cost_price") ? Number(get("cost_price")) : undefined,
      minStockThreshold: get("min_stock_threshold") ? Number(get("min_stock_threshold")) : 5,
      openingStock: get("opening_stock") ? Number(get("opening_stock")) : 0,
      allowLooseSale: looseFlag === "true" || looseFlag === "1" || looseFlag === "yes",
      packConversionFactor: get("pack_conversion_factor") ? Number(get("pack_conversion_factor")) : undefined,
      looseUnit: get("loose_unit") || undefined,
      loosePrice: get("loose_price") ? Number(get("loose_price")) : undefined,
      length: get("length") || undefined,
      lengthUnit: get("length_unit") || undefined,
      width: get("width") || undefined,
      widthUnit: get("width_unit") || undefined,
      weight: get("weight") || undefined,
      weightUnit: get("weight_unit") || undefined,
      imageUrl: get("image_url") || undefined,
    });
  }

  return { rows, parseErrors };
}
