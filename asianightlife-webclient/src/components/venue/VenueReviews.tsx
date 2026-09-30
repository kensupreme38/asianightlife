"use client";

import { useState, useEffect } from "react";
import { Star, MessageSquare, ThumbsUp, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { useTranslations } from "next-intl";
import { Badge } from "@/components/ui/badge";

interface VenueReviewsProps {
  venueName: string;
  venueSlug: string;
}

interface Review {
  id: string;
  author: string;
  rating: number;
  date: string;
  text: string;
  source: string;
}

export function VenueReviews({ venueName, venueSlug }: VenueReviewsProps) {
  const t = useTranslations();
  const [reviews, setReviews] = useState<Review[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [author, setAuthor] = useState("");
  const [rating, setRating] = useState(5);
  const [reviewText, setReviewText] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    fetch(`/api/venue-reviews?venue_slug=${encodeURIComponent(venueSlug)}`)
      .then((r) => r.json())
      .then((data) => setReviews(data.reviews || []))
      .catch(() => setReviews([]))
      .finally(() => setIsLoading(false));
  }, [venueSlug]);

  const avgRating =
    reviews.length > 0
      ? reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length
      : 0;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reviewText.trim() || !author.trim()) return;

    setIsSubmitting(true);
    try {
      const res = await fetch("/api/venue-reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          venue_slug: venueSlug,
          author,
          rating,
          review_text: reviewText,
        }),
      });
      if (res.ok) {
        setSubmitted(true);
        setShowForm(false);
        setReviewText("");
        setAuthor("");
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="card-elevated rounded-xl p-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h2 className="text-xl font-bold font-headline">{t("reviews.title")}</h2>
          {reviews.length > 0 && (
            <div className="flex items-center gap-2 mt-1">
              <div className="flex">
                {[1, 2, 3, 4, 5].map((star) => (
                  <Star
                    key={star}
                    className={`h-4 w-4 ${
                      star <= Math.round(avgRating)
                        ? "text-yellow-400 fill-yellow-400"
                        : "text-muted-foreground"
                    }`}
                  />
                ))}
              </div>
              <span className="font-semibold">{avgRating.toFixed(1)}</span>
              <span className="text-muted-foreground text-sm">
                ({reviews.length} {t("reviews.reviews")})
              </span>
            </div>
          )}
        </div>
        <Button variant="outline" onClick={() => setShowForm(!showForm)}>
          <MessageSquare className="h-4 w-4 mr-2" />
          {t("reviews.writeReview")}
        </Button>
      </div>

      {submitted && (
        <div className="mb-4 p-4 rounded-lg bg-green-500/10 text-green-600 text-sm">
          {t("reviews.thankYou")}
        </div>
      )}

      {showForm && (
        <form onSubmit={handleSubmit} className="mb-6 p-4 rounded-lg bg-secondary/30 space-y-3">
          <p className="text-sm text-muted-foreground">
            {t("reviews.formDesc", { venue: venueName })}
          </p>
          <Input
            value={author}
            onChange={(e) => setAuthor(e.target.value)}
            placeholder={t("bookingForm.namePlaceholder")}
            required
          />
          <div className="flex gap-1">
            {[1, 2, 3, 4, 5].map((star) => (
              <button
                key={star}
                type="button"
                onClick={() => setRating(star)}
                className="p-1"
              >
                <Star
                  className={`h-5 w-5 ${
                    star <= rating ? "text-yellow-400 fill-yellow-400" : "text-muted-foreground"
                  }`}
                />
              </button>
            ))}
          </div>
          <Textarea
            value={reviewText}
            onChange={(e) => setReviewText(e.target.value)}
            placeholder={t("reviews.placeholder")}
            rows={3}
            required
          />
          <div className="flex gap-2">
            <Button type="submit" size="sm" disabled={isSubmitting}>
              {isSubmitting ? <Loader2 className="h-4 w-4 animate-spin" /> : t("reviews.submit")}
            </Button>
            <Button type="button" variant="ghost" size="sm" onClick={() => setShowForm(false)}>
              {t("common.cancel")}
            </Button>
          </div>
        </form>
      )}

      {isLoading ? (
        <div className="flex justify-center py-8">
          <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
        </div>
      ) : reviews.length === 0 ? (
        <p className="text-sm text-muted-foreground py-4">{t("reviews.disclaimer")}</p>
      ) : (
        <div className="space-y-4">
          {reviews.map((review) => (
            <div key={review.id} className="border-b border-border/40 pb-4 last:border-0">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <span className="font-medium text-sm">{review.author}</span>
                  {review.source === "verified" && (
                    <Badge variant="secondary" className="text-xs">
                      <ThumbsUp className="h-3 w-3 mr-1" />
                      {t("reviews.verified")}
                    </Badge>
                  )}
                  {review.source === "telegram" && (
                    <Badge variant="outline" className="text-xs">Telegram</Badge>
                  )}
                </div>
                <div className="flex items-center gap-1">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <Star
                      key={star}
                      className={`h-3 w-3 ${
                        star <= review.rating ? "text-yellow-400 fill-yellow-400" : "text-muted-foreground"
                      }`}
                    />
                  ))}
                </div>
              </div>
              <p className="text-sm text-muted-foreground">{review.text}</p>
              <p className="text-xs text-muted-foreground/60 mt-1">{review.date}</p>
            </div>
          ))}
        </div>
      )}

      {reviews.length > 0 && (
        <p className="text-xs text-muted-foreground mt-4">{t("reviews.disclaimer")}</p>
      )}
    </div>
  );
}
