export type {
  Review,
  ReviewSource,
  ReviewAuthor,
  ReviewsMetrics,
} from './types';
export { normalizeGoogleReview, normalizeFacebookReview } from './adapters';
export type {
  GoogleReviewRaw,
  GoogleReviewsResponse,
  GoogleStarRating,
  FacebookReviewRaw,
  FacebookReviewsResponse,
  FacebookRecommendationType,
} from './adapters';
export { fetchGoogleReviews, fetchFacebookPageReviews } from './fetchers';
export type { GoogleFetchConfig, FacebookFetchConfig } from './fetchers';
export { computeReviewMetrics, getInitials } from './utils';
