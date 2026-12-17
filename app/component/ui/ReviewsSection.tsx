'use client';

import { useState, useEffect, useCallback } from 'react';
import Image from 'next/image';
import {
  Star,
  MessageSquarePlus,
  X,
  Send,
  CheckCircle2,
  AlertCircle,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { motion } from 'framer-motion';
import { safeJsonParse } from '@/lib/utils';

interface PublicReview {
  id: string;
  authorName: string;
  rating: number;
  comment: string;
  photoUrls?: string;
  createdAt: string;
  tripPackage?: {
    id: string;
    title: string;
    slug?: string;
  } | null;
}

interface PackageOption {
  id: string;
  title: string;
}

const REVIEWS_PER_PAGE = 3;

export default function ReviewsSection() {
  const [reviews, setReviews] = useState<PublicReview[]>([]);
  const [packages, setPackages] = useState<PackageOption[]>([]);
  const [loading, setLoading] = useState(true);
  const [fetchError, setFetchError] = useState('');

  // Pagination / Carousel / View All state
  const [currentPage, setCurrentPage] = useState(0);
  const [showAll, setShowAll] = useState(false);
  const [failedAvatars, setFailedAvatars] = useState<Record<string, boolean>>({});

  // Review Submission Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [authorName, setAuthorName] = useState('');
  const [rating, setRating] = useState(5);
  const [tripPackageId, setTripPackageId] = useState('');
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState('');
  const [submitError, setSubmitError] = useState('');

  const loadData = useCallback(async () => {
    setLoading(true);
    setFetchError('');
    try {
      const [revRes, pkgRes] = await Promise.all([
        fetch('/api/reviews', { cache: 'no-store' }),
        fetch('/api/trips', { cache: 'no-store' }).catch(() => null),
      ]);

      const revData = await revRes.json();
      if (!revRes.ok || !revData?.success) {
        throw new Error(revData?.error || 'Unable to load customer reviews.');
      }

      setReviews(Array.isArray(revData.reviews) ? revData.reviews : []);

      if (pkgRes) {
        const pkgData = await pkgRes.json().catch(() => null);
        if (pkgData?.success && Array.isArray(pkgData.packages)) {
          setPackages(pkgData.packages.map((p: { id: string; title: string }) => ({ id: p.id, title: p.title })));
        }
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Unable to load customer reviews.';
      setFetchError(msg);
      setReviews([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  // Real-data aggregate calculations (never fabricated)
  const totalReviews = reviews.length;
  const averageRating =
    totalReviews > 0
      ? reviews.reduce((acc, rev) => acc + Math.max(1, Math.min(5, Number(rev.rating) || 0)), 0) /
        totalReviews
      : 0;

  const totalPages = Math.max(1, Math.ceil(totalReviews / REVIEWS_PER_PAGE));
  const safePage = Math.min(currentPage, totalPages - 1);
  const displayedReviews = showAll
    ? reviews
    : reviews.slice(safePage * REVIEWS_PER_PAGE, (safePage + 1) * REVIEWS_PER_PAGE);

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!authorName.trim() || !comment.trim()) {
      setSubmitError('Please provide your name and review comment.');
      return;
    }

    setSubmitting(true);
    setSubmitError('');
    setSubmitSuccess('');

    try {
      const res = await fetch('/api/reviews', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          authorName: authorName.trim(),
          rating,
          comment: comment.trim(),
          tripPackageId: tripPackageId || undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Failed to submit review.');
      }

      setSubmitSuccess(
        'Thank you! Your review has been submitted and will appear once approved by our Admin.'
      );
      setAuthorName('');
      setRating(5);
      setTripPackageId('');
      setComment('');
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'An error occurred while submitting your review.';
      setSubmitError(msg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section
      id="customer-reviews"
      className="py-20 lg:py-24 bg-[#FCFAF6] dark:bg-[#17191C] border-b border-secondary-200/70 dark:border-[#32363E]"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-12">
          <div className="max-w-2xl">
            <span className="text-xs font-bold uppercase tracking-[0.2em] text-primary-600 dark:text-primary-400">
              Verified Traveler Stories
            </span>
            <h2 className="font-heading text-3xl sm:text-4xl lg:text-5xl font-extrabold text-secondary-950 dark:text-white tracking-tight mt-2">
              Customer{' '}
              <span className="font-editorial italic font-normal text-primary-500">
                Reviews
              </span>
            </h2>
            <p className="text-sm sm:text-base text-secondary-500 dark:text-secondary-400 mt-3 leading-relaxed">
              Honest feedback and trip impressions shared by guests who explored Mount Bromo with our local guides and 4WD jeep crew.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 self-start lg:self-auto">
            {totalReviews > 0 && (
              <div className="inline-flex items-center gap-3 px-4 py-2.5 rounded-2xl bg-white dark:bg-[#22252A] border border-secondary-200 dark:border-[#32363E] shadow-2xs">
                <div className="flex items-center gap-1">
                  {[1, 2, 3, 4, 5].map((s) => (
                    <Star
                      key={s}
                      className={`w-4 h-4 ${
                        s <= Math.round(averageRating)
                          ? 'fill-amber-400 text-amber-400'
                          : 'text-secondary-300 dark:text-secondary-700'
                      }`}
                    />
                  ))}
                </div>
                <div className="text-xs leading-tight">
                  <span className="font-black text-secondary-950 dark:text-white">
                    {averageRating.toFixed(1)}
                  </span>
                  <span className="text-secondary-500 dark:text-secondary-400"> / 5.0</span>
                  <span className="mx-1.5 text-secondary-300 dark:text-secondary-600">•</span>
                  <span className="font-semibold text-secondary-600 dark:text-secondary-300">
                    {totalReviews} {totalReviews === 1 ? 'Review' : 'Reviews'}
                  </span>
                </div>
              </div>
            )}

            <button
              type="button"
              onClick={() => {
                setSubmitError('');
                setSubmitSuccess('');
                setIsModalOpen(true);
              }}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-primary-500 hover:bg-primary-600 text-white text-sm font-bold transition shadow-sm cursor-pointer"
            >
              <MessageSquarePlus className="w-4 h-4" />
              <span>Write a Review</span>
            </button>
          </div>
        </div>

        {/* Content States */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[1, 2, 3].map((n) => (
              <div
                key={n}
                className="h-56 rounded-3xl bg-white dark:bg-[#22252A] border border-secondary-200 dark:border-[#32363E] animate-pulse"
              />
            ))}
          </div>
        ) : fetchError ? (
          <div className="rounded-3xl bg-white dark:bg-[#22252A] border border-secondary-200 dark:border-[#32363E] p-8 text-center max-w-2xl mx-auto space-y-3">
            <AlertCircle className="w-8 h-8 text-red-500 mx-auto" />
            <h3 className="font-heading text-lg font-extrabold text-secondary-950 dark:text-white">
              Unable to Load Reviews
            </h3>
            <p className="text-sm text-secondary-500 dark:text-secondary-400">
              {fetchError}
            </p>
            <button
              type="button"
              onClick={loadData}
              className="inline-flex items-center gap-2 px-5 py-2 rounded-full bg-secondary-950 dark:bg-white text-white dark:text-secondary-950 text-xs font-bold transition cursor-pointer"
            >
              Retry
            </button>
          </div>
        ) : totalReviews === 0 ? (
          <div className="rounded-3xl bg-white dark:bg-[#22252A] border border-secondary-200 dark:border-[#32363E] p-10 text-center max-w-2xl mx-auto">
            <div className="flex justify-center gap-1 text-primary-500 mb-3">
              {[1, 2, 3, 4, 5].map((s) => (
                <Star key={s} className="w-5 h-5 fill-primary-400 text-primary-400" />
              ))}
            </div>
            <h3 className="font-heading text-lg font-extrabold text-secondary-950 dark:text-white">
              No Published Reviews Yet
            </h3>
            <p className="text-sm text-secondary-500 dark:text-secondary-400 mt-1.5 mb-5">
              Already traveled to Mount Bromo with our team? Be the first guest to share your experience.
            </p>
            <button
              type="button"
              onClick={() => {
                setSubmitError('');
                setSubmitSuccess('');
                setIsModalOpen(true);
              }}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-primary-500 hover:bg-primary-600 text-white text-xs font-bold transition cursor-pointer"
            >
              <MessageSquarePlus className="w-4 h-4" />
              <span>Share Your Review</span>
            </button>
          </div>
        ) : (
          <div className="space-y-8">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {displayedReviews.map((rev, idx) => {
                const photos = safeJsonParse<string[]>(rev.photoUrls, []);
                const avatar = photos[0];
                const showAvatar = Boolean(avatar) && !failedAvatars[rev.id];

                return (
                  <motion.article
                    key={rev.id}
                    initial={{ opacity: 0, y: 16 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.4, delay: Math.min(idx, 5) * 0.05 }}
                    className="rounded-3xl bg-white dark:bg-[#22252A] border border-secondary-200 dark:border-[#32363E] p-6 flex flex-col justify-between shadow-2xs hover:border-primary-500/40 transition-colors"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-3.5">
                        <div className="flex items-center gap-0.5" aria-label={`Rated ${rev.rating} out of 5`}>
                          {[1, 2, 3, 4, 5].map((s) => (
                            <Star
                              key={s}
                              className={`w-4 h-4 ${
                                s <= rev.rating
                                  ? 'fill-amber-400 text-amber-400'
                                  : 'text-secondary-300 dark:text-secondary-700'
                              }`}
                            />
                          ))}
                        </div>
                        {rev.tripPackage?.title && (
                          <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-primary-500/10 text-primary-600 dark:text-primary-400 truncate max-w-[170px]">
                            {rev.tripPackage.title}
                          </span>
                        )}
                      </div>

                      <p className="text-sm text-secondary-700 dark:text-secondary-300 leading-relaxed italic">
                        &ldquo;{rev.comment}&rdquo;
                      </p>
                    </div>

                    <div className="pt-4 mt-5 border-t border-secondary-100 dark:border-[#32363E] flex items-center justify-between gap-3">
                      <div className="flex items-center gap-3 min-w-0">
                        {showAvatar && avatar ? (
                          <Image
                            src={avatar}
                            alt={rev.authorName}
                            width={40}
                            height={40}
                            unoptimized
                            onError={() =>
                              setFailedAvatars((prev) => ({ ...prev, [rev.id]: true }))
                            }
                            className="w-10 h-10 rounded-full object-cover border border-secondary-200 dark:border-[#32363E] shrink-0"
                          />
                        ) : (
                          <div className="w-10 h-10 rounded-full bg-primary-500/15 text-primary-600 dark:text-primary-400 flex items-center justify-center font-extrabold text-xs shrink-0">
                            {rev.authorName.charAt(0).toUpperCase()}
                          </div>
                        )}
                        <div className="min-w-0">
                          <p className="text-xs font-extrabold text-secondary-950 dark:text-white truncate">
                            {rev.authorName}
                          </p>
                          <p className="text-[10px] text-secondary-500 dark:text-secondary-400">
                            Approved Traveler Review
                          </p>
                        </div>
                      </div>
                      <span className="text-[10px] text-secondary-400 shrink-0">
                        {new Date(rev.createdAt).toLocaleDateString('en-US', {
                          day: 'numeric',
                          month: 'short',
                          year: 'numeric',
                        })}
                      </span>
                    </div>
                  </motion.article>
                );
              })}
            </div>

            {/* Carousel Controls & Show All Toggle when reviews exceed one row */}
            {totalReviews > REVIEWS_PER_PAGE && (
              <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
                {!showAll ? (
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setCurrentPage((p) => (p - 1 + totalPages) % totalPages)}
                      aria-label="Previous reviews"
                      className="w-9 h-9 rounded-full border border-secondary-200 dark:border-[#32363E] bg-white dark:bg-[#22252A] text-secondary-700 dark:text-secondary-200 hover:border-primary-500 hover:text-primary-500 inline-flex items-center justify-center transition cursor-pointer"
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </button>
                    <span className="text-xs font-bold text-secondary-600 dark:text-secondary-400 px-2">
                      Page {safePage + 1} of {totalPages}
                    </span>
                    <button
                      type="button"
                      onClick={() => setCurrentPage((p) => (p + 1) % totalPages)}
                      aria-label="Next reviews"
                      className="w-9 h-9 rounded-full border border-secondary-200 dark:border-[#32363E] bg-white dark:bg-[#22252A] text-secondary-700 dark:text-secondary-200 hover:border-primary-500 hover:text-primary-500 inline-flex items-center justify-center transition cursor-pointer"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                ) : (
                  <span className="text-xs font-semibold text-secondary-500 dark:text-secondary-400">
                    Showing all {totalReviews} published reviews
                  </span>
                )}

                <button
                  type="button"
                  onClick={() => {
                    setShowAll((prev) => !prev);
                    setCurrentPage(0);
                  }}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full border border-secondary-200 dark:border-[#32363E] bg-white dark:bg-[#22252A] text-xs font-bold text-secondary-950 dark:text-white hover:border-primary-500 hover:text-primary-600 dark:hover:text-primary-400 transition cursor-pointer"
                >
                  {showAll ? 'Show Carousel View' : `View All ${totalReviews} Reviews`}
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Customer Review Submission Modal */}
      {isModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-[#17191C]/80 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setIsModalOpen(false)}
        >
          <div
            className="bg-white dark:bg-[#22252A] border border-secondary-200 dark:border-[#32363E] rounded-3xl p-6 sm:p-8 max-w-lg w-full shadow-2xl text-secondary-950 dark:text-white"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-4 border-b border-secondary-100 dark:border-[#32363E] mb-5">
              <div>
                <h3 className="font-heading text-xl font-extrabold">Share Your Bromo Experience</h3>
                <p className="text-xs text-secondary-500 dark:text-secondary-400 mt-0.5">
                  Submitted reviews appear publicly once approved by our Admin team.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                aria-label="Close review modal"
                className="p-2 rounded-full hover:bg-secondary-100 dark:hover:bg-[#17191C] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {submitError && (
              <div className="mb-4 p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-red-600 dark:text-red-400 text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{submitError}</span>
              </div>
            )}

            {submitSuccess ? (
              <div className="py-6 text-center space-y-4">
                <div className="w-14 h-14 rounded-full bg-emerald-500/15 text-emerald-500 flex items-center justify-center mx-auto">
                  <CheckCircle2 className="w-7 h-7" />
                </div>
                <p className="text-sm font-semibold text-secondary-700 dark:text-secondary-200 leading-relaxed">
                  {submitSuccess}
                </p>
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-6 py-2.5 rounded-full bg-primary-500 hover:bg-primary-600 text-white text-xs font-bold transition cursor-pointer"
                >
                  Close
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmitReview} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider mb-1.5">
                    Your Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={authorName}
                    onChange={(e) => setAuthorName(e.target.value)}
                    placeholder="e.g. Alex Morgan"
                    className="w-full px-4 py-2.5 rounded-xl bg-secondary-50 dark:bg-[#17191C] border border-secondary-200 dark:border-[#32363E] text-sm focus:outline-none focus:border-primary-500"
                  />
                </div>

                {packages.length > 0 && (
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider mb-1.5">
                      Tour Package (Optional)
                    </label>
                    <select
                      value={tripPackageId}
                      onChange={(e) => setTripPackageId(e.target.value)}
                      className="w-full px-4 py-2.5 rounded-xl bg-secondary-50 dark:bg-[#17191C] border border-secondary-200 dark:border-[#32363E] text-sm focus:outline-none focus:border-primary-500"
                    >
                      <option value="">General Mount Bromo Trip</option>
                      {packages.map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.title}
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider mb-1.5">
                    Rating
                  </label>
                  <div className="flex items-center gap-1.5">
                    {[1, 2, 3, 4, 5].map((s) => (
                      <button
                        key={s}
                        type="button"
                        onClick={() => setRating(s)}
                        className="p-1 cursor-pointer transition-transform hover:scale-110"
                      >
                        <Star
                          className={`w-6 h-6 ${
                            s <= rating
                              ? 'fill-amber-400 text-amber-400'
                              : 'text-secondary-300 dark:text-secondary-600'
                          }`}
                        />
                      </button>
                    ))}
                    <span className="text-xs font-bold ml-2 text-secondary-500 dark:text-secondary-400">
                      {rating} / 5
                    </span>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider mb-1.5">
                    Your Review *
                  </label>
                  <textarea
                    required
                    rows={4}
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    placeholder="Tell other travelers about the sunrise views, 4WD jeep driver, and coordination..."
                    className="w-full px-4 py-2.5 rounded-xl bg-secondary-50 dark:bg-[#17191C] border border-secondary-200 dark:border-[#32363E] text-sm focus:outline-none focus:border-primary-500"
                  />
                </div>

                <div className="flex justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setIsModalOpen(false)}
                    className="px-5 py-2.5 rounded-xl border border-secondary-200 dark:border-[#32363E] text-xs font-bold cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="px-6 py-2.5 rounded-xl bg-primary-500 hover:bg-primary-600 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>{submitting ? 'Submitting...' : 'Submit Review'}</span>
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
