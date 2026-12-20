import { type FormEvent, useCallback, useEffect, useState } from "react";
import AvatarImage from "../../components/shop/AvatarImage";
import { Rating } from "@mui/material";
import VerifiedIcon from "@mui/icons-material/Verified";
import { toast } from "sonner";
import type { ReviewSummary } from "../../../lib/types/review";
import { resolveAssetUrl } from "../../../lib/config";
import ReviewService from "../../services/ReviewService";
import { useGlobals } from "../../components/hooks/useGlobals";
import { useShop } from "../../components/shop/ShopContext";

const empty: ReviewSummary = { reviews: [], totalReviews: 0, averageRating: 0 };

export default function ProductReviews({
  itemId,
  onSummary,
}: {
  itemId: string;
  onSummary?: (summary: ReviewSummary) => void;
}) {
  const { authMember } = useGlobals();
  const { t, lang } = useShop();
  const [summary, setSummary] = useState<ReviewSummary>(empty);
  const [rating, setRating] = useState<number | null>(5);
  const [comment, setComment] = useState("");
  const [saving, setSaving] = useState(false);

  const load = useCallback(() => {
    new ReviewService()
      .getItemReviews(itemId)
      .then((data) => {
        setSummary(data);
        onSummary?.(data);
      })
      .catch((err) => console.log(err));
  }, [itemId, onSummary]);

  useEffect(load, [load]);

  const mine = authMember
    ? summary.reviews.find((review) => review.memberId === authMember._id)
    : undefined;

  useEffect(() => {
    if (mine) {
      setRating(mine.rating);
      setComment(mine.comment);
    }
  }, [mine]);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (!comment.trim()) {
      toast.error(t("reviews.empty_comment"));
      return;
    }
    try {
      setSaving(true);
      await new ReviewService().saveReview({ itemId, rating: rating ?? 5, comment: comment.trim() });
      toast.success(t("reviews.saved"));
      load();
    } catch (err) {
      console.log(err);
      toast.error(t("reviews.failed"));
    } finally {
      setSaving(false);
    }
  };

  const dateFormat = lang === "ko" ? "ko-KR" : "en-US";

  return (
    <section id="reviews" className="ls-reviews" aria-labelledby="reviews-heading">
      <div className="ls-reviews__head">
        <div>
          <h2 id="reviews-heading" className="xl-section__title">
            {t("reviews.title")}
          </h2>
          <div className="ls-reviews__score">
            <strong>{summary.averageRating.toFixed(1)}</strong>
            <Rating value={summary.averageRating} precision={0.1} readOnly size="small" />
            <span>{t("reviews.count", { count: summary.totalReviews })}</span>
          </div>
        </div>
      </div>

      <div className="ls-reviews__body">
        <div className="ls-reviews__list">
          {summary.reviews.length === 0 ? (
            <div className="xl-empty">{t("reviews.empty")}</div>
          ) : (
            summary.reviews.map((review) => {
              const nick = review.memberData?.memberNick ?? "—";
              return (
                <article key={review._id} className="ls-review">
                  <header className="ls-review__head">
                    <span className="ls-review__avatar" aria-hidden="true">
                      <AvatarImage
                        src={
                          review.memberData?.memberImage
                            ? resolveAssetUrl(review.memberData.memberImage)
                            : undefined
                        }
                        name={nick}
                      />
                    </span>
                    <div>
                      <span className="ls-review__name">{nick}</span>
                      <span className="ls-review__date">
                        {new Date(review.updatedAt).toLocaleDateString(dateFormat)}
                      </span>
                    </div>
                    {review.verifiedPurchase && (
                      <span className="ls-badge ls-badge--ok">
                        <VerifiedIcon fontSize="inherit" /> {t("reviews.verified")}
                      </span>
                    )}
                  </header>
                  <Rating value={review.rating} readOnly size="small" />
                  <p className="ls-review__text">{review.comment}</p>
                </article>
              );
            })
          )}
        </div>

        <aside className="ls-card ls-reviews__form">
          <h3 className="ls-card__title">{mine ? t("reviews.update") : t("reviews.write")}</h3>
          {authMember ? (
            <form onSubmit={submit} className="ls-stack">
              <div className="ls-field">
                <span>{t("reviews.yourRating")}</span>
                <Rating value={rating} onChange={(_, value) => setRating(value)} />
              </div>
              <label className="ls-field">
                <span className="ls-visually-hidden">{t("reviews.write")}</span>
                <textarea
                  rows={4}
                  maxLength={1000}
                  value={comment}
                  placeholder={t("reviews.placeholder")}
                  onChange={(e) => setComment(e.target.value)}
                />
              </label>
              <button type="submit" className="xl-btn xl-btn--red" disabled={saving}>
                {mine ? t("reviews.update") : t("reviews.submit")}
              </button>
              <p className="ls-muted-note">{t("reviews.verifiedNote")}</p>
            </form>
          ) : (
            <p className="ls-muted-note">{t("reviews.loginToWrite")}</p>
          )}
        </aside>
      </div>
    </section>
  );
}
