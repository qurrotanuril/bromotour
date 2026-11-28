'use client';

import { use, useState, useEffect } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowLeft, Calendar, Clock, Share2, User, ArrowUpRight } from 'lucide-react';
import { defaultArticles, Article } from '@/app/lib/articlesStorage';
import MarkdownRenderer from '@/app/component/ui/MarkdownRenderer';

export default function BlogDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = use(params);
  const [article, setArticle] = useState<Article | null>(() => {
    return defaultArticles.find((a) => a.id === slug || a.slug === slug) || null;
  });
  const [related, setRelated] = useState<Article[]>(defaultArticles.filter((a) => a.id !== slug).slice(0, 3));
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    fetch(`/api/articles/${slug}`)
      .then((res) => res.json())
      .then((data) => {
        if (data.success && data.article) {
          setArticle(data.article);
        }
      })
      .catch(() => {});

    fetch('/api/articles')
      .then((res) => res.json())
      .then((data) => {
        if (data.success && Array.isArray(data.articles)) {
          setRelated(
            data.articles.filter((a: Article) => a.id !== slug && a.slug !== slug).slice(0, 3)
          );
        }
      })
      .catch(() => {});
  }, [slug]);

  const handleShare = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  if (!article) {
    return (
      <div className="min-h-screen bg-[#FCFAF6] dark:bg-[#17191C] flex flex-col items-center justify-center p-6 text-center pt-28">
        <h1 className="font-heading text-3xl font-extrabold text-secondary-950 dark:text-white mb-3">
          Article Not Found
        </h1>
        <Link
          href="/blog"
          className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-primary-500 text-white text-sm font-bold"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Journal
        </Link>
      </div>
    );
  }

  return (
    <article className="min-h-screen bg-[#FCFAF6] dark:bg-[#17191C] pt-24 pb-24">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between gap-4 mb-8">
          <Link
            href="/blog"
            className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-secondary-600 dark:text-secondary-400 hover:text-primary-600 transition"
          >
            <ArrowLeft className="w-4 h-4" />
            All Stories
          </Link>

          <button
            type="button"
            onClick={handleShare}
            className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full border border-secondary-200 dark:border-[#32363E] bg-white dark:bg-[#22252A] text-xs font-bold text-secondary-800 dark:text-white hover:border-primary-500 transition cursor-pointer"
          >
            <Share2 className="w-3.5 h-3.5 text-primary-500" />
            <span>{copied ? 'Link Copied' : 'Share'}</span>
          </button>
        </div>

        <header className="mb-8">
          <span className="inline-block px-3.5 py-1 rounded-full bg-primary-500 text-white text-xs font-bold uppercase tracking-wider mb-4">
            {article.category}
          </span>
          <h1 className="font-heading text-3xl sm:text-4xl lg:text-5xl font-extrabold text-secondary-950 dark:text-white leading-tight mb-5">
            {article.title}
          </h1>

          <div className="flex flex-wrap items-center gap-4 text-xs sm:text-sm text-secondary-500 dark:text-secondary-400">
            <span className="inline-flex items-center gap-1.5">
              <User className="w-4 h-4 text-primary-500" />
              {article.author || 'Mount Bromo Editorial Team'}
            </span>
            <span>•</span>
            <span className="inline-flex items-center gap-1.5">
              <Calendar className="w-4 h-4 text-primary-500" />
              {article.date}
            </span>
            <span>•</span>
            <span className="inline-flex items-center gap-1.5">
              <Clock className="w-4 h-4 text-primary-500" />
              {article.readTime}
            </span>
          </div>
        </header>

        <div className="relative aspect-[16/9] rounded-3xl overflow-hidden bg-[#22252A] mb-10 shadow-lg">
          <Image
            src={article.image || '/images/bromo/bromo-penanjakan.jpg'}
            alt={article.title}
            fill
            priority
            className="object-cover"
          />
        </div>

        <div className="prose prose-lg max-w-none dark:prose-invert prose-headings:font-heading prose-a:text-primary-600 dark:prose-a:text-primary-400">
          <MarkdownRenderer content={article.content || article.excerpt} />
        </div>

        {/* Related Articles */}
        {related.length > 0 && (
          <div className="mt-16 pt-12 border-t border-secondary-200 dark:border-[#32363E]">
            <h2 className="font-heading text-2xl font-extrabold text-secondary-950 dark:text-white mb-6">
              Continue Reading
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {related.map((rel) => (
                <Link
                  key={rel.id}
                  href={`/blog/${rel.slug || rel.id}`}
                  className="group rounded-2xl overflow-hidden bg-white dark:bg-[#22252A] border border-secondary-200 dark:border-[#32363E] p-4 hover:border-primary-500/50 transition"
                >
                  <div className="relative aspect-[16/10] rounded-xl overflow-hidden mb-3">
                    <Image
                      src={rel.image || '/images/bromo/bromo-penanjakan.jpg'}
                      alt={rel.title}
                      fill
                      className="object-cover group-hover:scale-105 transition duration-500"
                    />
                  </div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-primary-600 dark:text-primary-400">
                    {rel.category}
                  </span>
                  <h3 className="font-heading text-sm font-bold text-secondary-950 dark:text-white mt-1 line-clamp-2 group-hover:text-primary-500 transition-colors">
                    {rel.title}
                  </h3>
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-primary-600 dark:text-primary-400 mt-2">
                    Read <ArrowUpRight className="w-3 h-3" />
                  </span>
                </Link>
              ))}
            </div>
          </div>
        )}
      </div>
    </article>
  );
}
