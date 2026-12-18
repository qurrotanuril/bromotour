"use client";

import { useState } from "react";
import {
  Sparkles,
  X,
  RefreshCw,
  Check,
  FileText,
  Search,
  HelpCircle,
  Copy,
  ArrowRight,
  AlertCircle,
  CheckCircle2,
  Compass,
  Layers,
  Users,
  Key,
} from "lucide-react";
import { GeneratedBlogResponse } from "@/app/api/ai/generate-blog/route";
import { TopicSuggestionOption } from "@/app/api/ai/blog-suggestions/route";
import { BROMO_TOPIC_EXAMPLES } from "@/lib/ai/bromo-topic-guard";
import MarkdownRenderer from "@/app/component/ui/MarkdownRenderer";

interface GeminiBlogModalProps {
  isOpen: boolean;
  onClose: () => void;
  onApplyArticle: (data: {
    title: string;
    category: string;
    excerpt: string;
    content: string;
    slug?: string;
    readTime?: string;
  }) => void;
  initialCategory?: string;
}

export default function GeminiBlogModal({
  isOpen,
  onClose,
  onApplyArticle,
}: GeminiBlogModalProps) {
  // Single user topic request input + selected AI topic card
  const [topic, setTopic] = useState("");
  const [selectedOption, setSelectedOption] = useState<TopicSuggestionOption | null>(null);

  // Compact 1-click tone & length presets (no manual typing needed)
  const [writingStyle, setWritingStyle] = useState<
    "Travel Blog" | "Informative" | "Promotional" | "Storytelling"
  >("Travel Blog");
  const [articleLength, setArticleLength] = useState<
    "500 words" | "800 words" | "1200 words" | "1500 words"
  >("800 words");

  // AI Topic Suggestions + Cache
  const [suggestionsCache, setSuggestionsCache] = useState<
    Record<string, TopicSuggestionOption[]>
  >({});
  const [topicOptions, setTopicOptions] = useState<TopicSuggestionOption[]>([]);
  const [loadingSuggestions, setLoadingSuggestions] = useState(false);
  const [suggestionError, setSuggestionError] = useState("");

  // Generation & Preview State
  const [isGenerating, setIsGenerating] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [isOffTopicError, setIsOffTopicError] = useState(false);
  const [generatedResult, setGeneratedResult] = useState<GeneratedBlogResponse | null>(null);
  const [activeTab, setActiveTab] = useState<"preview" | "seo" | "markdown">("preview");
  const [copiedRaw, setCopiedRaw] = useState(false);

  const handleFetchTopicIdeas = async (forceRefresh: boolean = true) => {
    const seedTopic = topic.trim();
    const cacheKey = seedTopic.toLowerCase() || "__default__";

    if (!forceRefresh && suggestionsCache[cacheKey]?.length) {
      setTopicOptions(suggestionsCache[cacheKey]);
      return;
    }

    setLoadingSuggestions(true);
    setSuggestionError("");
    setErrorMessage("");
    setIsOffTopicError(false);

    try {
      const res = await fetch("/api/ai/blog-suggestions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: "topics",
          context: { topic: seedTopic },
        }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        if (data.code === "OFF_TOPIC") {
          setIsOffTopicError(true);
          setErrorMessage(data.error || "Prompt is outside Mount Bromo trip scope.");
        }
        throw new Error(data.error || "Unable to generate topic ideas. Please try again.");
      }

      const list: TopicSuggestionOption[] = Array.isArray(data.topicOptions)
        ? data.topicOptions
        : (data.suggestions || []).map((t: string) => ({
            title: t,
            description: "Curated Mount Bromo travel article tailored by AI.",
            category: "Guides",
            focus: `Mount Bromo practical guide on ${t}`,
            targetAudience: "International Travelers, First-Time Visitors",
            primaryKeyword: t,
          }));

      setSuggestionsCache((prev) => ({ ...prev, [cacheKey]: list }));
      setTopicOptions(list);
    } catch (err: unknown) {
      const msg =
        err instanceof Error && err.message
          ? err.message
          : "Unable to generate topic ideas. Please try again.";
      setSuggestionError(msg);
    } finally {
      setLoadingSuggestions(false);
    }
  };

  const handleSelectOption = (option: TopicSuggestionOption) => {
    setSelectedOption(option);
    setTopic(option.title);
    setErrorMessage("");
    setSuggestionError("");
    setIsOffTopicError(false);
  };

  const handleTopicInputChange = (value: string) => {
    setTopic(value);
    if (selectedOption && selectedOption.title !== value) {
      setSelectedOption(null);
    }
    if (isOffTopicError || errorMessage) {
      setIsOffTopicError(false);
      setErrorMessage("");
    }
    if (suggestionError) {
      setSuggestionError("");
    }
  };

  const handleGenerate = async () => {
    const trimmedTopic = topic.trim();
    if (!trimmedTopic) {
      setErrorMessage("Please enter a Mount Bromo topic idea or select one from AI suggestions.");
      return;
    }

    setIsGenerating(true);
    setErrorMessage("");
    setIsOffTopicError(false);

    // Use AI-selected option metadata if admin picked a suggestion card;
    // otherwise AI automatically determines category, angle, audience, and SEO metadata.
    const activeOption =
      selectedOption && selectedOption.title === trimmedTopic ? selectedOption : null;

    try {
      const res = await fetch("/api/ai/generate-blog", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          topic: trimmedTopic,
          category: activeOption?.category || "",
          focus: activeOption?.focus || "",
          targetAudience: activeOption?.targetAudience || "",
          purpose: "",
          writingStyle,
          articleLength,
          primaryKeyword: activeOption?.primaryKeyword || "",
          secondaryKeywords: [],
          seoOptions: {
            generateTitle: true,
            generateMetaDescription: true,
            generateSlug: true,
            generateKeywords: true,
            generateFaq: true,
          },
          includeCta: true,
        }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        setIsOffTopicError(data.code === "OFF_TOPIC");
        throw new Error(data.error || "Failed to generate article.");
      }

      setGeneratedResult(data.data);
      setActiveTab("preview");
    } catch (err: unknown) {
      setErrorMessage(
        err instanceof Error && err.message
          ? err.message
          : "An error occurred while connecting to Gemini AI. Please check your GEMINI_API_KEY configuration."
      );
    } finally {
      setIsGenerating(false);
    }
  };

  const handleInsertIntoEditor = () => {
    if (!generatedResult) return;

    onApplyArticle({
      title: generatedResult.title,
      category: generatedResult.category,
      excerpt: generatedResult.excerpt || generatedResult.metaDescription,
      content: generatedResult.content.trim(),
      slug: generatedResult.slug,
      readTime: generatedResult.readTime,
    });

    onClose();
  };

  const handleCopyMarkdown = () => {
    if (!generatedResult) return;
    navigator.clipboard.writeText(generatedResult.content);
    setCopiedRaw(true);
    setTimeout(() => setCopiedRaw(false), 2000);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 md:p-6 bg-secondary-950/75 backdrop-blur-xs overflow-y-auto animate-in fade-in duration-200">
      <div className="bg-white rounded-3xl w-full max-w-4xl max-h-[94vh] flex flex-col shadow-2xl border border-secondary-200/90 overflow-hidden my-auto">
        {/* Modal Header */}
        <div className="px-5 sm:px-6 py-4 border-b border-secondary-100 flex items-center justify-between bg-gradient-to-r from-amber-500/10 via-primary-500/10 to-transparent shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-amber-500/20 text-amber-700 flex items-center justify-center shadow-2xs">
              <Sparkles className="w-5 h-5 text-amber-600" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base sm:text-lg font-black text-secondary-950 tracking-tight">
                  Gemini AI Blog Assistant
                </h3>
                <span className="px-2 py-0.5 rounded-full bg-amber-100 text-amber-900 text-[10px] font-extrabold uppercase tracking-wider">
                  Mount Bromo Scope
                </span>
              </div>
              <p className="text-xs text-secondary-500">
                Request a Mount Bromo trip topic — AI recommends topics with explanations and automatically fills category, SEO, and article draft.
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-xl text-secondary-400 hover:text-secondary-800 hover:bg-secondary-100 transition cursor-pointer"
            title="Close Modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Scrollable Body */}
        <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-5">
          {/* Error / Topic Guard Banner */}
          {errorMessage && (
            <div
              className={`p-4 rounded-2xl border text-xs flex items-start gap-3 ${
                isOffTopicError
                  ? "bg-amber-50 border-amber-300 text-amber-950"
                  : "bg-red-50 border-red-200 text-red-800"
              }`}
            >
              <AlertCircle
                className={`w-4 h-4 shrink-0 mt-0.5 ${
                  isOffTopicError ? "text-amber-600" : "text-red-600"
                }`}
              />
              <div className="space-y-2 flex-1">
                <p className="font-bold">
                  {isOffTopicError
                    ? "Prompt Blocked — Mount Bromo Trip Topics Only:"
                    : "Failed to Generate Article:"}
                </p>
                <p>{errorMessage}</p>
                {isOffTopicError && (
                  <div className="pt-1 space-y-1.5">
                    <p className="text-[11px] font-semibold text-amber-900">
                      Try one of these Mount Bromo topic ideas instead:
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {BROMO_TOPIC_EXAMPLES.map((example) => (
                        <button
                          key={example}
                          type="button"
                          onClick={() => handleTopicInputChange(example)}
                          className="px-2.5 py-1 rounded-lg bg-white hover:bg-amber-100 border border-amber-300 text-[11px] font-semibold text-amber-950 transition cursor-pointer text-left"
                        >
                          {example}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {!generatedResult || isGenerating ? (
            <div className="space-y-5">
              {/* How It Works & Topic Scope Notice */}
              <div className="p-3.5 rounded-2xl bg-primary-500/10 border border-primary-500/30 flex items-start gap-2.5 text-xs text-secondary-800">
                <Compass className="w-4 h-4 text-primary-600 shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <p>
                    <strong>Simple Workflow:</strong> Enter a Mount Bromo trip idea below and click{" "}
                    <strong>Suggest Topics &amp; Explanations</strong>, pick the best option, then generate. Category, target audience, SEO keywords, slug, and FAQ are filled automatically by AI.
                  </p>
                  <p className="text-[11px] text-secondary-600">
                    <strong>Topic Guard Active:</strong> Only trips around <strong>Mount Bromo &amp; surrounding East Java</strong> (Penanjakan, Sea of Sand, Savanna, Cemoro Lawang, Malang/Surabaya transit, Madakaripura, Tumpak Sewu) are accepted.
                  </p>
                </div>
              </div>

              {/* STEP 1: TOPIC REQUEST */}
              <div className="p-4 sm:p-5 rounded-2xl bg-secondary-50/80 border border-secondary-200/80 space-y-3.5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div>
                    <label className="text-xs font-black uppercase tracking-wider text-secondary-900">
                      1. Ask AI About a Mount Bromo Trip Topic *
                    </label>
                    <p className="text-[11px] text-secondary-500 mt-0.5">
                      Type an idea or keyword (or leave blank for popular Bromo recommendations).
                    </p>
                  </div>
                  <button
                    type="button"
                    disabled={loadingSuggestions || isGenerating}
                    onClick={() => handleFetchTopicIdeas(true)}
                    className="px-3.5 py-2 rounded-xl bg-amber-500/15 hover:bg-amber-500/25 text-amber-950 border border-amber-300/80 text-xs font-bold transition flex items-center gap-1.5 self-start sm:self-auto cursor-pointer disabled:opacity-50"
                  >
                    {loadingSuggestions ? (
                      <>
                        <RefreshCw className="w-3.5 h-3.5 animate-spin text-amber-700" />
                        <span>Finding Bromo Topics...</span>
                      </>
                    ) : (
                      <>
                        <Sparkles className="w-3.5 h-3.5 text-amber-700" />
                        <span>✨ Suggest Topics &amp; Explanations</span>
                      </>
                    )}
                  </button>
                </div>

                <input
                  type="text"
                  maxLength={300}
                  disabled={isGenerating}
                  value={topic}
                  onChange={(e) => handleTopicInputChange(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      handleFetchTopicIdeas(true);
                    }
                  }}
                  placeholder="e.g. Sunrise jeep tour from Malang, cold gear packing list, Madakaripura + Bromo itinerary..."
                  className="w-full px-4 py-3 bg-white border border-secondary-200 rounded-xl text-xs sm:text-sm font-medium text-secondary-950 focus:outline-none focus:ring-2 focus:ring-primary-500 transition"
                />

                {/* Quick Example Prompts when idle */}
                {topicOptions.length === 0 && !topic.trim() && (
                  <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                    <span className="text-[11px] font-bold text-secondary-500 mr-1">
                      Quick Ideas:
                    </span>
                    {BROMO_TOPIC_EXAMPLES.map((ex) => (
                      <button
                        key={ex}
                        type="button"
                        onClick={() => handleTopicInputChange(ex)}
                        className="px-2.5 py-1 rounded-lg bg-white hover:bg-primary-50 border border-secondary-200 hover:border-primary-300 text-[11px] font-medium text-secondary-700 transition cursor-pointer"
                      >
                        {ex}
                      </button>
                    ))}
                  </div>
                )}

                {suggestionError && (
                  <p className="text-[11px] font-semibold text-red-600">{suggestionError}</p>
                )}

                {/* STEP 2: AI SUGGESTED TOPICS + EXPLANATIONS */}
                {topicOptions.length > 0 && (
                  <div className="pt-2 space-y-2.5 animate-in fade-in">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-black uppercase tracking-wider text-amber-900 flex items-center gap-1.5">
                        <Sparkles className="w-3.5 h-3.5 text-amber-600" />
                        <span>2. Choose an AI Topic &amp; Explanation ({topicOptions.length})</span>
                      </span>
                      <button
                        type="button"
                        onClick={() => setTopicOptions([])}
                        className="text-[11px] text-secondary-400 hover:text-secondary-700 cursor-pointer"
                      >
                        Hide List
                      </button>
                    </div>

                    <div className="grid grid-cols-1 gap-2.5">
                      {topicOptions.map((opt, idx) => {
                        const isSelected = selectedOption?.title === opt.title && topic === opt.title;
                        return (
                          <button
                            key={idx}
                            type="button"
                            onClick={() => handleSelectOption(opt)}
                            className={`w-full text-left p-3.5 rounded-2xl border transition cursor-pointer space-y-2 ${
                              isSelected
                                ? "bg-amber-50/90 border-amber-400 ring-2 ring-amber-400/40 shadow-xs"
                                : "bg-white border-secondary-200 hover:border-primary-300 hover:bg-primary-50/20"
                            }`}
                          >
                            <div className="flex items-start justify-between gap-3">
                              <div className="space-y-1 flex-1">
                                <div className="flex flex-wrap items-center gap-1.5">
                                  <span className="px-2 py-0.5 rounded-md bg-primary-100 text-primary-900 text-[10px] font-extrabold uppercase tracking-wider inline-flex items-center gap-1">
                                    <Layers className="w-3 h-3" />
                                    {opt.category}
                                  </span>
                                  <span className="px-2 py-0.5 rounded-md bg-secondary-100 text-secondary-700 text-[10px] font-semibold inline-flex items-center gap-1">
                                    <Users className="w-3 h-3" />
                                    {opt.targetAudience}
                                  </span>
                                </div>
                                <h4 className="text-xs sm:text-sm font-black text-secondary-950 leading-snug">
                                  {opt.title}
                                </h4>
                              </div>

                              <span
                                className={`shrink-0 text-[11px] font-bold px-2.5 py-1 rounded-lg ${
                                  isSelected
                                    ? "bg-amber-500 text-secondary-950"
                                    : "bg-secondary-100 text-secondary-700"
                                }`}
                              >
                                {isSelected ? "Selected ✓" : "Select"}
                              </span>
                            </div>

                            <p className="text-xs text-secondary-600 leading-relaxed">
                              {opt.description}
                            </p>

                            <div className="flex items-center gap-1.5 text-[10px] text-secondary-500">
                              <Key className="w-3 h-3 text-primary-600 shrink-0" />
                              <span>Auto SEO Focus: {opt.primaryKeyword}</span>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>

              {/* AUTO-FILLED SUMMARY CARD (when a suggested topic card is selected) */}
              {selectedOption && (
                <div className="p-4 rounded-2xl bg-emerald-50/70 border border-emerald-200 flex items-start gap-3">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <div className="space-y-1 text-xs">
                    <p className="font-bold text-emerald-950">
                      AI Auto-Configuration Ready — Category:{" "}
                      <span className="px-2 py-0.5 rounded bg-emerald-200/70 text-emerald-950 font-black">
                        {selectedOption.category}
                      </span>
                    </p>
                    <p className="text-emerald-800 text-[11px]">
                      Focus: {selectedOption.focus} • Audience: {selectedOption.targetAudience}
                    </p>
                  </div>
                </div>
              )}

              {/* COMPACT 1-CLICK OPTIONS: WRITING STYLE & LENGTH (No Manual Typing) */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="p-4 rounded-2xl bg-secondary-50/70 border border-secondary-200/80 space-y-2">
                  <label className="block text-xs font-black uppercase tracking-wider text-secondary-900">
                    Writing Style (Optional)
                  </label>
                  <select
                    disabled={isGenerating}
                    value={writingStyle}
                    onChange={(e) => setWritingStyle(e.target.value as any)}
                    className="w-full px-4 py-2.5 bg-white border border-secondary-200 rounded-xl text-xs font-bold text-secondary-900 focus:outline-none focus:ring-2 focus:ring-primary-500"
                  >
                    <option value="Travel Blog">Travel Blog — Natural &amp; Explorative</option>
                    <option value="Informative">Informative — Factual &amp; Practical</option>
                    <option value="Promotional">Promotional — Tour Booking Focused</option>
                    <option value="Storytelling">Storytelling — Narrative &amp; Immersive</option>
                  </select>
                </div>

                <div className="p-4 rounded-2xl bg-secondary-50/70 border border-secondary-200/80 space-y-2">
                  <label className="block text-xs font-black uppercase tracking-wider text-secondary-900">
                    Article Length (Optional)
                  </label>
                  <div className="grid grid-cols-4 gap-1.5">
                    {[
                      { label: "Short", count: "~500", val: "500 words" },
                      { label: "Medium", count: "~800", val: "800 words" },
                      { label: "Long", count: "~1200", val: "1200 words" },
                      { label: "Full", count: "~1500", val: "1500 words" },
                    ].map((len) => (
                      <button
                        key={len.val}
                        type="button"
                        disabled={isGenerating}
                        onClick={() => setArticleLength(len.val as any)}
                        className={`p-2 rounded-xl text-center border transition cursor-pointer ${
                          articleLength === len.val
                            ? "bg-primary-500/15 border-primary-500 text-secondary-950 font-bold shadow-2xs"
                            : "bg-white border-secondary-200 text-secondary-700 hover:bg-secondary-100"
                        }`}
                      >
                        <div className="text-[11px] font-black">{len.label}</div>
                        <div className="text-[10px] text-secondary-400">{len.count}w</div>
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Generating Animation State */}
              {isGenerating && (
                <div className="p-6 rounded-2xl bg-secondary-950 text-white flex flex-col items-center justify-center text-center space-y-3 animate-pulse">
                  <div className="relative">
                    <div className="w-12 h-12 rounded-full border-2 border-primary-500 border-t-transparent animate-spin"></div>
                    <Sparkles className="w-5 h-5 text-primary-400 absolute inset-0 m-auto" />
                  </div>
                  <div>
                    <h4 className="text-sm font-black text-white">
                      Gemini AI is Writing Your Mount Bromo Article...
                    </h4>
                    <p className="text-xs text-secondary-400 mt-1 max-w-md">
                      Automatically matching system category, SEO metadata, structured Markdown, and FAQ for &ldquo;{topic}&rdquo;.
                    </p>
                  </div>
                </div>
              )}
            </div>
          ) : (
            /* Result Preview Section */
            <div className="space-y-6">
              {/* Summary Bar */}
              <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                  <div>
                    <h4 className="text-xs font-black text-emerald-950">
                      Article Draft Generated Successfully!
                    </h4>
                    <p className="text-[11px] text-emerald-700">
                      Category &ldquo;{generatedResult.category}&rdquo;, SEO metadata, and content were auto-filled by AI.
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setGeneratedResult(null)}
                  className="px-3 py-1.5 rounded-xl border border-secondary-300 bg-white hover:bg-secondary-100 text-secondary-700 text-xs font-bold transition flex items-center gap-1.5 self-end sm:self-auto cursor-pointer"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  <span>Choose Another Topic</span>
                </button>
              </div>

              {/* Preview Tabs */}
              <div className="flex border-b border-secondary-200 gap-2">
                <button
                  type="button"
                  onClick={() => setActiveTab("preview")}
                  className={`pb-3 px-3 text-xs font-bold transition border-b-2 cursor-pointer flex items-center gap-1.5 ${
                    activeTab === "preview"
                      ? "border-primary-500 text-secondary-950"
                      : "border-transparent text-secondary-400 hover:text-secondary-700"
                  }`}
                >
                  <FileText className="w-3.5 h-3.5" />
                  <span>Article Preview</span>
                </button>

                <button
                  type="button"
                  onClick={() => setActiveTab("seo")}
                  className={`pb-3 px-3 text-xs font-bold transition border-b-2 cursor-pointer flex items-center gap-1.5 ${
                    activeTab === "seo"
                      ? "border-primary-500 text-secondary-950"
                      : "border-transparent text-secondary-400 hover:text-secondary-700"
                  }`}
                >
                  <Search className="w-3.5 h-3.5" />
                  <span>SEO &amp; Metadata ({generatedResult.keywords?.length || 0} Keywords)</span>
                </button>

                <button
                  type="button"
                  onClick={() => setActiveTab("markdown")}
                  className={`pb-3 px-3 text-xs font-bold transition border-b-2 cursor-pointer flex items-center gap-1.5 ${
                    activeTab === "markdown"
                      ? "border-primary-500 text-secondary-950"
                      : "border-transparent text-secondary-400 hover:text-secondary-700"
                  }`}
                >
                  <Copy className="w-3.5 h-3.5" />
                  <span>Raw Markdown</span>
                </button>
              </div>

              {/* Tab 1: Preview Artikel */}
              {activeTab === "preview" && (
                <div className="space-y-6 bg-secondary-50/60 p-6 rounded-2xl border border-secondary-200/80">
                  <div className="flex items-center gap-2">
                    <span className="px-2.5 py-0.5 rounded-full bg-primary-500 text-secondary-950 font-black text-[10px] uppercase tracking-wider">
                      {generatedResult.category}
                    </span>
                    <span className="text-[11px] text-secondary-400 font-medium">•</span>
                    <span className="text-[11px] text-secondary-600 font-semibold">
                      {generatedResult.readTime || "5 Min Read"}
                    </span>
                  </div>

                  <h2 className="text-xl sm:text-2xl font-black text-secondary-950 leading-snug">
                    {generatedResult.title}
                  </h2>

                  {generatedResult.excerpt && (
                    <div className="p-4 rounded-xl bg-white border-l-4 border-primary-500 text-secondary-700 italic text-xs sm:text-sm leading-relaxed shadow-2xs">
                      &ldquo;{generatedResult.excerpt}&rdquo;
                    </div>
                  )}

                  <div className="bg-white p-6 rounded-2xl border border-secondary-200/80 shadow-2xs">
                    <MarkdownRenderer content={generatedResult.content} />
                  </div>

                  {generatedResult.faq && generatedResult.faq.length > 0 && (
                    <div className="bg-white p-6 rounded-2xl border border-secondary-200/80 space-y-4 shadow-2xs">
                      <div className="flex items-center gap-2">
                        <HelpCircle className="w-4 h-4 text-primary-600" />
                        <h4 className="text-xs font-black uppercase tracking-wider text-secondary-950">
                          Frequently Asked Questions (FAQ)
                        </h4>
                      </div>
                      <div className="space-y-3">
                        {generatedResult.faq.map((item, idx) => (
                          <div
                            key={idx}
                            className="p-3.5 rounded-xl bg-secondary-50 border border-secondary-100 space-y-1"
                          >
                            <p className="text-xs font-bold text-secondary-950">
                              Q: {item.question}
                            </p>
                            <p className="text-xs text-secondary-600">A: {item.answer}</p>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Tab 2: SEO & Meta */}
              {activeTab === "seo" && (
                <div className="space-y-4 bg-secondary-50/60 p-6 rounded-2xl border border-secondary-200/80">
                  <div className="bg-white p-5 rounded-xl border border-secondary-200/80 space-y-3 shadow-2xs">
                    <div>
                      <span className="text-[10px] font-bold text-secondary-400 uppercase tracking-wider block mb-1">
                        System Category (Auto-Assigned)
                      </span>
                      <span className="px-2.5 py-1 rounded-md bg-primary-100 text-primary-900 text-xs font-bold inline-block">
                        {generatedResult.category}
                      </span>
                    </div>

                    <div>
                      <span className="text-[10px] font-bold text-secondary-400 uppercase tracking-wider block mb-1">
                        SEO Title
                      </span>
                      <p className="text-xs font-bold text-secondary-950">{generatedResult.title}</p>
                    </div>

                    <div>
                      <span className="text-[10px] font-bold text-secondary-400 uppercase tracking-wider block mb-1">
                        URL Slug
                      </span>
                      <p className="text-xs font-mono text-primary-700 bg-primary-50 px-2.5 py-1 rounded-md inline-block">
                        /blog/{generatedResult.slug}
                      </p>
                    </div>

                    <div>
                      <span className="text-[10px] font-bold text-secondary-400 uppercase tracking-wider block mb-1">
                        Meta Description ({generatedResult.metaDescription?.length || 0} characters)
                      </span>
                      <p className="text-xs text-secondary-700 leading-relaxed">
                        {generatedResult.metaDescription}
                      </p>
                    </div>
                  </div>

                  <div className="bg-white p-5 rounded-xl border border-secondary-200/80 space-y-4 shadow-2xs">
                    <div>
                      <span className="text-[10px] font-bold text-secondary-400 uppercase tracking-wider block mb-2">
                        Auto-Generated Keywords
                      </span>
                      <div className="flex flex-wrap gap-1.5">
                        {generatedResult.keywords && generatedResult.keywords.length > 0 ? (
                          generatedResult.keywords.map((kw, i) => (
                            <span
                              key={i}
                              className="px-2.5 py-1 rounded-lg bg-secondary-100 text-secondary-800 text-[11px] font-semibold"
                            >
                              #{kw}
                            </span>
                          ))
                        ) : (
                          <span className="text-xs text-secondary-400 italic">No keywords</span>
                        )}
                      </div>
                    </div>

                    <div>
                      <span className="text-[10px] font-bold text-secondary-400 uppercase tracking-wider block mb-2">
                        Tags
                      </span>
                      <div className="flex flex-wrap gap-1.5">
                        {generatedResult.tags && generatedResult.tags.length > 0 ? (
                          generatedResult.tags.map((tg, i) => (
                            <span
                              key={i}
                              className="px-2.5 py-1 rounded-lg bg-amber-50 text-amber-800 text-[11px] font-semibold border border-amber-200"
                            >
                              {tg}
                            </span>
                          ))
                        ) : (
                          <span className="text-xs text-secondary-400 italic">No tags</span>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Tab 3: Raw Markdown */}
              {activeTab === "markdown" && (
                <div className="space-y-3">
                  <div className="flex justify-end">
                    <button
                      type="button"
                      onClick={handleCopyMarkdown}
                      className="px-3 py-1.5 rounded-xl bg-secondary-100 hover:bg-secondary-200 text-secondary-800 text-xs font-bold transition flex items-center gap-1.5 cursor-pointer"
                    >
                      {copiedRaw ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-emerald-600" />
                          <span className="text-emerald-700">Copied to Clipboard!</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" />
                          <span>Copy Markdown</span>
                        </>
                      )}
                    </button>
                  </div>
                  <pre className="p-4 bg-secondary-950 text-secondary-100 rounded-2xl text-xs font-mono overflow-x-auto whitespace-pre-wrap max-h-96">
                    {generatedResult.content}
                  </pre>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="px-5 sm:px-6 py-4 border-t border-secondary-100 flex flex-col sm:flex-row items-center justify-between gap-3 bg-secondary-50/50 shrink-0">
          <div className="text-[11px] text-secondary-500">
            {generatedResult ? (
              <span>
                AI output includes auto-selected system category &amp; draft ready to edit or publish.
              </span>
            ) : (
              <span>
                Request Bromo topic → Choose AI topic &amp; explanation → AI auto-fills everything.
              </span>
            )}
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
            <button
              type="button"
              onClick={onClose}
              disabled={isGenerating}
              className="px-4 py-2.5 rounded-xl bg-white hover:bg-secondary-100 text-secondary-700 border border-secondary-200 font-bold text-xs transition cursor-pointer"
            >
              Cancel
            </button>

            {!generatedResult ? (
              <button
                type="button"
                disabled={isGenerating || !topic.trim()}
                onClick={handleGenerate}
                className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-primary-500 hover:from-amber-400 hover:to-primary-400 text-secondary-950 font-black text-xs shadow-md transition flex items-center gap-2 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isGenerating ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" />
                    <span>Generating Draft...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4" />
                    <span>✨ Generate Article</span>
                  </>
                )}
              </button>
            ) : (
              <button
                type="button"
                onClick={handleInsertIntoEditor}
                className="px-6 py-2.5 rounded-xl bg-primary-500 hover:bg-primary-400 text-secondary-950 font-black text-xs shadow-md transition flex items-center gap-2 cursor-pointer"
              >
                <Check className="w-4 h-4" />
                <span>Apply Result &amp; Insert to Editor</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
