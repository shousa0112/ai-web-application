"use client";

import { useState } from "react";
import { streamText } from "@/lib/stream";

const TONE_OPTIONS = [
  { value: "フォーマル", label: "フォーマル", italic: "Formal" },
  { value: "カジュアル", label: "カジュアル", italic: "Familiar" },
  { value: "お詫び", label: "お詫び", italic: "Contrition" },
  { value: "依頼", label: "依頼", italic: "Petition" },
  { value: "お礼", label: "お礼", italic: "Gratitude" },
];

export default function EmailPage() {
  const [recipient, setRecipient] = useState("");
  const [purpose, setPurpose] = useState("");
  const [tone, setTone] = useState(TONE_OPTIONS[0].value);
  const [output, setOutput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit() {
    if (!recipient.trim() || !purpose.trim() || loading) return;
    setOutput("");
    setError(null);
    setLoading(true);
    try {
      await streamText(
        "/api/generate",
        { task: "email", input: { recipient, purpose, tone } },
        (chunk) => setOutput((prev) => prev + chunk)
      );
    } catch (e) {
      setError(e instanceof Error ? e.message : "エラーが発生しました");
    } finally {
      setLoading(false);
    }
  }

  const canSubmit = !!recipient.trim() && !!purpose.trim() && !loading;

  return (
    <article>
      <header>
        <div className="smallcaps mb-4">
          No.&thinsp;II &nbsp;·&nbsp; Correspondence
        </div>
        <h2 className="text-[3.6rem] leading-[1.05] font-bold text-ink mb-3">
          メール作成
        </h2>
        <p className="font-display italic text-2xl text-muted">
          On the keeping of correspondence.
        </p>
        <div className="rule-thin mt-9 mb-9" />
      </header>

      <p className="font-display italic text-[1.15rem] text-ink-soft leading-relaxed mb-14 max-w-[34rem]">
        宛先・用件・文体をお預けくだされば、しかるべき礼を備えた一通を綴ります。
        <span className="text-wine ml-1">※</span>
      </p>

      <section className="mb-10 space-y-9">
        <Field label="§ 宛先" hint="Addressee">
          <input
            type="text"
            value={recipient}
            onChange={(e) => setRecipient(e.target.value)}
            placeholder="山田部長 / 〇〇株式会社 採用ご担当者様"
            className="w-full px-4 py-3 border-0 border-b border-ink/30 bg-transparent text-[0.95rem] focus:outline-none focus:border-wine disabled:opacity-50 transition-colors font-serif-jp placeholder:italic placeholder:text-muted/60"
            disabled={loading}
          />
        </Field>

        <Field label="§ 用件" hint="The Matter at Hand">
          <textarea
            value={purpose}
            onChange={(e) => setPurpose(e.target.value)}
            placeholder="例: 来週月曜10時の打ち合わせを、翌日の同時刻に振り替えたい"
            className="w-full h-36 px-4 py-3 border-0 border-b border-ink/30 bg-paper-deep/30 text-[0.95rem] leading-[1.9] focus:outline-none focus:border-wine resize-y disabled:opacity-50 transition-colors font-serif-jp placeholder:italic placeholder:text-muted/60"
            disabled={loading}
          />
        </Field>

        <Field label="§ 文体" hint="Register">
          <div className="flex flex-wrap gap-2 pt-1">
            {TONE_OPTIONS.map((opt) => {
              const active = tone === opt.value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => setTone(opt.value)}
                  disabled={loading}
                  className={`px-4 py-2 text-sm transition-all border ${
                    active
                      ? "bg-ink text-paper border-ink"
                      : "border-ink/20 hover:border-ink text-ink-soft hover:text-ink bg-paper-deep/20"
                  } disabled:opacity-50`}
                >
                  <span className="mr-2">{opt.label}</span>
                  <span className="font-display italic text-[0.72rem] opacity-70">
                    {opt.italic}
                  </span>
                </button>
              );
            })}
          </div>
        </Field>
      </section>

      <button
        onClick={handleSubmit}
        disabled={!canSubmit}
        className="inline-flex items-baseline gap-2 px-6 py-3 bg-ink text-paper text-[0.78rem] tracking-[0.25em] uppercase font-medium disabled:opacity-30 hover:bg-wine transition-colors"
      >
        {loading ? "Composing…" : "メールを作成"}
        <span className="font-display italic text-base normal-case tracking-normal">
          ↪
        </span>
      </button>

      {error && (
        <div className="mt-6 pl-4 border-l-2 border-wine bg-wine/5 py-3 pr-4 text-wine text-sm">
          <span className="font-display italic mr-2">Errata.</span>
          {error}
        </div>
      )}

      {(output || loading) && (
        <section className="mt-16 ease-up">
          <div className="smallcaps mb-5">§ &nbsp;Letter</div>
          <div className="border border-ink/15 bg-paper-deep/30 px-8 py-7 shadow-[2px_3px_0_rgba(26,24,20,0.06)]">
            <pre className="font-mono text-[0.9rem] leading-[1.95] whitespace-pre-wrap text-ink-soft m-0">
              {output}
              {loading && <span className="stream-cursor" />}
            </pre>
          </div>
        </section>
      )}
    </article>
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
