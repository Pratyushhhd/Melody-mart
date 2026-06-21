import type { Product } from "./types";

export const defaultProducts: Product[] = [
  {
    id: "1",
    name: "Fender Stratocaster",
    price: 85000,
    category: "Guitars",
    image:
      "https://images.unsplash.com/photo-1564186763535-ebb21ef5277f?w=500",
    description:
      "The legendary Stratocaster with iconic tone and playability.",
  },
  {
    id: "2",
    name: "Yamaha Drums",
    price: 120000,
    category: "Drums",
    image:
      "https://images.unsplash.com/photo-1519892300165-cb5542fb47c7?w=500",
    description: "Professional drum kit for studio and live performance.",
  },
  {
    id: "3",
    name: "Roland Keyboard",
    price: 65000,
    category: "Keyboards",
    image:
      "https://images.unsplash.com/photo-1520523839897-bd0b52f945a0?w=500",
    description: "Digital piano with weighted keys and rich sound library.",
  },
  {
    id: "4",
    name: "Sony Headphones",
    price: 15000,
    category: "Headphones",
    image:
      "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500",
    description: "Premium noise-cancelling headphones for critical listening.",
  },
];

export function getCategoriesFromProducts(products: Product[]) {
  return ["All", ...Array.from(new Set(products.map((p) => p.category)))];
}
