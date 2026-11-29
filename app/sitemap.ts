import type { MetadataRoute } from "next";
import { getProducts } from "@/modules/catalog/repository";
import { site, isLive } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
 if (!isLive) return [];
 const pages = ["", "/catalogue/", "/depot-vente/rennes/"];
 const products = getProducts()
  .filter(p => !p.demo && p.status === "available")
  .map(p => `/produit/${p.slug}/`);
 return [...pages, ...products].map(path => ({
  url: `${site.url}${path}`,
  changeFrequency: path === "" || path === "/catalogue/" ? "daily" as const : "weekly" as const,
  priority: path === "" ? 1 : path === "/catalogue/" ? 0.9 : 0.7,
 }));
}
