export const PRODUCT_COLOURS = {
  Black: "#1A1917",
  White: "#F5F2ED",
  Navy: "#1E2B4A",
  Green: "#2D5016",
  Olive: "#58663A",
  Blue: "#3B7FAF",
  Coral: "#D86D58",
  Maroon: "#7B2835",
  Grey: "#8C8780",
  Lavender: "#A798C7",
} as const;

export type ProductColourName = keyof typeof PRODUCT_COLOURS;

export const PRODUCT_COLOUR_OPTIONS = Object.keys(PRODUCT_COLOURS) as ProductColourName[];

const LIGHT_PRODUCT_COLOURS = new Set<string>(["White", "Grey", "Lavender"]);

export function normaliseProductColour(colour: string): ProductColourName {
  const value = colour.trim().toLowerCase();

  const exactMatch = PRODUCT_COLOUR_OPTIONS.find((option) => option.toLowerCase() === value);

  if (exactMatch) return exactMatch;

  if (value.includes("black")) return "Black";
  if (value.includes("white")) return "White";
  if (value.includes("navy")) return "Navy";
  if (value.includes("green") || value.includes("forest")) return "Green";
  if (value.includes("olive")) return "Olive";
  if (value.includes("blue")) return "Blue";
  if (value.includes("coral") || value.includes("rust")) return "Coral";
  if (value.includes("maroon")) return "Maroon";
  if (value.includes("grey") || value.includes("gray") || value.includes("stone")) return "Grey";
  if (value.includes("lavender")) return "Lavender";

  const match = PRODUCT_COLOUR_OPTIONS.find((option) => {
    const optionValue = option.toLowerCase();

    return value === optionValue || value.includes(optionValue) || optionValue.includes(value);
  });

  return match ?? "Grey";
}

export function getProductColourValue(colour: string) {
  return PRODUCT_COLOURS[normaliseProductColour(colour)];
}

export function isLightProductColour(colour: string) {
  return LIGHT_PRODUCT_COLOURS.has(normaliseProductColour(colour));
}

export function getProductPlaceholderImage(colour: string) {
  const normalised = normaliseProductColour(colour);

  const paths: Record<ProductColourName, string> = {
    Black: "/products/black-crew.png",
    White: "/products/white-v-neck.png",
    Navy: "/products/navy-oversized.png",
    Green: "/products/green-polo.png",
    Olive: "/products/olive-pocket.png",
    Blue: "/products/blue-performance.png",
    Coral: "/products/coral-crop.png",
    Maroon: "/products/maroon-longline.png",
    Grey: "/products/grey-henley.png",
    Lavender: "/products/lavender-relaxed.png",
  };

  return paths[normalised];
}

export function getProductImageUrl(imageUrl: string | undefined, colour: string) {
  const localProductSvgPattern = /(\/products\/[^?#]+)\.svg([?#].*)?$/;
  const fallbackImageUrl = imageUrl?.trim() || getProductPlaceholderImage(colour);

  return fallbackImageUrl.replace(localProductSvgPattern, "$1.png$2");
}
