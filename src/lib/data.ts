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
    stock: 12,
    specs: {
      "Body Material": "Alder",
      Neck: "Maple, Bolt-On",
      Fingerboard: "Rosewood, 22 frets",
      Pickups: "3 Single-Coil",
      "Scale Length": '25.5" (648 mm)',
      Weight: "3.6 kg",
    },
  },
  {
    id: "2",
    name: "Yamaha Drums",
    price: 120000,
    category: "Drums",
    image:
      "https://images.unsplash.com/photo-1519892300165-cb5542fb47c7?w=500",
    description: "Professional drum kit for studio and live performance.",
    stock: 5,
    specs: {
      Shells: "Maple / Birch",
      "Bass Drum": '22" x 18"',
      "Tom Toms": '10" x 8", 12" x 9", 14" x 11"',
      "Floor Tom": '16" x 16"',
      "Snare Drum": '14" x 6.5"',
      Hardware: "Included",
    },
  },
  {
    id: "3",
    name: "Roland Keyboard",
    price: 65000,
    category: "Keyboards",
    image:
      "https://images.unsplash.com/photo-1520523839897-bd0b52f945a0?w=500",
    description: "Digital piano with weighted keys and rich sound library.",
    stock: 8,
    specs: {
      Keys: "88 Weighted (PHA-4)",
      "Sound Engine": "SuperNATURAL Piano",
      Polyphony: "128 voices",
      Speakers: "2 x 25W",
      Connectivity: "USB, MIDI, Audio In/Out",
      Weight: "26.9 kg",
    },
  },
  {
    id: "4",
    name: "Sony Headphones",
    price: 15000,
    category: "Headphones",
    image:
      "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500",
    description: "Premium noise-cancelling headphones for critical listening.",
    stock: 25,
    specs: {
      Driver: "40mm Dynamic",
      "Frequency Response": "4 Hz - 40,000 Hz",
      "Noise Cancelling": "Adaptive (ANC)",
      Bluetooth: "5.0 (SBC, AAC, LDAC)",
      "Battery Life": "30 hours (NC ON)",
      Weight: "254 g",
    },
  },
];

export function getCategoriesFromProducts(products: Product[]) {
  return ["All", ...Array.from(new Set(products.map((p) => p.category)))];
}
