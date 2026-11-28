'use client';

import { useState, useEffect, useMemo } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { BookOpen, Calendar, Search, ArrowUpRight } from 'lucide-react';
import { defaultArticles, Article, articleCategories } from '@/app/lib/articlesStorage';

export default function BlogPage() {
  const [articles, setArticles] = useState<Article[]>(defaultArticles);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    fetch('/api/articles')
      .then((res) => res.json())
      .then((data) => {
        if (data.success && Array.isArray(data.articles) && data.articles.length > 0) {
          setArticles(data.articles);
        }
      })
      .catch(() => {});
  }, []);

  const filteredArticles = useMemo(() => {
    return articles.filter((art) => {
      if (selectedCategory !== 'All' && art.category.toLowerCase() !== selectedCategory.toLowerCase()) {
        return false;
      }
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        return (
          art.title.toLowerCase().includes(q) ||
          art.excerpt.toLowerCase().includes(q) ||
          art.category.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [articles, selectedCategory, searchQuery]);

  const featuredArticle = filteredArticles[0];
  const gridArticles = filteredArticles.slice(1);

  return (
    <div className="min-h-screen bg-[#FCFAF6] dark:bg-[#17191C] articles-page">
      {/* Magazine Hero */}
      <section className="relative pt-32 pb-20 bg-[#17191C] text-white overflow-hidden">
        <div className="absolute inset-0">
          <Image
            src="/images/bromo/tengger-village.jpg"
            alt="Mount Bromo travel journal and guides"
            fill
            priority
            sizes="100vw"
            className="object-cover opacity-45"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-[#17191C]/80 via-[#17191C]/65 to-[#17191C]" />
        </div>

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <span className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-primary-500/20 border border-primary-500/35 text-primary-300 text-xs font-bold uppercase tracking-[0.18em] mb-4">
            <BookOpen className="w-3.5 h-3.5" />
            Editorial Travel Magazine
          </span>
          <h1 className="font-heading text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight max-w-3xl">
            The Mount Bromo{' '}
            <span className="font-editorial italic font-normal text-primary-400">
              Journal
            </span>
          </h1>
          <p className="text-base sm:text-lg text-white/80 max-w-2xl mt-4 leading-relaxed">
            In-depth sunrise guides, packing checklists, Tenggerese cultural stories, and photography dispatches from East Java.
          </p>
        </div>
      </section>

      {/* Search & Categories */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex flex-wrap gap-2">
            {articleCategories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`px-4 py-2 rounded-full text-xs font-bold transition cursor-pointer ${
                  selectedCategory === cat
                    ? 'bg-primary-500 text-white'
                    : 'bg-white dark:bg-[#22252A] border border-secondary-200 dark:border-[#32363E] text-secondary-700 dark:text-secondary-300 hover:border-primary-500'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="relative w-full md:w-72">
            <Search className="w-4 h-4 text-secondary-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search articles..."
              className="w-full h-10 pl-10 pr-4 rounded-full bg-white dark:bg-[#22252A] border border-secondary-200 dark:border-[#32363E] text-sm text-secondary-950 dark:text-white focus:outline-none focus:border-primary-500"
            />
          </div>
        </div>
      </section>

      {/* Featured + Editorial Grid */}
      <section className="py-12 pb-24 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {!featuredArticle ? (
          <div className="rounded-3xl bg-white dark:bg-[#22252A] border border-secondary-200 dark:border-[#32363E] p-12 text-center">
            <p className="text-secondary-600 dark:text-secondary-400">No articles match your search.</p>
          </div>
        ) : (
          <div className="space-y-12">
            {/* Featured Article */}
            <article className="group grid grid-cols-1 lg:grid-cols-12 rounded-3xl overflow-hidden bg-white dark:bg-[#22252A] border border-secondary-200 dark:border-[#32363E] shadow-sm">
              <Link
                href={`/blog/${featuredArticle.slug || featuredArticle.id}`}
                className="lg:col-span-7 relative min-h-[280px] lg:min-h-[400px] overflow-hidden"
              >
                <Image
                  src={featuredArticle.image || '/images/bromo/bromo-penanjakan.jpg'}
                  alt={featuredArticle.title}
                  fill
                  sizes="(max-width: 1024px) 100vw, 60vw"
                  className="object-cover transition-transform duration-700 group-hover:scale-105"
                />
              </Link>
              <div className="lg:col-span-5 p-7 sm:p-10 flex flex-col justify-between">
                <div>
                  <div className="flex items-center gap-3 text-xs mb-4">
                    <span className="px-3 py-1 rounded-full bg-primary-500 text-white font-bold uppercase tracking-wider">
                      {featuredArticle.category}
                    </span>
                    <span className="text-secondary-500 dark:text-secondary-400">
                      {featuredArticle.date}
                    </span>
                  </div>
                  <h2 className="font-heading text-2xl sm:text-3xl font-extrabold text-secondary-950 dark:text-white leading-snug mb-4 group-hover:text-primary-600 dark:group-hover:text-primary-400 transition-colors">
                    <Link href={`/blog/${featuredArticle.slug || featuredArticle.id}`}>
                      {featuredArticle.title}
                    </Link>
                  </h2>
                  <p className="text-sm sm:text-base text-secondary-600 dark:text-secondary-400 leading-relaxed">
                    {featuredArticle.excerpt}
                  </p>
                </div>

                <div className="pt-6 mt-6 border-t border-secondary-100 dark:border-[#32363E] flex items-center justify-between">
                  <span className="text-xs text-secondary-500 dark:text-secondary-400">
                    {featuredArticle.readTime}
                  </span>
                  <Link
                    href={`/blog/${featuredArticle.slug || featuredArticle.id}`}
                    className="inline-flex items-center gap-1.5 text-sm font-bold text-primary-600 dark:text-primary-400 hover:underline"
                  >
                    <span>Read Story</span>
                    <ArrowUpRight className="w-4 h-4" />
                  </Link>
                </div>
              </div>
            </article>

            {/* Remaining Editorial Grid */}
            {gridArticles.length > 0 && (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {gridArticles.map((article) => {
                  const slug = article.slug || article.id;
                  return (
                    <article
                      key={article.id}
                      className="group rounded-3xl overflow-hidden bg-white dark:bg-[#22252A] border border-secondary-200 dark:border-[#32363E] flex flex-col justify-between"
                    >
                      <div>
                        <Link href={`/blog/${slug}`} className="block relative aspect-[16/10] overflow-hidden">
                          <Image
                            src={article.image || '/images/bromo/bromo-penanjakan.jpg'}
                            alt={article.title}
                            fill
                            className="object-cover transition-transform duration-700 group-hover:scale-105"
                          />
                          <span className="absolute top-4 left-4 px-3 py-1 rounded-full bg-[#17191C]/80 text-primary-400 text-[11px] font-bold uppercase">
                            {article.category}
                          </span>
                        </Link>
                        <div className="p-6">
                          <div className="flex items-center gap-2 text-xs text-secondary-500 dark:text-secondary-400 mb-2.5">
                            <Calendar className="w-3.5 h-3.5 text-primary-500" />
                            <span>{article.date}</span>
                            <span>•</span>
                            <span>{article.readTime}</span>
                          </div>
                          <h3 className="font-heading text-lg font-extrabold text-secondary-950 dark:text-white leading-snug mb-2 group-hover:text-primary-600 dark:group-hover:text-primary-400 transition-colors">
                            <Link href={`/blog/${slug}`}>{article.title}</Link>
                          </h3>
                          <p className="text-xs sm:text-sm text-secondary-500 dark:text-secondary-400 line-clamp-3 leading-relaxed">
                            {article.excerpt}
                          </p>
                        </div>
                      </div>
                      <div className="px-6 pb-6">
                        <Link
                          href={`/blog/${slug}`}
                          className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-primary-600 dark:text-primary-400 hover:underline"
                        >
                          <span>Read More</span>
                          <ArrowUpRight className="w-3.5 h-3.5" />
                        </Link>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </section>
    </div>
  );
}
