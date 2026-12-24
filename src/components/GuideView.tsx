'use client';

import React, { useState } from 'react';
import { ArrowLeft, Bookmark, BookmarkCheck, Check, Copy, Download, ExternalLink, Link2 } from 'lucide-react';
import { OAuthGuide } from '@/types/guide';
import { guideToMarkdown } from '@/lib/markdown';

interface GuideViewProps {
  guide: OAuthGuide;
  onBack: () => void;
  isSaved?: boolean;
  onToggleSave?: (guide: OAuthGuide) => void;
}

const DIFFICULTY_BADGE: Record<string, string> = {
  Low: 'bg-emerald-50 text-emerald-700 ring-1 ring-inset ring-emerald-600/20',
  'Low-Medium': 'bg-teal-50 text-teal-700 ring-1 ring-inset ring-teal-600/20',
  Medium: 'bg-amber-50 text-amber-800 ring-1 ring-inset ring-amber-600/20',
  'Medium-High': 'bg-orange-50 text-orange-800 ring-1 ring-inset ring-orange-600/20',
  High: 'bg-rose-50 text-rose-700 ring-1 ring-inset ring-rose-600/20',
};

const OWNER_TAG: Record<string, string> = {
  Agent: 'bg-blue-50 text-blue-700 border-blue-200',
  Human: 'bg-slate-100 text-slate-700 border-slate-200',
  Shared: 'bg-indigo-50 text-indigo-700 border-indigo-200',
};

export default function GuideView({ guide, onBack, isSaved = false, onToggleSave }: GuideViewProps) {
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const copyText = async (text: string, id: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 1800);
    } catch {
      // Clipboard unavailable
    }
  };

  const handleCopyShareLink = async () => {
    const baseUrl = `${window.location.origin}${window.location.pathname}`;
    let shareUrl = baseUrl;

    if (guide.isCurated) {
      shareUrl = `${baseUrl}?app=${encodeURIComponent(guide.id)}`;
    } else {
      try {
        const json = JSON.stringify(guide);
        const bytes = new TextEncoder().encode(json);
        let binary = '';
        bytes.forEach((b) => (binary += String.fromCharCode(b)));
        const encoded = btoa(binary);
        if (encoded.length < 14000) {
          shareUrl = `${baseUrl}#guide=${encodeURIComponent(encoded)}`;
        } else {
          shareUrl = `${baseUrl}?q=${encodeURIComponent(guide.name)}`;
        }
      } catch {
        shareUrl = `${baseUrl}?q=${encodeURIComponent(guide.name)}`;
      }
    }

    await copyText(shareUrl, 'share-link');
  };

  const handleCopyMarkdown = async () => {
    await copyText(guideToMarkdown(guide), 'copy-md');
  };

  const handleDownloadMarkdown = () => {
    const md = guideToMarkdown(guide);
    const blob = new Blob([md], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${guide.id || 'oauth-guide'}-oauth.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <article className="max-w-3xl mx-auto pb-24">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
        <button
          onClick={onBack}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-blue-700 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          All guides
        </button>

        <div className="flex flex-wrap items-center gap-2">
          {!guide.isCurated && onToggleSave && (
            <button
              onClick={() => onToggleSave(guide)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border shadow-sm transition-colors ${
                isSaved
                  ? 'border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                  : 'border-blue-200 bg-blue-50 text-blue-700 hover:bg-blue-100'
              }`}
            >
              {isSaved ? (
                <>
                  <BookmarkCheck className="w-3.5 h-3.5" /> Saved in library
                </>
              ) : (
                <>
                  <Bookmark className="w-3.5 h-3.5" /> Save to library
                </>
              )}
            </button>
          )}

          <button
            onClick={handleCopyShareLink}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 shadow-sm"
          >
            {copiedId === 'share-link' ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-600" /> Copied link
              </>
            ) : (
              <>
                <Link2 className="w-3.5 h-3.5" /> Share link
              </>
            )}
          </button>

          <button
            onClick={handleCopyMarkdown}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 shadow-sm"
          >
            {copiedId === 'copy-md' ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-600" /> Copied
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" /> Copy Markdown
              </>
            )}
          </button>

          <button
            onClick={handleDownloadMarkdown}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg bg-blue-600 text-white hover:bg-blue-700 shadow-sm"
          >
            <Download className="w-3.5 h-3.5" /> Export .md
          </button>
        </div>
      </div>

      {/* Main Summary Card */}
      <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden mb-6">
        <div className="p-6">
          <div className="flex flex-wrap items-center gap-2 text-xs mb-3">
            <span
              className={`px-2 py-0.5 rounded font-semibold ${
                DIFFICULTY_BADGE[guide.difficulty] || 'bg-slate-100 text-slate-700'
              }`}
            >
              {guide.difficulty} difficulty
            </span>
            <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-600 font-medium">
              {guide.isCurated ? 'Curated guide' : isSaved ? 'Saved guide (generated live)' : 'Generated live'}
            </span>
            <span className="text-slate-400 ml-auto">Updated {guide.lastVerified}</span>
          </div>

          <h1 className="text-2xl font-semibold tracking-tight text-slate-900 mb-1.5">{guide.name}</h1>
          <p className="text-sm text-slate-600 leading-relaxed">{guide.tagline}</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 border-t border-slate-200 divide-y sm:divide-y-0 sm:divide-x divide-slate-200 bg-slate-50/70">
          <div className="p-4">
            <div className="text-xs text-slate-500 mb-1">Hands-on setup</div>
            <div className="text-sm font-semibold text-slate-900">{guide.setupTime}</div>
          </div>
          <div className="p-4">
            <div className="text-xs text-slate-500 mb-1">Approval wait</div>
            <div className="text-sm font-semibold text-slate-900">{guide.approvalWaitTime}</div>
          </div>
          <div className="p-4">
            <div className="text-xs text-slate-500 mb-1">Composio managed auth</div>
            <div className="text-sm font-semibold text-slate-900">{guide.composioManagedAuth}</div>
          </div>
        </div>

        <div className="border-t border-slate-200 p-5 space-y-3 text-sm">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-medium text-slate-500">Developer portal</span>
            <a
              href={guide.developerPortalUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-xs font-mono text-blue-700 hover:underline break-all"
            >
              {guide.developerPortalUrl}
              <ExternalLink className="w-3 h-3 shrink-0" />
            </a>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-medium text-slate-500">Callback URL</span>
            <div className="flex items-center gap-2 max-w-full">
              <code className="text-xs font-mono bg-slate-100 text-slate-800 px-2.5 py-1 rounded border border-slate-200 truncate max-w-[240px] sm:max-w-md">
                {guide.composioCallbackUrl}
              </code>
              <button
                onClick={() => copyText(guide.composioCallbackUrl, 'callback')}
                className="p-1.5 rounded border border-slate-200 hover:bg-slate-50 text-slate-600"
                title="Copy callback URL"
              >
                {copiedId === 'callback' ? (
                  <Check className="w-3.5 h-3.5 text-emerald-600" />
                ) : (
                  <Copy className="w-3.5 h-3.5" />
                )}
              </button>
            </div>
          </div>

          <div className="bg-blue-50/60 border border-blue-100 rounded-lg p-3 text-xs text-slate-700 leading-relaxed">
            <span className="font-semibold text-blue-900">Dev vs. prod: </span>
            {guide.composioManagedNote}
          </div>
        </div>
      </div>

      {/* Prerequisites */}
      <section className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm mb-6">
        <h2 className="text-sm font-semibold text-slate-900 mb-3">Prerequisites</h2>
        <ul className="space-y-2 text-sm text-slate-700 list-disc pl-5">
          {guide.prerequisites.map((item, idx) => (
            <li key={idx}>{item}</li>
          ))}
        </ul>
      </section>

      {/* Agent vs Human Split */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
        <div className="bg-blue-50/40 border border-blue-200/80 rounded-xl p-5">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-blue-800 mb-3">
            Agent can handle
          </h2>
          <ul className="space-y-2 text-sm text-slate-700 list-disc pl-4">
            {guide.agentCanDo.map((item, idx) => (
              <li key={idx}>{item}</li>
            ))}
          </ul>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-600 mb-3">
            You need to do
          </h2>
          <ul className="space-y-2 text-sm text-slate-700 list-disc pl-4">
            {guide.humanMustDo.map((item, idx) => (
              <li key={idx}>{item}</li>
            ))}
          </ul>
        </div>
      </section>

      {/* Setup Steps */}
      <section className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm mb-6">
        <h2 className="text-sm font-semibold text-slate-900 mb-5">Setup & approval steps</h2>
        <div className="space-y-6">
          {guide.steps.map((step) => (
            <div key={step.stepNumber} className="border-l-2 border-blue-200 pl-5">
              <div className="flex flex-wrap items-center gap-2 mb-1.5">
                <span className="text-xs font-mono font-semibold text-blue-600">0{step.stepNumber}</span>
                <h3 className="text-sm sm:text-base font-semibold text-slate-900">{step.title}</h3>
                <span
                  className={`text-[11px] font-medium px-2 py-0.5 rounded border ${
                    OWNER_TAG[step.owner] || OWNER_TAG.Shared
                  }`}
                >
                  {step.owner} · {step.estimatedMinutes}
                </span>
              </div>

              <p className="text-sm text-slate-700 leading-relaxed mb-3">{step.instructions}</p>

              {step.fieldsToFill && step.fieldsToFill.length > 0 && (
                <div className="bg-slate-50 border border-slate-200 rounded-lg divide-y divide-slate-200 mb-3 text-xs">
                  {step.fieldsToFill.map((field, fIdx) => (
                    <div key={fIdx} className="px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2">
                      <span className="font-medium text-slate-500">{field.label}</span>
                      <div className="flex items-center gap-1.5">
                        <code className="font-mono text-slate-900 break-all">{field.value}</code>
                        {field.copyable && (
                          <button
                            onClick={() => copyText(field.value, `field-${step.stepNumber}-${fIdx}`)}
                            className="p-1 rounded border border-slate-200 bg-white hover:bg-slate-100 text-slate-600"
                          >
                            {copiedId === `field-${step.stepNumber}-${fIdx}` ? (
                              <Check className="w-3 h-3 text-emerald-600" />
                            ) : (
                              <Copy className="w-3 h-3" />
                            )}
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {step.codeSnippet && (
                <div className="rounded-lg overflow-hidden border border-slate-200 mb-3">
                  <div className="flex items-center justify-between bg-slate-100 text-slate-700 px-3.5 py-2 text-xs font-mono border-b border-slate-200">
                    <span>{step.codeSnippet.title}</span>
                    <button
                      onClick={() => copyText(step.codeSnippet!.code, `code-${step.stepNumber}`)}
                      className="inline-flex items-center gap-1 text-slate-600 hover:text-blue-700"
                    >
                      {copiedId === `code-${step.stepNumber}` ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-emerald-600" /> Copied
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" /> Copy
                        </>
                      )}
                    </button>
                  </div>
                  <pre className="bg-slate-900 text-slate-100 p-4 text-xs font-mono overflow-x-auto leading-relaxed">
                    <code>{step.codeSnippet.code}</code>
                  </pre>
                </div>
              )}

              {step.tip && (
                <p className="text-xs text-amber-900 bg-amber-50 border border-amber-200/80 rounded-lg px-3.5 py-2">
                  <span className="font-semibold">Note: </span>
                  {step.tip}
                </p>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* Nuances & Blockers */}
      <section className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm mb-6">
        <h2 className="text-sm font-semibold text-slate-900 mb-3">Requirements & gotchas</h2>
        <ul className="space-y-2 text-sm text-slate-700 list-disc pl-5 mb-6">
          {guide.keyNuances.map((nuance, idx) => (
            <li key={idx}>{nuance}</li>
          ))}
        </ul>

        <h2 className="text-sm font-semibold text-slate-900 mb-3">If you hit a blocker</h2>
        <div className="space-y-3">
          {guide.blockers.map((b, idx) => (
            <div key={idx} className="border border-slate-200 border-l-4 border-l-rose-400 rounded-lg p-4 bg-slate-50/50">
              <div className="text-sm font-semibold text-slate-900 mb-1">{b.blocker}</div>
              <div className="text-xs text-slate-500 mb-1.5">Symptom: {b.symptom}</div>
              <div className="text-sm text-slate-700">
                <span className="font-medium text-emerald-700">Fix: </span>
                {b.fix}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Verification & Sources */}
      <section className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm">
        <h2 className="text-sm font-semibold text-slate-900 mb-4">Verification & sources</h2>
        <div className="space-y-4 text-sm">
          <div className="border-l-2 border-emerald-500 pl-3.5">
            <div className="text-xs font-semibold uppercase tracking-wider text-emerald-700 mb-1">
              What was tested
            </div>
            <ul className="space-y-1 text-slate-700 list-disc pl-4">
              {guide.provenance.tested.map((t, idx) => (
                <li key={idx}>{t}</li>
              ))}
            </ul>
          </div>

          <div className="border-l-2 border-blue-500 pl-3.5">
            <div className="text-xs font-semibold uppercase tracking-wider text-blue-700 mb-1">
              Official sources
            </div>
            <ul className="space-y-1 list-disc pl-4">
              {guide.provenance.sourceBacked.map((s, idx) => (
                <li key={idx}>
                  <a
                    href={s.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-blue-700 hover:underline break-words"
                  >
                    {s.title}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div className="border-l-2 border-amber-500 pl-3.5">
            <div className="text-xs font-semibold uppercase tracking-wider text-amber-700 mb-1">
              What remains uncertain
            </div>
            <ul className="space-y-1 text-slate-700 list-disc pl-4">
              {guide.provenance.uncertain.map((u, idx) => (
                <li key={idx}>{u}</li>
              ))}
            </ul>
          </div>
        </div>
      </section>
    </article>
  );
}
