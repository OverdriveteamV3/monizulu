import Link from "next/link";
import { ArrowUpRight, Star } from "lucide-react";
import { demoBusiness } from "@/config/business";
import { getGoogleReviews, type GoogleReview } from "@/services/reviews/google-reviews";
import { getServerI18n } from "@/i18n/server";

export async function HomeGoogleTestimonials() {
  const { t } = await getServerI18n();
  const live = await getGoogleReviews();
  const reviewsUrl =
    live?.googleMapsUrl ?? demoBusiness.googleMaps?.reviewsUrl ?? demoBusiness.contact.mapsUrl;
  const displayRating = live?.rating ?? demoBusiness.googleMaps?.rating;
  const displayCount = live?.userRatingCount ?? demoBusiness.googleMaps?.reviewCount;
  const reviews: GoogleReview[] = live?.reviews?.length ? live.reviews.slice(0, 3) : [];

  if (!reviews.length) {
    return null;
  }

  return (
    <section className="home-testimonials" aria-labelledby="home-testimonials-heading">
      <div className="container-site">
        <header className="home-testimonials__header">
          <div>
            <p className="home-testimonials__eyebrow">{t("home.reviewsEyebrow")}</p>
            <h2 id="home-testimonials-heading" className="home-testimonials__title">
              {t("home.reviewsTitle")}
            </h2>
          </div>
          <div className="home-testimonials__meta">
            {displayRating != null && (
              <div className="home-testimonials__score" aria-label={t("home.reviewsRatingLabel", { rating: displayRating })}>
                <span className="home-testimonials__score-value">{displayRating.toFixed(1)}</span>
                <div className="home-testimonials__score-stars" aria-hidden>
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star key={i} size={14} fill={i < Math.round(displayRating) ? "currentColor" : "none"} />
                  ))}
                </div>
                {displayCount != null && (
                  <span className="home-testimonials__score-count">
                    {displayCount} {t("home.reviewsCountLabel")}
                  </span>
                )}
              </div>
            )}
            <Link href={reviewsUrl} target="_blank" rel="noopener noreferrer" className="home-testimonials__google-link">
              <GoogleMark aria-hidden />
              <span>{t("home.reviewsViewGoogle")}</span>
              <ArrowUpRight size={16} aria-hidden />
            </Link>
          </div>
        </header>

        <div className="home-testimonials__grid">
          {reviews.map((review, index) => (
            <article key={`${review.authorName}-${index}`} className="home-testimonials__card">
              <div className="home-testimonials__stars" aria-hidden>
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star
                    key={i}
                    size={14}
                    fill={i < (review.rating ?? 5) ? "currentColor" : "none"}
                    className={i < (review.rating ?? 5) ? "" : "text-zinc-300"}
                  />
                ))}
              </div>
              <blockquote className="home-testimonials__quote">&ldquo;{review.text}&rdquo;</blockquote>
              <footer className="home-testimonials__author">
                <p className="home-testimonials__name">{review.authorName}</p>
                {"relativeTime" in review && review.relativeTime && (
                  <p className="home-testimonials__time">{review.relativeTime}</p>
                )}
              </footer>
            </article>
          ))}
        </div>

        <div className="home-testimonials__actions">
          <Link href={reviewsUrl} target="_blank" rel="noopener noreferrer" className="home-testimonials__cta">
            {t("home.reviewsLeave")}
            <ArrowUpRight size={16} aria-hidden />
          </Link>
        </div>
      </div>
    </section>
  );
}

function GoogleMark({ "aria-hidden": ariaHidden }: { "aria-hidden"?: boolean }) {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden={ariaHidden} className="shrink-0">
      <path
        fill="#4285F4"
        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
      />
      <path
        fill="#34A853"
        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
      />
      <path
        fill="#FBBC05"
        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
      />
      <path
        fill="#EA4335"
        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
      />
    </svg>
  );
}