import type { Review, ReviewsMetrics } from '../types';

export function computeReviewMetrics(reviews: Array<Review>): ReviewsMetrics {
  const googleReviews = reviews.filter(r => r.source === 'google');
  const facebookReviews = reviews.filter(r => r.source === 'facebook');

  const googleRated = googleReviews.filter(r => r.rating !== undefined);
  const googleAvg =
    googleRated.length > 0
      ? Math.round(
          (googleRated.reduce((sum, r) => sum + r.rating!, 0) /
            googleRated.length) *
            10,
        ) / 10
      : 0;

  // Facebook recommendations without a numeric rating are positive by convention.
  // Reviews with rating >= 4 are also considered positive.
  const fbPositive = facebookReviews.filter(
    r => r.rating === undefined || r.rating >= 4,
  ).length;
  const fbRecommendPct =
    facebookReviews.length > 0
      ? Math.round((fbPositive / facebookReviews.length) * 100)
      : 0;

  const allRated = reviews.filter(r => r.rating !== undefined);
  const overallAvg =
    allRated.length > 0
      ? Math.round(
          (allRated.reduce((sum, r) => sum + r.rating!, 0) / allRated.length) *
            10,
        ) / 10
      : 0;

  return {
    totalCount: reviews.length,
    averageRating: overallAvg,
    recommendationPercent: fbRecommendPct,
    bySource: {
      ...(googleReviews.length > 0
        ? { google: { count: googleReviews.length, averageRating: googleAvg } }
        : {}),
      ...(facebookReviews.length > 0
        ? {
            facebook: {
              count: facebookReviews.length,
              recommendationPercent: fbRecommendPct,
            },
          }
        : {}),
    },
  };
}
