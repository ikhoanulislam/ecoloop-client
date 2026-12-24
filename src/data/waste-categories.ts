export type WasteCategory = {
  id: string;
  name: string;
  description: string;
  examples: string[];
  pricePerKg: number;
  image: string;
  active: boolean;
};

export const demoCategories: WasteCategory[] = [
  {
    id: "plastic",
    name: "Plastic Waste",
    description: "Give used plastics a second life.",
    examples: ["Bottles", "Containers", "Packaging"],
    pricePerKg: 15,
    image: "/images/categories/plastic.webp",
    active: true
  },
  {
    id: "paper",
    name: "Paper & Cardboard",
    description: "Turn discarded paper into new possibilities.",
    examples: ["Newspapers", "Books", "Cardboard"],
    pricePerKg: 10,
    image: "/images/categories/paper.webp",
    active: true
  },
  {
    id: "glass",
    name: "Glass Waste",
    description: "Recover valuable materials from used glass.",
    examples: ["Bottles", "Jars", "Glass containers"],
    pricePerKg: 12,
    image: "/images/categories/glass.webp",
    active: true
  },
  {
    id: "metal",
    name: "Metal Waste",
    description: "Keep valuable metals in the circular economy.",
    examples: ["Cans", "Aluminium", "Scrap metal"],
    pricePerKg: 20,
    image: "/images/categories/metal.webp",
    active: true
  }
];
