'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { ArrowRight, Loader2, Search } from 'lucide-react';
import { CURATED_GUIDES } from '@/data/curatedGuides';
import { LiveAgentResponse, OAuthGuide } from '@/types/guide';
import GuideView from '@/components/GuideView';

const STORAGE_KEY = 'oauth_guides_saved_v1';

const DIFFICULTY_BADGE: Record<string, string> = {
  Low: 'bg-emerald-50 text-emerald-700 ring-1 ring-inset ring-emerald-600/20',
  'Low-Medium': 'bg-teal-50 text-teal-700 ring-1 ring-inset ring-teal-600/20',
  Medium: 'bg-amber-50 text-amber-800 ring-1 ring-inset ring-amber-600/20',
  'Medium-High': 'bg-orange-50 text-orange-800 ring-1 ring-inset ring-orange-600/20',
  High: 'bg-rose-50 text-rose-700 ring-1 ring-inset ring-rose-600/20',
};

const PROGRESS_STEPS = [
  'Checking app name and OAuth support...',
  'Looking up developer portal and OAuth requirements...',
  'Estimating setup time, approval wait, and blockers...',
  'Formatting guide and tagging sources...',
];

export default function HomePage() {
  const [query, setQuery] = useState('');
  const [difficultyFilter, setDifficultyFilter] = useState<'All' | 'Low' | 'Medium' | 'High'>('All');
  const [activeGuide, setActiveGuide] = useState<OAuthGuide | null>(null);
  const [savedGuides, setSavedGuides] = useState<OAuthGuide[]>([]);

  const [isGenerating, setIsGenerating] = useState(false);
  const [progressStepIndex, setProgressStepIndex] = useState(0);
  const [agentFeedback, setAgentFeedback] = useState<LiveAgentResponse | null>(null);

  // Load saved guides from browser localStorage + restore shared URLs
  useEffect(() => {
    let loadedSaved: OAuthGuide[] = [];
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          loadedSaved = parsed;
          setSavedGuides(parsed);
        }
      }
    } catch {
      // Ignore storage errors
    }

    const params = new URLSearchParams(window.location.search);
    const appParam = params.get('app');
    const qParam = params.get('q');

    if (appParam) {
      const all = [...CURATED_GUIDES, ...loadedSaved];
      const found = all.find((g) => g.id.toLowerCase() === appParam.toLowerCase());
      if (found) {
        setActiveGuide(found);
        return;
      }
    }

    if (window.location.hash.startsWith('#guide=')) {
      try {
        const encoded = decodeURIComponent(window.location.hash.slice('#guide='.length));
        const binary = atob(encoded);
        const bytes = Uint8Array.from(binary, (c) => c.charCodeAt(0));
        const parsed: OAuthGuide = JSON.parse(new TextDecoder().decode(bytes));
        if (parsed && parsed.name && parsed.steps) {
          setActiveGuide(parsed);
          return;
        }
      } catch {
        // Ignore invalid hash
      }
    }

    if (qParam) {
      setQuery(qParam);
    }
  }, []);

  useEffect(() => {
    if (!isGenerating) return;
    setProgressStepIndex(0);
    const interval = setInterval(() => {
      setProgressStepIndex((prev) => (prev < PROGRESS_STEPS.length - 1 ? prev + 1 : prev));
    }, 2400);
    return () => clearInterval(interval);
  }, [isGenerating]);

  const allLibraryGuides = useMemo(() => [...CURATED_GUIDES, ...savedGuides], [savedGuides]);

  const filteredGuides = useMemo(() => {
    return allLibraryGuides.filter((g) => {
      const matchesQuery =
        !query.trim() ||
        g.name.toLowerCase().includes(query.toLowerCase()) ||
        g.category.toLowerCase().includes(query.toLowerCase()) ||
        g.tagline.toLowerCase().includes(query.toLowerCase());

      const matchesDifficulty =
        difficultyFilter === 'All' ||
        (difficultyFilter === 'Low' && (g.difficulty === 'Low' || g.difficulty === 'Low-Medium')) ||
        (difficultyFilter === 'Medium' && (g.difficulty === 'Medium' || g.difficulty === 'Medium-High')) ||
        (difficultyFilter === 'High' && g.difficulty === 'High');

      return matchesQuery && matchesDifficulty;
    });
  }, [allLibraryGuides, query, difficultyFilter]);

  const isGuideSaved = (guide: OAuthGuide) =>
    savedGuides.some((g) => g.id.toLowerCase() === guide.id.toLowerCase());

  const handleToggleSave = (guide: OAuthGuide) => {
    setSavedGuides((prev) => {
      const exists = prev.some((g) => g.id.toLowerCase() === guide.id.toLowerCase());
      const next = exists
        ? prev.filter((g) => g.id.toLowerCase() !== guide.id.toLowerCase())
        : [guide, ...prev];

      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      } catch {
        // Ignore storage quota errors
      }
      return next;
    });
  };

  const openGuide = (guide: OAuthGuide) => {
    setActiveGuide(guide);
    setAgentFeedback(null);
    if (guide.isCurated) {
      window.history.replaceState(null, '', `?app=${encodeURIComponent(guide.id)}`);
    } else {
      window.history.replaceState(null, '', window.location.pathname);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleBackToLibrary = () => {
    setActiveGuide(null);
    window.history.replaceState(null, '', window.location.pathname);
  };

  const runLiveAgent = async (inputQuery: string) => {
    const trimmed = inputQuery.trim();
    if (!trimmed) return;

    const exactMatch = allLibraryGuides.find(
      (g) => g.name.toLowerCase() === trimmed.toLowerCase() || g.id.toLowerCase() === trimmed.toLowerCase()
    );
    if (exactMatch) {
      openGuide(exactMatch);
      return;
    }

    setIsGenerating(true);
    setAgentFeedback(null);

    try {
      const res = await fetch('/api/generate-guide', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query: trimmed }),
      });

      const data: LiveAgentResponse = await res.json();

      if (data.status === 'ready' && data.guide) {
        setActiveGuide(data.guide);
        setAgentFeedback(null);
        window.scrollTo({ top: 0, behavior: 'smooth' });
      } else {
        setAgentFeedback(data);
      }
    } catch {
      setAgentFeedback({
        status: 'error',
        errorMessage: 'Network error while generating the guide. Please try again.',
      });
    } finally {
      setIsGenerating(false);
    }
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    runLiveAgent(query);
  };

  return (
    <main className="min-h-screen bg-[#f8fafc] text-slate-900">
      <header className="bg-white border-b border-slate-200 sticky top-0 z-20">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between">
          <button
            onClick={handleBackToLibrary}
            className="flex items-center gap-2 font-mono text-sm font-semibold tracking-tight text-slate-900"
          >
            <span className="w-2.5 h-2.5 rounded-sm bg-blue-600 inline-block" />
            oauth-guides
          </button>
          <span className="text-xs text-slate-500">OAuth 2.0 setup & approval directory</span>
        </div>
      </header>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10">
        {activeGuide ? (
          <GuideView
            guide={activeGuide}
            onBack={handleBackToLibrary}
            isSaved={isGuideSaved(activeGuide)}
            onToggleSave={handleToggleSave}
          />
        ) : (
          <>
            <div className="bg-white border border-slate-200 rounded-xl p-6 sm:p-7 shadow-sm mb-8">
              <h1 className="text-2xl font-semibold tracking-tight text-slate-900 mb-1.5">
                OAuth Setup Guides
              </h1>
              <p className="text-sm text-slate-600 max-w-2xl mb-5">
                Check setup effort, approval wait times, and common blockers before connecting an app. Pick a verified
                guide below or enter any app name or URL to generate one on the fly.
              </p>

              <form onSubmit={handleFormSubmit} className="flex flex-col sm:flex-row gap-2.5">
                <div className="relative flex-1">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={query}
                    onChange={(e) => {
                      setQuery(e.target.value);
                      if (agentFeedback) setAgentFeedback(null);
                    }}
                    placeholder="Search apps or enter any app name / URL (e.g., Notion, LinkedIn, shopify.dev)"
                    className="w-full pl-10 pr-3.5 py-2.5 text-sm bg-slate-50 border border-slate-300 rounded-lg focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 transition-colors"
                  />
                </div>
                <button
                  type="submit"
                  disabled={isGenerating || !query.trim()}
                  className="inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-medium rounded-lg bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors shrink-0 shadow-sm"
                >
                  {isGenerating ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" /> Checking...
                    </>
                  ) : (
                    'Generate guide'
                  )}
                </button>
              </form>
            </div>

            {isGenerating && (
              <div className="mb-8 border border-blue-200 rounded-xl p-4 bg-blue-50/50">
                <div className="text-xs font-mono font-medium text-blue-900 mb-2">
                  Investigating &ldquo;{query}&rdquo;...
                </div>
                <div className="space-y-1.5">
                  {PROGRESS_STEPS.map((step, idx) => (
                    <div
                      key={idx}
                      className={`text-xs ${
                        idx <= progressStepIndex ? 'text-slate-900 font-medium' : 'text-slate-400'
                      }`}
                    >
                      {idx < progressStepIndex ? '✓ ' : idx === progressStepIndex ? '→ ' : '· '}
                      {step}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {agentFeedback?.status === 'disambiguate' && agentFeedback.disambiguationOptions && (
              <div className="mb-8 border border-amber-200 rounded-xl p-5 bg-amber-50/40">
                <div className="text-sm font-semibold text-slate-900 mb-1">
                  Which &ldquo;{query}&rdquo; product do you mean?
                </div>
                <p className="text-xs text-slate-600 mb-3">
                  These products use separate developer portals. Select one to continue:
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {agentFeedback.disambiguationOptions.map((opt, idx) => (
                    <button
                      key={idx}
                      onClick={() => {
                        setQuery(opt.name);
                        runLiveAgent(opt.name);
                      }}
                      className="text-left p-3.5 rounded-lg border border-slate-200 bg-white hover:border-blue-600 hover:shadow-sm transition-all"
                    >
                      <div className="text-sm font-semibold text-slate-900">{opt.name}</div>
                      <div className="text-xs text-slate-500 mt-0.5">{opt.description}</div>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {agentFeedback?.status === 'unsupported' && (
              <div className="mb-8 border border-amber-200 rounded-xl p-5 bg-amber-50/50">
                <div className="text-sm font-semibold text-slate-900 mb-1">
                  {query} does not use OAuth 2.0
                </div>
                <p className="text-sm text-slate-700 mb-2">{agentFeedback.unsupportedReason}</p>
                {agentFeedback.alternativeAuthMethod && (
                  <div className="inline-block text-xs font-mono bg-white border border-slate-200 text-slate-800 px-2.5 py-1 rounded">
                    Auth method: {agentFeedback.alternativeAuthMethod}
                  </div>
                )}
              </div>
            )}

            {agentFeedback?.status === 'error' && (
              <div className="mb-8 border border-rose-200 rounded-xl p-4 bg-rose-50 text-sm text-rose-800">
                {agentFeedback.errorMessage}
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
              <h2 className="text-sm font-semibold text-slate-800">
                Library ({filteredGuides.length})
              </h2>

              <div className="flex items-center gap-1.5">
                {(['All', 'Low', 'Medium', 'High'] as const).map((level) => (
                  <button
                    key={level}
                    onClick={() => setDifficultyFilter(level)}
                    className={`px-3 py-1 text-xs font-medium rounded-md border transition-colors ${
                      difficultyFilter === level
                        ? 'bg-blue-600 text-white border-blue-600'
                        : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    {level}
                  </button>
                ))}
              </div>
            </div>

            {filteredGuides.length > 0 ? (
              <div className="bg-white border border-slate-200 rounded-xl divide-y divide-slate-200 shadow-sm overflow-hidden">
                {filteredGuides.map((guide) => (
                  <button
                    key={guide.id}
                    onClick={() => openGuide(guide)}
                    className="group w-full text-left p-4 sm:px-5 hover:bg-blue-50/30 transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-sm font-semibold text-slate-900 group-hover:text-blue-700 transition-colors">
                          {guide.name}
                        </span>
                        <span className="text-xs text-slate-400">{guide.category}</span>
                        {!guide.isCurated && (
                          <span className="text-[11px] font-medium px-1.5 py-0.5 rounded bg-blue-50 text-blue-700 border border-blue-200">
                            Saved
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-slate-600 line-clamp-1">{guide.tagline}</p>
                    </div>

                    <div className="flex flex-wrap sm:flex-nowrap items-center gap-3 sm:gap-4 shrink-0 text-xs">
                      <span
                        className={`px-2 py-0.5 rounded font-medium ${
                          DIFFICULTY_BADGE[guide.difficulty]
                        }`}
                      >
                        {guide.difficulty}
                      </span>
                      <div className="font-mono text-slate-700 w-20">{guide.setupTime}</div>
                      <div className="text-slate-500 hidden md:block w-36 truncate">
                        {guide.approvalWaitTime}
                      </div>
                      <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-blue-600 group-hover:translate-x-0.5 transition-all" />
                    </div>
                  </button>
                ))}
              </div>
            ) : (
              <div className="bg-white border border-dashed border-slate-300 rounded-xl p-8 text-center">
                <p className="text-sm text-slate-600 mb-3">
                  No guide for <span className="font-semibold text-slate-900">&ldquo;{query}&rdquo;</span> in your library yet.
                </p>
                <button
                  onClick={() => runLiveAgent(query)}
                  disabled={isGenerating}
                  className="px-4 py-2 text-sm font-medium rounded-lg bg-blue-600 text-white hover:bg-blue-700 transition-colors"
                >
                  Generate guide for &ldquo;{query}&rdquo;
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </main>
  );
}
