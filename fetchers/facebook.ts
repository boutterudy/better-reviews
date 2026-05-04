import type { Review } from '../types';
import {
  type FacebookReviewsResponse,
  normalizeFacebookReview,
} from '../adapters/facebook';

export type FacebookFetchConfig = {
  pageId: string;
  accessToken: string;
  limit?: number;
  fields?: Array<string>;
  /** Next.js ISR revalidation in seconds. Ignored outside Next.js. Default: 3600. */
  revalidate?: number | false;
};

type NextRequestInit = RequestInit & {
  next?: { revalidate?: number | false; tags?: Array<string> };
};

const BASE_URL = 'https://graph.facebook.com/v19.0';

const DEFAULT_FIELDS = [
  'id',
  'reviewer{id,name,picture.width(100){url}}',
  'rating',
  'review_text',
  'created_time',
  'recommendation_type',
  'has_rating',
  'has_review',
];

export async function fetchFacebookPageReviews(
  config: FacebookFetchConfig,
): Promise<Array<Review>> {
  const {
    pageId,
    accessToken,
    limit = 100,
    fields = DEFAULT_FIELDS,
    revalidate = 3600,
  } = config;

  const reviews: Array<Review> = [];
  let nextUrl: string | undefined = buildUrl(
    pageId,
    accessToken,
    fields,
    limit,
  );

  while (nextUrl) {
    const res = await fetch(nextUrl, {
      next: { revalidate },
    } as NextRequestInit);

    if (!res.ok) {
      throw new Error(
        `Facebook Graph API error: ${res.status} ${res.statusText}`,
      );
    }

    const data: FacebookReviewsResponse = await res.json();

    for (const raw of data.data) {
      const review = normalizeFacebookReview(raw);
      if (review !== null) reviews.push(review);
    }

    nextUrl = data.paging?.next;
    if (reviews.length >= limit) break;
  }

  return reviews;
}

function buildUrl(
  pageId: string,
  accessToken: string,
  fields: Array<string>,
  limit: number,
): string {
  const url = new URL(`${BASE_URL}/${pageId}/ratings`);
  url.searchParams.set('access_token', accessToken);
  url.searchParams.set('fields', fields.join(','));
  url.searchParams.set('limit', String(Math.min(limit, 100)));
  return url.toString();
}
