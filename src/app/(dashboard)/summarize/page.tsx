"use client";

import { useState } from "react";
import { streamText } from "@/lib/stream";

export default function SummarizePage() {
  const [text, setText] = useState("");
  const [output, setOutput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit() {
    if (!text.trim() || loading) return;
    setOutput("");
    setError(null);
    setLoading(true);
    try {
      await streamText(
        "/api/generate",
        { task: "summarize", input: { text } },
        (chunk) => setOutput((prev) => prev + chunk)
      );
    } catch (e) {
      setError(e instanceof Error ? e.message : "エラーが発生しました");
    } finally {
      setLoading(false);
    }
  }

  return (
    <article>
      <header>
        <div className="smallcaps mb-4">No.&thinsp;I &nbsp;·&nbsp; Summary</div>
        <h2 className="text-[3.6rem] leading-[1.05] font-bold text-ink mb-3">
          要約
        </h2>
        <p className="font-display italic text-2xl text-muted">
          On the art of distillation.
        </p>
        <div className="rule-thin mt-9 mb-9" />
      </header>

      <p className="font-display italic text-[1.15rem] text-ink-soft leading-relaxed mb-14 max-w-[34rem]">
        貼り付けられたテキストの本旨を、三〜五文に編み直してお渡しします。
        <span className="text-wine ml-1">※</span>
      </p>

      <section className="mb-12">
        <div className="smallcaps mb-3">§ &nbsp;入力テキスト</div>
        <textarea
          id="input-text"
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="ここに長文を貼り付けてください……"
          className="w-full h-60 px-4 py-4 border-0 border-b border-ink/30 bg-paper-deep/30 text-[0.95rem] leading-[2] focus:outline-none focus:border-wine resize-y disabled:opacity-50 transition-colors font-serif-jp placeholder:italic placeholder:text-muted/60"
          disabled={loading}
        />

        <div className="mt-6 flex items-baseline gap-5">
          <button
            onClick={handleSubmit}
            disabled={loading || !text.trim()}
            className="inline-flex items-baseline gap-2 px-6 py-3 bg-ink text-paper text-[0.78rem] tracking-[0.25em] uppercase font-medium disabled:opacity-30 hover:bg-wine transition-colors"
          >
            {loading ? "Distilling…" : "要約する"}
            <span className="font-display italic text-base normal-case tracking-normal">
              ↪
            </span>
          </button>
          {text.trim() && !loading && (
            <span className="font-display italic text-sm text-muted">
              {text.length.toLocaleString()} 字
            </span>
          )}
        </div>
      </section>

      {error && (
        <div className="mt-6 pl-4 border-l-2 border-wine bg-wine/5 py-3 pr-4 text-wine text-sm">
          <span className="font-display italic mr-2">Errata.</span>
          {error}
        </div>
      )}

      {(output || loading) && (
        <section className="mt-16 ease-up">
          <div className="smallcaps mb-5">§ &nbsp;Result</div>
          <div className="text-[1.02rem] leading-[2.05] text-ink whitespace-pre-wrap font-serif-jp">
            {output}
            {loading && <span className="stream-cursor" />}
          </div>
        </section>
      )}
    </article>
  );
}
