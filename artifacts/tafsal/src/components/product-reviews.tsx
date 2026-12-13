import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useQueryClient } from '@tanstack/react-query';
import { Star } from 'lucide-react';
import { toast } from 'sonner';
import {
  getListProductReviewsQueryKey, getListProductReviewOptionsQueryKey,
  useListProductReviews, useListProductReviewOptions, useCreateProductReview,
} from '@workspace/api-client-react';
import { useStore } from '@/lib/store';
import { useL } from '@/lib/i18n';
import { btn, ErrorState } from '@/components/bits';
import { errMsg } from '@/lib/catalog';
import { cn } from '@/lib/utils';

export function ProductReviews({ productId }: { productId: number }) {
  const { t, isAr, date } = useL();
  const { user } = useStore();
  const qc = useQueryClient();
  const reviews = useListProductReviews(productId, {
    query: { queryKey: getListProductReviewsQueryKey(productId), refetchOnMount: 'always' },
  });
  const options = useListProductReviewOptions(productId, {
    query: { queryKey: getListProductReviewOptionsQueryKey(productId), enabled: !!user, refetchOnMount: 'always' },
  });
  const send = useCreateProductReview();
  const [rating, setRating] = useState(0);
  const [orderId, setOrderId] = useState('');
  const [body, setBody] = useState('');
  const [formError, setFormError] = useState('');
  const choices = (options.data ?? []).filter((option) => !option.reviewed);
  const average = reviews.data?.length
    ? (reviews.data.reduce((total, review) => total + review.rating, 0) / reviews.data.length).toFixed(1)
    : null;

  const submit = () => {
    if (!orderId || !rating) {
      setFormError(t('reviews.needDelivered'));
      return;
    }
    setFormError('');
    send.mutate({ id: productId, data: { orderId: Number(orderId), rating, body: body.trim() } }, {
      onSuccess: () => {
        setBody('');
        setRating(0);
        setOrderId('');
        qc.invalidateQueries({ queryKey: getListProductReviewsQueryKey(productId) });
        qc.invalidateQueries({ queryKey: getListProductReviewOptionsQueryKey(productId) });
        toast.success(t('reviews.saved'));
      },
      onError: (error) => toast.error(errMsg(error, isAr)),
    });
  };

  return (
    <section className="mt-16 border-t border-[#ECE4E6] pt-10" aria-labelledby="product-reviews-title">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 id="product-reviews-title" className="font-display text-3xl text-ink md:text-4xl">{t('reviews.title')}</h2>
          <p className="mt-2 text-sm text-[#6B6267]">{t('reviews.count', { count: reviews.data?.length ?? 0 })}</p>
        </div>
        {average && <div className="flex items-center gap-1.5 rounded-full bg-blush px-4 py-2 text-sm font-semibold text-plum" aria-label={t('reviews.stars', { count: average })}>
          <Star className="h-4 w-4 fill-current" />{average} <span className="text-[#6B6267]">/ 5</span>
        </div>}
      </div>

      {reviews.isLoading && <div className="mt-6 h-20 animate-pulse rounded-2xl bg-blush/50" />}
      {reviews.isError && <div className="mt-6"><ErrorState onRetry={() => reviews.refetch()} /></div>}
      {!reviews.isLoading && !reviews.isError && !reviews.data?.length && <p className="mt-5 rounded-2xl bg-blush/45 p-5 text-sm text-[#6B6267]">{t('reviews.noReviews')}</p>}
      {!!reviews.data?.length && <ul className="mt-6 grid gap-3 sm:grid-cols-2">
        {reviews.data.map((review) => (
          <li key={review.id} className="rounded-2xl border border-[#ECE4E6] bg-white p-5">
            <div className="flex items-center justify-between gap-3">
              <span className="flex gap-0.5" aria-label={t('reviews.stars', { count: review.rating })}>
                {Array.from({ length: 5 }, (_, index) => <Star key={index} className={cn('h-4 w-4', index < review.rating ? 'fill-[#B68A4A] text-[#B68A4A]' : 'text-[#ECE4E6]')} />)}
              </span>
              <span className="text-[11px] font-semibold text-success">{t('reviews.verified')}</span>
            </div>
            {review.body && <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-ink">{review.body}</p>}
            <p className="mt-3 text-xs text-[#6B6267]">{date(review.createdAt)}</p>
          </li>
        ))}
      </ul>}

      <div className="mt-8 rounded-3xl border border-plum/15 bg-blush/40 p-5 sm:p-7">
        <h3 className="font-display text-2xl text-ink">{t('reviews.leave')}</h3>
        {!user ? (
          <p className="mt-3 text-sm text-[#6B6267]">{t('reviews.login')} · <Link to="/account" className="font-semibold text-plum underline">{t('account.signIn')}</Link></p>
        ) : options.isLoading ? (
          <div className="mt-5 h-12 animate-pulse rounded-xl bg-white" />
        ) : options.isError ? (
          <div className="mt-4"><ErrorState onRetry={() => options.refetch()} /></div>
        ) : choices.length ? (
          <div className="mt-5 grid gap-4 md:grid-cols-2">
            <label className="block text-sm font-semibold" htmlFor={`review-order-${productId}`}>
              {t('reviews.order')}
              <select id={`review-order-${productId}`} value={orderId} onChange={(e) => setOrderId(e.target.value)} className="mt-2 h-12 w-full rounded-xl border border-[#ECE4E6] bg-white px-4 font-normal outline-none focus:border-plum focus:ring-2 focus:ring-plum/15">
                <option value="">{t('checkout.choose')}</option>
                {choices.map((choice) => <option value={choice.orderId} key={choice.orderId}>{choice.orderNumber}</option>)}
              </select>
            </label>
            <fieldset>
              <legend className="text-sm font-semibold">{t('reviews.rating')}</legend>
              <div className="mt-2 flex gap-1" role="radiogroup" aria-label={t('reviews.rating')}>
                {[1, 2, 3, 4, 5].map((value) => (
                  <button type="button" key={value} role="radio" aria-checked={rating === value} aria-label={t('reviews.stars', { count: value })}
                    onClick={() => { setRating(value); setFormError(''); }} className="flex h-11 w-11 items-center justify-center rounded-full transition-transform hover:scale-110 focus-visible:outline focus-visible:outline-2 focus-visible:outline-plum">
                    <Star className={cn('h-6 w-6', value <= rating ? 'fill-[#B68A4A] text-[#B68A4A]' : 'text-[#C9B6B8]')} />
                  </button>
                ))}
              </div>
            </fieldset>
            <label className="block text-sm font-semibold md:col-span-2" htmlFor={`review-comment-${productId}`}>
              {t('reviews.comment')}
              <textarea id={`review-comment-${productId}`} value={body} onChange={(e) => setBody(e.target.value.slice(0, 1200))} maxLength={1200} rows={3} placeholder={t('reviews.commentPh')} className="mt-2 w-full rounded-xl border border-[#ECE4E6] bg-white px-4 py-3 font-normal outline-none focus:border-plum focus:ring-2 focus:ring-plum/15" />
            </label>
            {formError && <p className="text-sm text-[#B3261E] md:col-span-2" role="alert">{formError}</p>}
            <div className="md:col-span-2"><button type="button" disabled={send.isPending} onClick={submit} className={btn.primary}>{send.isPending ? t('reviews.sending') : t('reviews.submit')}</button></div>
          </div>
        ) : options.data?.length ? (
          <p className="mt-3 text-sm text-[#6B6267]">{t('reviews.already')}</p>
        ) : (
          <p className="mt-3 text-sm text-[#6B6267]">{t('reviews.needDelivered')}</p>
        )}
      </div>
    </section>
  );
}
