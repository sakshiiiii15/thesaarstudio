import { Product } from "../app/models/product";

export function formatINR(amount?: number | null): string {
  if (typeof amount !== "number" || Number.isNaN(amount)) {
    return "₹0";
  }
  return `₹${Math.round(amount).toLocaleString("en-IN")}`;
}

export type ArtworkWorkKind = "originals" | "prints";

export function classifyArtworkKind(product: Product): ArtworkWorkKind {
  const categoryText = (product.parentCategories || [])
    .map((c) => c.name.toLowerCase())
    .join(" ");
  const fullText = `${categoryText} ${product.name.toLowerCase()} ${product.description.toLowerCase()}`;

  if (
    categoryText.includes("print") ||
    fullText.includes("giclée") ||
    fullText.includes("giclee") ||
    fullText.includes("fine art print") ||
    fullText.includes("edition of")
  ) {
    return "prints";
  }

  return "originals";
}

export function extractArtworkMeta(product: Product): {
  medium: string;
  dimensions: string;
  summaryLine: string;
  editionLabel: string;
} {
  const desc = (product.description || "").trim();
  const categoryName = product.parentCategories?.[0]?.name || "";
  const kind = classifyArtworkKind(product);

  // Extract dimensions like "36 × 48 inches", "24x30\"", "18 x 24 in"
  const dimMatch = desc.match(
    /(\d+(?:\.\d+)?)\s*[×xX]\s*(\d+(?:\.\d+)?)\s*(?:inches|inch|in|"|cm)?/i
  );
  let dimensions = "";
  if (dimMatch) {
    const unit = dimMatch[0].toLowerCase().includes("cm") ? " cm" : '"';
    dimensions = `${dimMatch[1]}×${dimMatch[2]}${unit}`;
  }

  // Determine concise gallery medium label
  const lower = desc.toLowerCase();
  let medium = "";
  if (lower.includes("giclée") || lower.includes("giclee")) {
    medium = "Archival Giclée Print";
  } else if (lower.includes("mixed media")) {
    medium = "Mixed Media on Linen";
  } else if (lower.includes("impasto") || lower.includes("palette knife")) {
    medium = lower.includes("oil") ? "Impasto Oil on Canvas" : "Textured Impasto Study";
  } else if (lower.includes("oil") && lower.includes("linen")) {
    medium = "Oil on Linen";
  } else if (lower.includes("oil") && lower.includes("panel")) {
    medium = "Oil on Wood Panel";
  } else if (lower.includes("oil")) {
    medium = "Oil on Canvas";
  } else if (lower.includes("acrylic")) {
    medium = "Acrylic on Canvas";
  } else if (lower.includes("watercolor") || lower.includes("watercolour")) {
    medium = "Watercolor on Cotton Rag";
  } else if (categoryName) {
    medium = categoryName;
  } else {
    medium = kind === "prints" ? "Archival Fine Art Print" : "Original Painting";
  }

  const summaryLine = dimensions ? `${medium}, ${dimensions}` : medium;
  const editionLabel =
    kind === "prints"
      ? "Signed Archival Print"
      : product.inStock
        ? "Original Artwork • Available"
        : "Original Artwork • Private Collection";

  return {
    medium,
    dimensions,
    summaryLine,
    editionLabel,
  };
}
