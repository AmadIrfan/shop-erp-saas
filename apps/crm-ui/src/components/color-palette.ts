export interface PaletteColor {
  hex: string;
  name: string;
  group: string;
}

export const ENTERPRISE_COLOR_PALETTE: PaletteColor[] = [
  // Slate / Grayscale
  { hex: "#475569", name: "Slate", group: "Grayscale" },
  { hex: "#52525b", name: "Zinc", group: "Grayscale" },
  { hex: "#374151", name: "Charcoal", group: "Grayscale" },
  { hex: "#0f172a", name: "Midnight", group: "Grayscale" },

  // Blue / Indigo / Sky
  { hex: "#4f46e5", name: "Indigo", group: "Blue" },
  { hex: "#2563eb", name: "Royal Blue", group: "Blue" },
  { hex: "#0284c7", name: "Sky Blue", group: "Blue" },
  { hex: "#0891b2", name: "Cyan", group: "Blue" },

  // Green / Emerald / Teal
  { hex: "#059669", name: "Emerald", group: "Green" },
  { hex: "#16a34a", name: "Forest Green", group: "Green" },
  { hex: "#0d9488", name: "Teal", group: "Green" },
  { hex: "#65a30d", name: "Lime", group: "Green" },

  // Amber / Yellow / Orange
  { hex: "#d97706", name: "Amber", group: "Warm" },
  { hex: "#ea580c", name: "Orange", group: "Warm" },
  { hex: "#ca8a04", name: "Gold", group: "Warm" },
  { hex: "#b45309", name: "Copper", group: "Warm" },

  // Red / Rose / Coral
  { hex: "#dc2626", name: "Crimson Red", group: "Red" },
  { hex: "#e11d48", name: "Rose", group: "Red" },
  { hex: "#be123c", name: "Ruby", group: "Red" },
  { hex: "#f43f5e", name: "Coral", group: "Red" },

  // Purple / Violet / Fuchsia
  { hex: "#7c3aed", name: "Violet", group: "Purple" },
  { hex: "#9333ea", name: "Purple", group: "Purple" },
  { hex: "#c026d3", name: "Fuchsia", group: "Purple" },
  { hex: "#6366f1", name: "Iris", group: "Purple" },

  // Hardware / Industrial Accents
  { hex: "#78350f", name: "Bronze / Wood", group: "Industrial" },
  { hex: "#854d0e", name: "Brass / Metal", group: "Industrial" },
  { hex: "#1e293b", name: "Steel Black", group: "Industrial" },
  { hex: "#64748b", name: "Cool Grey", group: "Industrial" },

  // Bright POS Accents
  { hex: "#0ea5e9", name: "Electric Blue", group: "Accent" },
  { hex: "#10b981", name: "Mint Emerald", group: "Accent" },
  { hex: "#f59e0b", name: "Vibrant Amber", group: "Accent" },
  { hex: "#ec4899", name: "Pink Accent", group: "Accent" },
];

export const DEFAULT_CATEGORY_COLOR = "#4f46e5";

