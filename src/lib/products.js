export const PRODUCTS = [
  { id: 1, name: "Lakeshore Dawn", category: "Unisex", price: 48000, accent: "#8fd3d8", accentDeep: "#0e6670", notes: "Sea salt, bergamot, driftwood", tag: "Bestseller" },
  { id: 2, name: "Mango Grove", category: "Women", price: 52000, accent: "#ffd27a", accentDeep: "#e0952b", notes: "Ripe mango, jasmine, vanilla", tag: null },
  { id: 3, name: "Nyika Mist", category: "Men", price: 55000, accent: "#a9c7a0", accentDeep: "#2f6b4f", notes: "Pine, vetiver, wet moss", tag: null },
  { id: 4, name: "Baobab Oud", category: "Unisex", price: 89000, accent: "#d9a27a", accentDeep: "#6b3a1e", notes: "Oud, amber, smoked wood", tag: "Premium" },
  { id: 5, name: "Frangipani Night", category: "Women", price: 61000, accent: "#f6c1d0", accentDeep: "#b4416b", notes: "Frangipani, musk, rose", tag: "Bestseller" },
  { id: 6, name: "Rainmaker", category: "Men", price: 46000, accent: "#b9cdf0", accentDeep: "#2f4f9a", notes: "Petrichor, cedar, black pepper", tag: null },
  { id: 7, name: "Zomba Spice", category: "Unisex", price: 58000, accent: "#f2b08a", accentDeep: "#a8431f", notes: "Cardamom, clove, tonka bean", tag: null },
  { id: 8, name: "Kwacha Gold", category: "Women", price: 75000, accent: "#f7e08a", accentDeep: "#b8860b", notes: "Saffron, honey, sandalwood", tag: "New" },
];

export const CATEGORIES = ["All", "Women", "Men", "Unisex"];

export function getProduct(id) {
  return PRODUCTS.find((p) => p.id === Number(id));
}
