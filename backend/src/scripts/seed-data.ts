export type SeedProduct = {
  name: string;
  type: string;
  gender: string;
  colour: string;
  price: number;
  quantity: number;
  imageUrl: string;
  description: string;
};

export const seedProducts: SeedProduct[] = [
  {
    name: "Kapaz Everyday Black Crew Tee",
    type: "Crew Neck",
    gender: "Unisex",
    colour: "Black",
    price: 599,
    quantity: 18,
    imageUrl: "/products/black-crew.png?v=20260428",
    description:
      "Mid-weight cotton crew neck t-shirt with a clean everyday fit.",
  },
  {
    name: "Kapaz Green Polo Tee",
    type: "Polo",
    gender: "Men",
    colour: "Green",
    price: 799,
    quantity: 12,
    imageUrl: "/products/green-polo.png?v=20260428",
    description:
      "Structured polo t-shirt in breathable pique cotton for smart casual wear.",
  },
  {
    name: "Kapaz Cloud White V Neck Tee",
    type: "V Neck",
    gender: "Women",
    colour: "White",
    price: 549,
    quantity: 15,
    imageUrl: "/products/white-v-neck.png?v=20260428",
    description:
      "Soft white v-neck t-shirt with a relaxed drape and smooth finish.",
  },
  {
    name: "Kapaz Navy Oversized Tee",
    type: "Oversized",
    gender: "Unisex",
    colour: "Navy",
    price: 699,
    quantity: 9,
    imageUrl: "/products/navy-oversized.png?v=20260428",
    description:
      "Oversized navy t-shirt with dropped shoulders and dense cotton jersey.",
  },
  {
    name: "Kapaz Coral Crop Tee",
    type: "Crop",
    gender: "Women",
    colour: "Coral",
    price: 649,
    quantity: 11,
    imageUrl: "/products/coral-crop.png?v=20260428",
    description:
      "Cropped cotton t-shirt with a bright coral tone and ribbed neckline.",
  },
  {
    name: "Kapaz Grey Henley Tee",
    type: "Henley",
    gender: "Men",
    colour: "Grey",
    price: 749,
    quantity: 7,
    imageUrl: "/products/grey-henley.png?v=20260428",
    description:
      "Three-button henley t-shirt in heather grey with a fitted profile.",
  },
  {
    name: "Kapaz Maroon Longline Tee",
    type: "Longline",
    gender: "Men",
    colour: "Maroon",
    price: 679,
    quantity: 10,
    imageUrl: "/products/maroon-longline.png?v=20260428",
    description:
      "Longline t-shirt with a curved hem and rich maroon garment dye.",
  },
  {
    name: "Kapaz Lavender Relaxed Tee",
    type: "Relaxed",
    gender: "Women",
    colour: "Lavender",
    price: 629,
    quantity: 13,
    imageUrl: "/products/lavender-relaxed.png?v=20260428",
    description:
      "Relaxed lavender t-shirt made from soft combed cotton jersey.",
  },
  {
    name: "Kapaz Olive Pocket Tee",
    type: "Pocket",
    gender: "Unisex",
    colour: "Olive",
    price: 579,
    quantity: 16,
    imageUrl: "/products/olive-pocket.png?v=20260428",
    description:
      "Olive pocket t-shirt with reinforced stitching and a classic straight fit.",
  },
  {
    name: "Kapaz Blue Performance Tee",
    type: "Performance",
    gender: "Unisex",
    colour: "Blue",
    price: 899,
    quantity: 8,
    imageUrl: "/products/blue-performance.png?v=20260428",
    description:
      "Lightweight performance t-shirt with stretch and quick-dry comfort.",
  },
];
