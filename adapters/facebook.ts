import type { Review } from '../types';
import { getInitials } from '../utils/getInitials';

export type FacebookRecommendationType = 'positive' | 'negative';

export type FacebookReviewRaw = {
  id?: string;
  reviewer: {
    id: string;
    name: string;
    picture?: { data: { url: string } };
  };
  rating?: number;
  review_text?: string;
  created_time: string;
  recommendation_type?: FacebookRecommendationType;
  has_rating: boolean;
  has_review: boolean;
};

export type FacebookReviewsResponse = {
  data: Array<FacebookReviewRaw>;
  paging?: {
    cursors?: { before: string; after: string };
    next?: string;
  };
};

export function normalizeFacebookReview(raw: FacebookReviewRaw): Review | null {
  if (raw.recommendation_type === 'negative') return null;
  if (!raw.has_review || !raw.review_text?.trim()) return null;

  const photo = raw.reviewer.picture?.data?.url;

  const base = {
    id: raw.id ?? raw.reviewer.id,
    source: 'facebook' as const,
    text: raw.review_text.trim(),
    author: {
      name: raw.reviewer.name,
      initials: getInitials(raw.reviewer.name),
      ...(photo ? { photo } : {}),
    },
    date: new Date(raw.created_time),
  };

  if (raw.has_rating && raw.rating !== undefined) {
    return { ...base, rating: raw.rating };
  }

  return base;
}
