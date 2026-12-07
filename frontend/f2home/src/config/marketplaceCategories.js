import { Carrot, Apple, Wheat, Bean, PawPrint, Egg, Flame } from "lucide-react";

// Single source of truth for marketplace categories - used by the category
// page (label/icon lookup) and the product form's category picker. Mirrored
// as static entries in config/apps.json for the sidebar (plain JSON can't
// import this), so keep the two in sync by hand if a category is added.
export const MARKETPLACE_CATEGORIES = [
  { id: "vegetables", label: "Vegetables", icon: Carrot },
  { id: "fruits", label: "Fruits", icon: Apple },
  { id: "rice-grains", label: "Rice & Grains", icon: Wheat },
  { id: "dhals-pulses", label: "Dhals & Pulses", icon: Bean },
  { id: "sheep-livestock", label: "Sheep & Livestock", icon: PawPrint },
  { id: "dairy-poultry", label: "Dairy & Poultry", icon: Egg },
  { id: "spices-herbs", label: "Spices & Herbs", icon: Flame },
  { id: "nuts-seeds", label: "Nuts, Dry Fruits & Seeds", icon: Bean },
  { id: "cooking-oils", label: "Cooking Oils", icon: Flame },
  { id: "meat-fish", label: "Meat, Poultry, Fish & Eggs", icon: Egg },
  { id: "daily-essentials", label: "Daily Essentials", icon: Wheat },
];

export const getCategoryById = (id) =>
  MARKETPLACE_CATEGORIES.find((category) => category.id === id) || null;

export const PRODUCT_UNITS = ["kg", "gram", "dozen", "litre", "piece"];

// Short unit labels for tight spaces (product tiles, cart badges).
const UNIT_ABBR = { kg: "kg", gram: "g", dozen: "dz", litre: "L", piece: "pc" };
export const shortUnit = (unit) => UNIT_ABBR[unit] || unit;

// Categories that cannot be stored more than ~2 days. The backend
// (f2home.marketplace.perishable-categories) is the source of truth and
// auto-expires these 48h after listing; this list only drives UI hints.
export const PERISHABLE_CATEGORY_IDS = ["vegetables", "fruits"];
export const PERISHABLE_EXPIRY_HOURS = 48;
export const isPerishableCategory = (id) => PERISHABLE_CATEGORY_IDS.includes(id);
