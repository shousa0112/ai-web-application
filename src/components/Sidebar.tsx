"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const navItems = [
  {
    href: "/summarize",
    roman: "I",
    label: "要約",
    subtitle: "Summary",
    description: "テキストの要点を蒸留する",
  },
  {
    href: "/email",
    roman: "II",
    label: "メール作成",
    subtitle: "Correspondence",
    description: "礼節と用件を、文体に乗せて",
  },
  {
    href: "/blog",
    roman: "III",
    label: "ブログ執筆",
    subtitle: "Editorial",
    description: "構想から本文へ、二段に編む",
  },
];

export function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="w-[19rem] border-r border-ink/15 px-9 py-12 flex flex-col shrink-0 bg-paper relative">
      {/* Masthead */}
      <div className="mb-10">
        <div className="smallcaps mb-4">Vol. I — MMXXVI</div>
        <h1 className="font-display italic text-[2.1rem] leading-[1] text-ink tracking-tight">
          The
          <br />
          Writing
          <br />
          Companion
        </h1>
        <div className="mt-4 text-[0.7rem] tracking-[0.35em] uppercase text-muted">
          AI ライティング
        </div>
      </div>

      <div className="rule-thin mb-7" />

      <div className="smallcaps mb-5">Contents</div>

      <nav className="flex flex-col">
        {navItems.map((item) => {
          const active = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              className="group relative block py-4 transition-colors"
            >
              {active && (
                <span className="absolute -left-3 top-[1.15rem] text-wine text-base leading-none select-none">
                  ❦
                </span>
              )}
              <div className="flex items-baseline gap-3">
                <span
                  className={`font-display italic text-[0.95rem] leading-none ${
                    active ? "text-wine" : "text-muted"
                  }`}
                >
                  No.&thinsp;{item.roman}
                </span>
                <span
                  className={`text-[1.05rem] font-medium leading-none transition-colors ${
                    active
                      ? "text-ink"
                      : "text-ink-soft group-hover:text-ink"
                  }`}
                >
                  {item.label}
                </span>
              </div>
              <div className="font-display italic text-[0.78rem] text-muted/80 mt-1.5 ml-[3.6rem] tracking-wide">
                {item.subtitle}
              </div>
              <div className="text-[0.74rem] text-muted/70 mt-0.5 ml-[3.6rem] leading-snug">
                {item.description}
              </div>
              {active && (
                <span className="absolute left-[3.6rem] -bottom-px h-px w-10 bg-wine" />
              )}
            </Link>
          );
        })}
      </nav>

      {/* Colophon */}
      <div className="mt-auto pt-10">
        <div className="rule-thin mb-4" />
        <p className="text-[0.7rem] tracking-wide text-muted leading-relaxed">
          Composed with{" "}
          <span className="font-display italic text-ink-soft">Claude</span>.
          <br />
          A small private press, in the year MMXXVI.
        </p>
      </div>
    </aside>
  );
}
