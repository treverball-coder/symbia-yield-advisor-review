"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";

type NavItem = { code: string; label: string; href?: string; disabled?: boolean };

const sections: { title: string; defaultOpen: boolean; items: NavItem[] }[] = [
  {
    title: "Explorer",
    defaultOpen: true,
    items: [
      { code: "00", label: "Logic Explorer", href: "/" },
      { code: "01", label: "How Yield Works", href: "/how-yield-works" },
      { code: "02", label: "Pathway Map", href: "/pathway-map" },
      { code: "03", label: "Scenario Yield", href: "/scenario-comparison" },
      { code: "04", label: "Retained Timeline", href: "/yield-curve" }
    ]
  },
  {
    title: "Review",
    defaultOpen: false,
    items: [
      { code: "05", label: "Uncertainty", href: "/uncertainty-sensitivity" },
      { code: "06", label: "Assumption Ledger", href: "/assumption-trace" },
      { code: "07", label: "Validation Limits", href: "/validation-limits" }
    ]
  },
  { title: "Packet", defaultOpen: false, items: [{ code: "08", label: "Reviewer Packet", href: "/reviewer-packet" }] }
];

function RailLink({ item, pathname }: { item: NavItem; pathname: string }) {
  const active = item.href === "/" ? pathname === "/" : Boolean(item.href && pathname.startsWith(item.href));
  const className = [
    "group flex items-center gap-3 border-l-2 px-3 py-2.5 text-sm transition",
    active
      ? "border-[#4F63FF] bg-sy-surface2 text-sy-text"
      : item.disabled
        ? "border-transparent text-sy-faint"
        : "border-transparent text-sy-muted hover:border-sy-borderStrong hover:bg-sy-surface2 hover:text-sy-text"
  ].join(" ");
  const content = <><span className="font-mono text-[11px] uppercase tracking-[0.14em] opacity-70">{item.code}</span><span className="font-medium">{item.label}</span></>;
  if (item.disabled || !item.href) return <div className={className}>{content}</div>;
  return <Link className={className} href={item.href}>{content}</Link>;
}

function RailSection({ section, pathname }: { section: (typeof sections)[number]; pathname: string }) {
  const [open, setOpen] = useState(section.defaultOpen);
  return (
    <section className="border-t border-sy-border pt-4 first:border-t-0 first:pt-0">
      <button type="button" onClick={() => setOpen((current) => !current)} className="mb-2 flex w-full items-center justify-between px-3 font-mono text-[11px] uppercase tracking-[0.16em] text-sy-faint hover:text-sy-text">
        <span>{section.title}</span><span>{open ? "−" : "+"}</span>
      </button>
      {open ? <div className="space-y-0.5">{section.items.map((item) => <RailLink key={`${item.code}-${item.label}`} item={item} pathname={pathname} />)}</div> : null}
    </section>
  );
}

export function LeftRail() {
  const pathname = usePathname();
  return (
    <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 border-r border-sy-border bg-white lg:block">
      <div className="flex h-full flex-col">
        <div className="px-5 py-6">
          <p className="text-lg font-semibold tracking-tight text-sy-text">Symbia Yield</p>
          <p className="mt-1 text-sm text-sy-muted">Dynamic Sandbox</p>
        </div>
        <nav className="flex-1 space-y-6 overflow-y-auto px-3 py-5" aria-label="Symbia Yield navigation">{sections.map((section) => <RailSection key={section.title} section={section} pathname={pathname} />)}</nav>
        <div className="px-5 py-4 text-[11px] leading-5 text-sy-faint"><p>Demo sandbox only · local calculation · no live customer data · not pilot-calibrated.</p></div>
      </div>
    </aside>
  );
}
