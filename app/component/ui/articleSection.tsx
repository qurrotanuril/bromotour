'use client';

import { useState, useEffect } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { Calendar, ArrowUpRight } from 'lucide-react';
import { motion } from 'framer-motion';
import { defaultArticles, Article } from '@/app/lib/articlesStorage';

export default function ArticleSection() {
  const [articles, setArticles] = useState<Article[]>(defaultArticles);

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

  const visibleArticles = articles.slice(0, 3);

  return (
    <section className="py-20 lg:py-24 bg-[#F7F1E8] dark:bg-[#22252A]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
          <div className="max-w-2xl">
            <span className="text-xs font-bold uppercase tracking-[0.2em] text-primary-600 dark:text-primary-400">
              Travel Journal
            </span>
            <h2 className="font-heading text-3xl sm:text-4xl lg:text-5xl font-extrabold text-secondary-950 dark:text-white tracking-tight mt-2">
              Stories &amp; Guides from{' '}
              <span className="font-editorial italic font-normal text-primary-600 dark:text-primary-400">
                Mount Bromo
              </span>
            </h2>
          </div>

          <Link
            href="/blog"
            className="inline-flex items-center gap-2 text-sm font-bold text-secondary-950 dark:text-white hover:text-primary-600 dark:hover:text-primary-400 transition self-start md:self-auto"
          >
            <span>Read All Articles</span>
            <ArrowUpRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {visibleArticles.map((article, idx) => {
            const slug = article.slug || article.id;
            return (
              <motion.article
                key={article.id}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.45, delay: idx * 0.06 }}
                className="group rounded-3xl overflow-hidden bg-white dark:bg-[#17191C] border border-secondary-200 dark:border-[#32363E] flex flex-col justify-between hover:border-primary-500/50 transition-all"
              >
                <div>
                  <Link href={`/blog/${slug}`} className="block relative aspect-[16/10] overflow-hidden">
                    <Image
                      src={article.image || '/images/bromo/bromo-penanjakan.jpg'}
                      alt={article.title}
                      fill
                      sizes="(max-width: 768px) 100vw, 33vw"
                      className="object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                    <span className="absolute top-4 left-4 px-3 py-1 rounded-full bg-[#17191C]/80 backdrop-blur-md text-primary-400 text-[11px] font-bold uppercase tracking-wider">
                      {article.category}
                    </span>
                  </Link>

                  <div className="p-6">
                    <div className="flex items-center gap-2 text-xs text-secondary-500 dark:text-secondary-400 mb-3">
                      <Calendar className="w-3.5 h-3.5 text-primary-500" />
                      <span>{article.date}</span>
                      <span>•</span>
                      <span>{article.readTime}</span>
                    </div>

                    <h3 className="font-heading text-lg font-extrabold text-secondary-950 dark:text-white leading-snug mb-2.5 group-hover:text-primary-600 dark:group-hover:text-primary-400 transition-colors">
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
              </motion.article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
