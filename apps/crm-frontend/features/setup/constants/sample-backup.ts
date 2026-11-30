import type { StoreBackupData } from "@/types/contracts";

export const SAMPLE_STORE_BACKUP: StoreBackupData = {
  store: {
    storeName: "Al-Madina Cash & Carry",
    branchCode: "GULBERG-01",
    industryType: "GROCERY",
    currencyCode: "PKR",
    currencySymbol: "Rs",
    taxRegistrationNumber: "NTN: 8291034-7",
    phone: "0300 1234567",
    email: "almadina@store.pk",
    address: "Shop #12-14, Main Commercial Market, Gulberg III, Lahore",
    receiptHeader: "Bismillah-ir-Rahman-ir-Rahim\nAl-Madina Cash & Carry (Pvt) Ltd",
    receiptFooter: "Shukriya! JazakAllah Khair for your purchase.\nExchange within 3 days with receipt.",
  },
  owner: {
    name: "Muhammad Yasir",
    email: "yasir@almadina.pk",
    pinCode: "1234",
  },
  register: {
    code: "REG-01",
    name: "Front Checkout Counter",
  },
  taxRule: {
    name: "FBR GST (18%)",
    rate: "18.00",
  },
  categories: [
    { name: "Flour, Rice & Pulses", slug: "grains", description: "Atta, Basmati Rice, Dals", icon: "grain" },
    { name: "Cooking Oil & Ghee", slug: "oils", description: "Sunflower Oil, Desi Ghee", icon: "water_drop" },
    { name: "Dairy & Beverages", slug: "dairy", description: "Milk, Tea, Cold Drinks", icon: "local_cafe" },
    { name: "Spices & Condiments", slug: "spices", description: "Salt, Red Chilli, Garam Masala", icon: "restaurant" },
  ],
  products: [
    { name: "Aashirvaad Chakki Atta 10kg", sku: "ATTA-10KG", barcode: "8901030001011", price: "1450.00", costPrice: "1350.00", stockQuantity: 40, categorySlug: "grains" },
    { name: "Super Kernel Basmati Rice 5kg", sku: "RICE-5KG", barcode: "8901030001028", price: "1850.00", costPrice: "1650.00", stockQuantity: 30, categorySlug: "grains" },
    { name: "Dal Chana Special 1kg", sku: "DAL-CHANA", barcode: "8901030001035", price: "320.00", costPrice: "280.00", stockQuantity: 65, categorySlug: "grains" },
    { name: "Habib Cooking Oil 5L Pouch", sku: "OIL-HABIB-5L", barcode: "8901030001042", price: "2650.00", costPrice: "2450.00", stockQuantity: 25, categorySlug: "oils" },
    { name: "Tapal Danedar Tea 450g", sku: "TEA-TAPAL-450G", barcode: "8901030001059", price: "680.00", costPrice: "610.00", stockQuantity: 80, categorySlug: "dairy" },
    { name: "Olper's Full Cream Milk 1L", sku: "MILK-OLPERS-1L", barcode: "8901030001066", price: "290.00", costPrice: "260.00", stockQuantity: 120, categorySlug: "dairy" },
  ],
  customers: [
    { name: "Tariq Mahmood", phone: "0300 9876543", cnic: "35201-1234567-1", creditLimit: "50000.00", currentBalance: "4500.00", allowCredit: true },
    { name: "Chaudhry Akram", phone: "0321 8765432", cnic: "35201-7654321-3", creditLimit: "100000.00", currentBalance: "12800.00", allowCredit: true },
    { name: "Baji Rashida", phone: "0333 5554433", cnic: "35201-9988776-5", creditLimit: "25000.00", currentBalance: "0.00", allowCredit: true },
  ],
};
