import { INITIAL_PRODUCT_FORM_VALUES } from "../constants";
import type {
  CategoryItem,
  ProductFormValues,
  ProductItem,
  ProductMeasurementItem,
  UnitOfMeasureItem,
} from "../types";

export function buildProductMeasurements(editingProduct: ProductItem | null): ProductMeasurementItem[] {
  const s = editingProduct?.specifications;
  if (s?.measurements?.length) return s.measurements;
  const rows: ProductMeasurementItem[] = [];
  const unitCode = s?.dimensionUnit || "FT";
  const sym = unitCode.toLowerCase();
  if (s?.dimensionLength) rows.push({ id: "slot-length", attribute: "Length", value: String(s.dimensionLength), unitCode, unitSymbol: sym });
  if (s?.dimensionWidth) rows.push({ id: "slot-width", attribute: "Width", value: String(s.dimensionWidth), unitCode, unitSymbol: sym });
  if (s?.dimensionThickness) rows.push({ id: "slot-thickness", attribute: "Thickness", value: String(s.dimensionThickness), unitCode: "INCH", unitSymbol: "in" });
  return rows;
}

export function buildProductFormInitialValues(
  editingProduct: ProductItem | null,
  units: UnitOfMeasureItem[],
  categories: CategoryItem[],
  locations: Array<{ id: string; name: string; code: string }>
): ProductFormValues {
  if (editingProduct) {
    const s = editingProduct.specifications;
    const activeLocations = locations
      .map((loc) => ({
        locationId: loc.id,
        locationName: loc.name,
        quantity: editingProduct.locations.find((l) => l.locationId === loc.id)?.quantity || 0,
      }))
      .filter((ls) => ls.quantity > 0);

    const selectedStocks =
      activeLocations.length > 0
        ? activeLocations
        : locations[0]
          ? [{ locationId: locations[0].id, locationName: locations[0].name, quantity: 0 }]
          : [];

    const totalStock = selectedStocks.reduce((sum, ls) => sum + (Number(ls.quantity) || 0), 0);

    return {
      id: editingProduct.id,
      name: editingProduct.name,
      sku: editingProduct.sku,
      barcode: editingProduct.barcode || "",
      brand: editingProduct.brand || "",
      description: editingProduct.description || "",
      supplierName: editingProduct.supplierName || "",
      taxRate: editingProduct.taxRate || "0",
      categoryId: editingProduct.categoryId || "",
      subcategoryId: editingProduct.subcategoryId || "",
      categoryIds: editingProduct.categoryIds || ([editingProduct.categoryId, editingProduct.subcategoryId].filter(Boolean) as string[]),
      primaryCategoryId: editingProduct.categoryId || "",
      primaryUnitId: editingProduct.primaryUnitId || "",
      secondaryUnitId: editingProduct.secondaryUnitId || "",
      allowLooseSale: Boolean(editingProduct.allowLooseSale),
      packConversionFactor: editingProduct.packConversionFactor || "",
      loosePrice: editingProduct.loosePrice || "",
      price: editingProduct.price,
      costPrice: editingProduct.costPrice || "",
      minStockThreshold: editingProduct.minStockThreshold,
      totalAvailableStock: totalStock,
      updateReason: "Price or details updated",
      dimensionLength: s?.dimensionLength || "",
      dimensionWidth: s?.dimensionWidth || "",
      dimensionThickness: s?.dimensionThickness || "",
      dimensionUnit: s?.dimensionUnit || "FT",
      dimensionLabel: s?.dimensionLabel || "",
      densityOrGrade: s?.densityOrGrade || "",
      colorOrFinish: s?.colorOrFinish || "",
      measurements: buildProductMeasurements(editingProduct),
      images: editingProduct.images || [],
      locationStocks: selectedStocks,
    };
  }

  const defaultCatId = categories[0]?.id || "";
  return {
    ...INITIAL_PRODUCT_FORM_VALUES,
    primaryUnitId: units[0]?.id || "",
    categoryId: defaultCatId,
    primaryCategoryId: defaultCatId,
    categoryIds: defaultCatId ? [defaultCatId] : [],
    locationStocks: locations[0] ? [{ locationId: locations[0].id, locationName: locations[0].name, quantity: 0 }] : [],
  };
}
