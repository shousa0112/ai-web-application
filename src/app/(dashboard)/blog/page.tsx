"use client";

import { useState } from "react";
import { streamText } from "@/lib/stream";

export default function BlogPage() {
  const [theme, setTheme] = useState("");
  const [keywords, setKeywords] = useState("");
  const [outline, setOutline] = useState("");
  const [article, setArticle] = useState("");
  const [loadingOutline, setLoadingOutline] = useState(false);
  const [loadingArticle, setLoadingArticle] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleGenerateOutline() {
    if (!theme.trim() || !keywords.trim() || loadingOutline) return;
    setOutline("");
    setArticle("");
    setError(null);
    setLoadingOutline(true);
    try {
      await streamText(
        "/api/generate",
        {
          task: "blog",
          input: { stage: "outline", theme, keywords },
        },
        (chunk) => setOutline((prev) => prev + chunk)
      );
    } catch (e) {
      setError(e instanceof Error ? e.message : "エラーが発生しました");
    } finally {
      setLoadingOutline(false);
    }
  }

  async function handleGenerateArticle() {
    if (!outline.trim() || loadingArticle) return;
    setArticle("");
    setError(null);
    setLoadingArticle(true);
    try {
      await streamText(
        "/api/generate",
        {
          task: "blog",
          input: { stage: "article", theme, keywords, outline },
        },
        (chunk) => setArticle((prev) => prev + chunk)
      );
    } catch (e) {
      setError(e instanceof Error ? e.message : "エラーが発生しました");
    } finally {
      setLoadingArticle(false);
    }
  }

  const busy = loadingOutline || loadingArticle;
  const canGenerateOutline = !!theme.trim() && !!keywords.trim() && !busy;
  const canGenerateArticle = !!outline.trim() && !busy;

  return (
    <article>
      <header>
        <div className="smallcaps mb-4">
          No.&thinsp;III &nbsp;·&nbsp; Editorial
        </div>
        <h2 className="text-[3.6rem] leading-[1.05] font-bold text-ink mb-3">
          ブログ執筆
        </h2>
        <p className="font-display italic text-2xl text-muted">
          From outline to essay, in two acts.
        </p>
        <div className="rule-thin mt-9 mb-9" />
      </header>

      <p className="font-display italic text-[1.15rem] text-ink-soft leading-relaxed mb-14 max-w-[34rem]">
        まずは骨格を、それから肉付けを。構成案を編んだ上で必要なら筆を入れ、本文へと進みます。
        <span className="text-wine ml-1">※</span>
      </p>

      {/* Act I — theme & keywords */}
      <section className="mb-10">
        <ActHeader numeral="Act I." caption="主題と語彙" />

        <div className="space-y-9">
          <Field label="§ テーマ" hint="Subject">
            <input
              type="text"
              value={theme}
              onChange={(e) => setTheme(e.target.value)}
              placeholder="例: 在宅ワークで生産性を上げるコツ"
              className="w-full px-4 py-3 border-0 border-b border-ink/30 bg-transparent text-[0.95rem] focus:outline-none focus:border-wine disabled:opacity-50 transition-colors font-serif-jp placeholder:italic placeholder:text-muted/60"
              disabled={busy}
            />
          </Field>

          <Field label="§ キーワード" hint="Keywords, comma-separated">
            <input
              type="text"
              value={keywords}
              onChange={(e) => setKeywords(e.target.value)}
              placeholder="例: ポモドーロ, 集中力, 環境づくり"
              className="w-full px-4 py-3 border-0 border-b border-ink/30 bg-transparent text-[0.95rem] focus:outline-none focus:border-wine disabled:opacity-50 transition-colors font-serif-jp placeholder:italic placeholder:text-muted/60"
              disabled={busy}
            />
          </Field>
        </div>

        <button
          onClick={handleGenerateOutline}
          disabled={!canGenerateOutline}
          className="mt-7 inline-flex items-baseline gap-2 px-6 py-3 bg-ink text-paper text-[0.78rem] tracking-[0.25em] uppercase font-medium disabled:opacity-30 hover:bg-wine transition-colors"
        >
          {loadingOutline ? "Drafting…" : "構成案を編む"}
          <span className="font-display italic text-base normal-case tracking-normal">
            ↪
          </span>
        </button>
      </section>

      {/* Act II — outline */}
      {(outline || loadingOutline) && (
        <section className="mt-20 pt-12 border-t border-ink/15 ease-up">
          <ActHeader numeral="Act II." caption="骨格の調整" />

          <div className="flex items-baseline justify-between mb-3">
            <span className="smallcaps">§ 構成案</span>
            {!loadingOutline && outline && (
              <span className="font-display italic text-xs text-muted/70">
                必要なら、ここで手を入れてください
              </span>
            )}
          </div>
          <textarea
            value={outline}
            onChange={(e) => setOutline(e.target.value)}
            className="w-full h-[22rem] px-4 py-4 border border-ink/20 bg-paper-deep/30 text-[0.88rem] leading-[1.85] font-mono whitespace-pre-wrap focus:outline-none focus:border-wine resize-y disabled:opacity-50 transition-colors"
            disabled={busy}
          />

          <button
            onClick={handleGenerateArticle}
            disabled={!canGenerateArticle}
            className="mt-7 inline-flex items-baseline gap-2 px-6 py-3 bg-ink text-paper text-[0.78rem] tracking-[0.25em] uppercase font-medium disabled:opacity-30 hover:bg-wine transition-colors"
          >
            {loadingArticle ? "Composing…" : "本文を綴る"}
            <span className="font-display italic text-base normal-case tracking-normal">
              ↪
            </span>
          </button>
        </section>
      )}

      {error && (
        <div className="mt-6 pl-4 border-l-2 border-wine bg-wine/5 py-3 pr-4 text-wine text-sm">
          <span className="font-display italic mr-2">Errata.</span>
          {error}
        </div>
      )}

      {/* Coda — finished article */}
      {(article || loadingArticle) && (
        <section className="mt-20 pt-12 border-t border-ink/15 ease-up">
          <ActHeader numeral="Coda." caption="本文" />
          <div className="text-[1.02rem] leading-[2.05] text-ink whitespace-pre-wrap font-serif-jp">
            {article}
            {loadingArticle && <span className="stream-cursor" />}
          </div>
        </section>
      )}
    </article>
  );
}

function ActHeader({ numeral, caption }: { numeral: string; caption: string }) {
  return (
    <div className="flex items-baseline gap-4 mb-7">
      <span className="font-display italic text-[1.6rem] text-wine leading-none">
        {numeral}
      </span>
      <span className="smallcaps">{caption}</span>
      <div className="flex-1 rule-thin" />
    </div>
  );
}

function Field({
  label,
  hint,
  children,
}: {
  label: string;
  hint: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <div className="flex items-baseline justify-between mb-3">
        <span className="smallcaps">{label}</span>
        <span className="font-display italic text-xs text-muted/70">
          {hint}
        </span>
      </div>
      {children}
    </div>
  );
}
