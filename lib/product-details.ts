import "server-only";
import type { DetailBlock } from "@/components/product-details";
import data from "./product-details.json";

// "About this product" content per product slug: write-up, spec chart, extra photos, video.
// Copied from the old Shopify product pages on 18 Dec 2026 (photos in public/products/details).
const details = data as unknown as Record<string, DetailBlock[]>;
export const productDetails = (slug: string): DetailBlock[] => details[slug] ?? [];
