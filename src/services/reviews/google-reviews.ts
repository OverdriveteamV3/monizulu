import { cache as reactCache } from "react";
import { demoBusiness } from "@/config/business";

export type GoogleReview = {
  authorName: string;
  rating: number;
  text: string;
  relativeTime?: string;
};

export type GoogleReviewsPayload = {
  rating?: number;
  userRatingCount?: number;
  reviews: GoogleReview[];
  placeId?: string;
  googleMapsUrl?: string;
  fetchedAt: string;
  live: boolean;
};

const reviewsCache = new Map<string, { at: number; data: GoogleReviewsPayload }>();
const TTL_MS = 1000 * 60 * 60;

const DEFAULT_REVIEWS_URL =
  process.env.GOOGLE_REVIEWS_URL?.trim() ??
  demoBusiness.googleMaps?.reviewsUrl ??
  demoBusiness.contact.mapsUrl;

const DEFAULT_PLACE_QUERY =
  process.env.GOOGLE_PLACE_QUERY?.trim() ?? `${demoBusiness.name}, ${demoBusiness.contact.address}`;

async function resolvePlaceId(apiKey: string): Promise<string | null> {
  const explicit = process.env.GOOGLE_PLACE_ID?.trim();
  if (explicit) return explicit;

  const url = new URL("https://maps.googleapis.com/maps/api/place/findplacefromtext/json");
  url.searchParams.set("input", DEFAULT_PLACE_QUERY);
  url.searchParams.set("inputtype", "textquery");
  url.searchParams.set("fields", "place_id");
  url.searchParams.set("key", apiKey);

  const res = await fetch(url, { next: { revalidate: 86_400 } });
  if (!res.ok) return null;

  const json = (await res.json()) as { candidates?: Array<{ place_id?: string }> };
  return json.candidates?.[0]?.place_id ?? null;
}

export async function fetchGoogleReviews(): Promise<GoogleReviewsPayload | null> {
  const apiKey = process.env.GOOGLE_PLACES_API_KEY?.trim();
  const mapsUrl = DEFAULT_REVIEWS_URL;

  if (!apiKey) {
    return null;
  }

  const placeId = await resolvePlaceId(apiKey);
  if (!placeId) return null;

  const cacheKey = placeId;
  const hit = reviewsCache.get(cacheKey);
  if (hit && Date.now() - hit.at < TTL_MS) return hit.data;

  const url = new URL("https://maps.googleapis.com/maps/api/place/details/json");
  url.searchParams.set("place_id", placeId);
  url.searchParams.set("fields", "rating,user_ratings_total,reviews,url");
  url.searchParams.set("key", apiKey);

  const res = await fetch(url, { next: { revalidate: TTL_MS / 1000 } });
  if (!res.ok) return null;

  const json = (await res.json()) as {
    result?: {
      rating?: number;
      user_ratings_total?: number;
      url?: string;
      reviews?: Array<{
        author_name: string;
        rating: number;
        text: string;
        relative_time_description?: string;
      }>;
    };
    status?: string;
  };

  if (json.status && json.status !== "OK") return null;

  const result = json.result;
  if (!result) return null;

  const data: GoogleReviewsPayload = {
    rating: result.rating,
    userRatingCount: result.user_ratings_total,
    googleMapsUrl: mapsUrl || result.url || demoBusiness.contact.mapsUrl,
    placeId,
    fetchedAt: new Date().toISOString(),
    live: true,
    reviews: (result.reviews ?? [])
      .filter((r) => r.text?.trim())
      .slice(0, 6)
      .map((r) => ({
        authorName: r.author_name,
        rating: r.rating,
        text: r.text,
        relativeTime: r.relative_time_description,
      })),
  };

  reviewsCache.set(cacheKey, { at: Date.now(), data });
  return data;
}

/** Deduped per request — safe to call from multiple server components on one page. */
export const getGoogleReviews = reactCache(fetchGoogleReviews);

export function formatGoogleRating(value: number | undefined | null): string | null {
  if (value == null || Number.isNaN(value)) return null;
  return value.toFixed(1);
}