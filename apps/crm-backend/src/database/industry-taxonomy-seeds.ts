export interface TaxonomyPresetSubcategory {
  name: string;
  slug: string;
  icon?: string;
  searchKeywords?: string[];
  defaultTaxRate?: string;
  defaultMarkupPercent?: string;
  hsCode?: string;
  attributeSchema?: Array<{
    name: string;
    type: "text" | "number" | "select";
    options?: string[];
    isRequired?: boolean;
  }>;
}

export interface TaxonomyPreset {
  key: string;
  name: string;
  keywords: string[];
  defaultTaxRate: string;
  defaultMarkupPercent: string;
  subcategories: TaxonomyPresetSubcategory[];
}

export const INDUSTRY_TAXONOMY_PRESETS: Record<string, TaxonomyPreset> = {
  sanitary: {
    key: "sanitary",
    name: "Sanitary & Plumbing",
    keywords: ["toti", "tap", "pipe", "cpvc", "pprc", "shower", "valve", "sanitary"],
    defaultTaxRate: "18.00",
    defaultMarkupPercent: "25.00",
    subcategories: [
      {
        name: "PPRC Pipes & Fittings",
        slug: "pprc-pipes-fittings",
        icon: "plumbing",
        searchKeywords: ["pprc", "water pipe", "elbow", "tee", "socket"],
        defaultMarkupPercent: "22.00",
        attributeSchema: [
          { name: "Diameter (mm)", type: "select", options: ["20mm", "25mm", "32mm", "40mm", "50mm"], isRequired: true },
          { name: "Pressure Class", type: "select", options: ["PN 16", "PN 20", "PN 25"] },
        ],
      },
      {
        name: "PVC Drainage & Waste",
        slug: "pvc-drainage-waste",
        icon: "shower",
        searchKeywords: ["drain", "pvc pipe", "p-trap", "floor trap", "gully"],
        defaultMarkupPercent: "20.00",
        attributeSchema: [
          { name: "Diameter (inch)", type: "select", options: ['2"', '3"', '4"', '6"'], isRequired: true },
        ],
      },
      {
        name: "Bib Cocks & Faucets",
        slug: "bib-cocks-faucets",
        icon: "water_drop",
        searchKeywords: ["toti", "faucet", "mixer", "bib cock", "sink mixer"],
        defaultMarkupPercent: "30.00",
        attributeSchema: [
          { name: "Body Material", type: "select", options: ["Solid Brass", "Stainless Steel", "Zinc Alloy", "Plastic"] },
        ],
      },
      {
        name: "Ball Valves & Gate Valves",
        slug: "ball-valves-gate-valves",
        icon: "valve",
        searchKeywords: ["valve", "check valve", "water control", "brass valve"],
        defaultMarkupPercent: "25.00",
      },
    ],
  },
  steel: {
    key: "steel",
    name: "Steel & Structural Hardware",
    keywords: ["saria", "rebar", "iron", "girders", "t-iron", "angle", "patti", "wire"],
    defaultTaxRate: "18.00",
    defaultMarkupPercent: "10.00",
    subcategories: [
      {
        name: "Deformed Steel Rebars (Saria)",
        slug: "deformed-steel-rebars",
        icon: "architecture",
        searchKeywords: ["saria", "g-60", "rebar", "steel bar", "soot"],
        defaultMarkupPercent: "8.00",
        attributeSchema: [
          { name: "Grade", type: "select", options: ["Grade 60", "Grade 40"], isRequired: true },
          { name: "Diameter", type: "select", options: ["3 Soot (10mm)", "4 Soot (12mm)", "6 Soot (19mm)", "8 Soot (25mm)"] },
        ],
      },
      {
        name: "Girders & T-Iron",
        slug: "girders-t-iron",
        icon: "construction",
        searchKeywords: ["girder", "t-iron", "roof beam", "beam"],
        defaultMarkupPercent: "10.00",
      },
      {
        name: "Fasteners, Nuts & Bolts",
        slug: "fasteners-nuts-bolts",
        icon: "hardware",
        searchKeywords: ["nut bolt", "screw", "rawalpug", "threaded rod"],
        defaultMarkupPercent: "35.00",
        attributeSchema: [
          { name: "Thread Size", type: "text", isRequired: true },
          { name: "Material", type: "select", options: ["Mild Steel", "Stainless Steel 304", "Galvanized"] },
        ],
      },
    ],
  },
  foam: {
    key: "foam",
    name: "Foam & Mattresses",
    keywords: ["foam", "gaddi", "mattress", "cushion", "molty", "diamond", "sofa"],
    defaultTaxRate: "18.00",
    defaultMarkupPercent: "30.00",
    subcategories: [
      {
        name: "High Density Foam Sheets",
        slug: "high-density-foam-sheets",
        icon: "bed",
        searchKeywords: ["d-32", "sheet", "foam sheet", "density"],
        defaultMarkupPercent: "28.00",
        attributeSchema: [
          { name: "Density Grade", type: "select", options: ["D-28", "D-32", "D-40", "Super Soft"], isRequired: true },
          { name: "Thickness (inch)", type: "number", isRequired: true },
          { name: "Dimensions", type: "text" },
        ],
      },
      {
        name: "Spring & Orthopedic Mattresses",
        slug: "spring-orthopedic-mattresses",
        icon: "single_bed",
        searchKeywords: ["ortho", "pocket spring", "bed mattress"],
        defaultMarkupPercent: "35.00",
      },
    ],
  },
};

