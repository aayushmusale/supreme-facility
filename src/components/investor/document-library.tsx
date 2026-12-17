"use client";

import { useMemo, useState } from "react";
import { ChevronDown } from "lucide-react";
import type { InvestorCategory } from "@/content/investor";
import { cn } from "@/lib/utils";
import { DocList } from "./doc-list";

const ALL = "all";

const countDocs = (category: InvestorCategory) => category.groups.reduce((total, group) => total + group.docs.length, 0);

/**
 * Category + year filter over a fixed set of documents. Each category is a collapsible row with its document
 * count, so the whole library can be scanned at a glance and opened where needed. Choosing a category or
 * a year opens every matching category. No network calls.
 */
export function DocumentLibrary({ categories, years }: { categories: InvestorCategory[]; years: number[] }) {
  const [categoryId, setCategoryId] = useState<string>(ALL);
  const [year, setYear] = useState<string>(ALL);
  const [open, setOpen] = useState<Set<string>>(() => new Set());

  const filtering = categoryId !== ALL || year !== ALL;

  const visible = useMemo(() => {
    const byCategory = categoryId === ALL ? categories : categories.filter((category) => category.id === categoryId);
    if (year === ALL) return byCategory;
    return byCategory
      .map((category) => ({
        ...category,
        groups: category.groups
          .map((group) => ({ ...group, docs: group.docs.filter((doc) => doc.year === Number(year)) }))
          .filter((group) => group.docs.length > 0),
      }))
      .filter((category) => category.groups.length > 0);
  }, [categories, categoryId, year]);

  const isOpen = (id: string) => filtering || open.has(id);
  const allOpen = visible.length > 0 && visible.every((category) => open.has(category.id));

  const toggle = (id: string) =>
    setOpen((previous) => {
      const next = new Set(previous);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });

  const selectClass =
    "h-11 w-full min-w-0 rounded-xl border border-line bg-white px-3 text-[0.95rem] focus:border-brand-600 focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600";

  return (
    <div>
      <div className="flex flex-wrap items-center gap-3 max-sm:flex-col max-sm:items-stretch">
        <label className="flex min-w-0 items-center gap-2 max-sm:w-full">
          <span className="shrink-0 text-sm font-medium text-muted">Category</span>
          <select value={categoryId} onChange={(event) => setCategoryId(event.target.value)} className={selectClass}>
            <option value={ALL}>All categories</option>
            {categories.map((category) => (
              <option key={category.id} value={category.id}>
                {category.label}
              </option>
            ))}
          </select>
        </label>
        <label className="flex min-w-0 items-center gap-2 max-sm:w-full">
          <span className="shrink-0 text-sm font-medium text-muted">Year</span>
          <select value={year} onChange={(event) => setYear(event.target.value)} className={selectClass}>
            <option value={ALL}>All years</option>
            {years.map((y) => (
              <option key={y} value={y}>
                {y}
              </option>
            ))}
          </select>
        </label>
        {filtering ? (
          <button
            type="button"
            onClick={() => {
              setCategoryId(ALL);
              setYear(ALL);
            }}
            className="h-11 rounded-xl px-3 text-sm font-medium text-brand-700 underline-offset-4 hover:underline sm:ml-auto"
          >
            Clear filters
          </button>
        ) : (
          <button
            type="button"
            onClick={() => setOpen(allOpen ? new Set() : new Set(visible.map((category) => category.id)))}
            className="h-11 rounded-xl px-3 text-sm font-medium text-brand-700 underline-offset-4 hover:underline sm:ml-auto"
          >
            {allOpen ? "Collapse all" : "Expand all"}
          </button>
        )}
      </div>

      {visible.length === 0 ? (
        <p className="mt-8 text-muted">No documents match that filter.</p>
      ) : (
        <div className="mt-6 divide-y divide-line overflow-hidden rounded-2xl border border-line bg-white">
          {visible.map((category) => {
            const expanded = isOpen(category.id);
            const total = countDocs(category);
            return (
              <section key={category.id}>
                <h3>
                  <button
                    type="button"
                    id={`${category.id}-button`}
                    aria-expanded={expanded}
                    aria-controls={`${category.id}-panel`}
                    onClick={() => toggle(category.id)}
                    className="flex w-full items-center justify-between gap-4 px-4 py-4 text-left transition-colors hover:bg-brand-50 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-brand-600 sm:px-5"
                  >
                    <span className="font-display text-lg font-semibold text-balance">{category.label}</span>
                    <span className="flex shrink-0 items-center gap-3 text-sm text-muted">
                      <span className="tabular-nums">
                        {total} {total === 1 ? "document" : "documents"}
                      </span>
                      <ChevronDown aria-hidden className={cn("size-5 transition-transform duration-200", expanded && "rotate-180")} />
                    </span>
                  </button>
                </h3>
                <div
                  id={`${category.id}-panel`}
                  role="region"
                  aria-labelledby={`${category.id}-button`}
                  hidden={!expanded}
                  className="space-y-6 border-t border-line px-4 pt-5 pb-6 sm:px-5"
                >
                  {category.groups.map((group, index) => (
                    <div key={group.heading ?? index}>
                      {group.heading && <p className="mb-3 font-medium text-ink">{group.heading}</p>}
                      <DocList docs={group.docs} flat />
                    </div>
                  ))}
                </div>
              </section>
            );
          })}
        </div>
      )}
    </div>
  );
}
