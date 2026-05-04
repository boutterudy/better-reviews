import type { Review } from '../types';
import {
  type GoogleReviewsResponse,
  normalizeGoogleReview,
} from '../adapters/google';

export type GoogleFetchConfig = {
  accountId: string;
  locationId: string;
  accessToken: string;
  pageSize?: number;
  /** Next.js ISR revalidation in seconds. Ignored outside Next.js. Default: 3600. */
  revalidate?: number | false;
};

// Next.js extends RequestInit with a `next` option for ISR caching.
// The cast below is safe: in non-Next.js environments the extra key is ignored at runtime.
type NextRequestInit = RequestInit & {
  next?: { revalidate?: number | false; tags?: Array<string> };
};

const BASE_URL = 'https://mybusiness.googleapis.com/v4';

export async function fetchGoogleReviews(
  config: GoogleFetchConfig,
): Promise<Array<Review>> {
  const {
    accountId,
    locationId,
    accessToken,
    pageSize = 50,
    revalidate = 3600,
  } = config;

  const url = new URL(`${BASE_URL}/${accountId}/${locationId}/reviews`);
  url.searchParams.set('pageSize', String(pageSize));

  const res = await fetch(url.toString(), {
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
    },
    next: { revalidate },
  } as NextRequestInit);

  if (!res.ok) {
    throw new Error(
      `Google My Business API error: ${res.status} ${res.statusText}`,
    );
  }

  const data: GoogleReviewsResponse = await res.json();
  return (data.reviews ?? [])
    .map(normalizeGoogleReview)
    .filter((r): r is Review => r !== null);
}
