const railwayOrigin = "https://sharnaqa-production.up.railway.app";

export function clothingImageSource(imageUrl?: string): string | undefined {
  const source = imageUrl?.trim();
  if (!source) return undefined;
  if (/^https?:\/\//i.test(source)) return source;

  const path = "/" + source.replace(/^\/+/, "");
  if (!path.startsWith("/uploads/clothing-item/")) return undefined;

  const apiURL = import.meta.env.VITE_API_BASE_URL;
  const origin = apiURL && /^https?:\/\//i.test(apiURL) ? apiURL : railwayOrigin;
  return new URL(path, origin).href;
}
