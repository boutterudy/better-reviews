import type { Review } from '../types';
import { getInitials } from '../utils/getInitials';

export type GoogleStarRating =
  | 'STAR_RATING_UNSPECIFIED'
  | 'ONE'
  | 'TWO'
  | 'THREE'
  | 'FOUR'
  | 'FIVE';

export type GoogleReviewRaw = {
  name: string;
  reviewId: string;
  reviewer: {
    profilePhotoUrl?: string;
    displayName: string;
    isAnonymous: boolean;
  };
  starRating: GoogleStarRating;
  comment?: string;
  createTime: string;
  updateTime: string;
  reviewReply?: {
    comment: string;
    updateTime: string;
  };
};

export type GoogleReviewsResponse = {
  reviews?: Array<GoogleReviewRaw>;
  averageRating?: number;
  totalReviewCount?: number;
  nextPageToken?: string;
};

const STAR_MAP: Record<GoogleStarRating, number | null> = {
  STAR_RATING_UNSPECIFIED: null,
  ONE: 1,
  TWO: 2,
  THREE: 3,
  FOUR: 4,
  FIVE: 5,
};

export function normalizeGoogleReview(raw: GoogleReviewRaw): Review | null {
  const rating = STAR_MAP[raw.starRating];
  if (rating === null) return null;
  if (!raw.comment?.trim()) return null;

  return {
    id: raw.reviewId,
    source: 'google',
    rating,
    text: raw.comment.trim(),
    author: {
      name: raw.reviewer.displayName,
      initials: getInitials(raw.reviewer.displayName),
      ...(raw.reviewer.profilePhotoUrl
        ? { photo: raw.reviewer.profilePhotoUrl }
        : {}),
    },
    date: new Date(raw.createTime),
  };
}
