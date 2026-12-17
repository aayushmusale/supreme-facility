import { Download } from "lucide-react";
import type { InvestorDoc } from "@/content/investor";
import { cn } from "@/lib/utils";

/** A series such as "FY 2022-2023" or "2025": short, undated labels read best as a compact row of links. */
function isSeries(docs: InvestorDoc[]) {
  return docs.length > 0 && docs.every((doc) => !doc.date && doc.title.length <= 16);
}

const focusRing = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600";

/**
 * A list of downloadable documents. Named or dated filings are rows (title, date underneath, download icon);
 * year series are chips. `flat` drops the outer border so the list can sit inside a panel that already has one.
 */
export function DocList({ docs, flat = false }: { docs: InvestorDoc[]; flat?: boolean }) {
  if (isSeries(docs)) {
    return (
      <ul className="flex flex-wrap gap-2">
        {docs.map((doc, index) => (
          <li key={`${doc.href}-${index}`}>
            <a
              href={doc.href}
              target="_blank"
              rel="noopener noreferrer"
              className={cn(
                "group inline-flex h-11 items-center gap-2 rounded-full border border-line bg-white px-4 text-[0.95rem] font-medium tabular-nums transition-colors hover:border-brand-600 hover:text-brand-700",
                focusRing,
              )}
            >
              {doc.title}
              <Download aria-hidden className="size-4 text-muted transition-colors group-hover:text-brand-700" />
              <span className="sr-only"> (opens in a new tab)</span>
            </a>
          </li>
        ))}
      </ul>
    );
  }

  return (
    <ul className={cn("divide-y divide-line", !flat && "overflow-hidden rounded-2xl border border-line bg-white")}>
      {docs.map((doc, index) => (
        <li key={`${doc.href}-${index}`}>
          <a
            href={doc.href}
            target="_blank"
            rel="noopener noreferrer"
            className={cn(
              "group flex items-center justify-between gap-4 px-1 py-3.5 transition-colors hover:text-brand-700",
              !flat && "px-4 hover:bg-brand-50 sm:px-5",
              focusRing,
            )}
          >
            <span className="min-w-0">
              <span className="block font-medium text-pretty">{doc.title}</span>
              {doc.date && <span className="mt-0.5 block text-sm text-muted">{doc.date}</span>}
            </span>
            <Download aria-hidden className="size-4 shrink-0 text-muted transition-colors group-hover:text-brand-700" />
            <span className="sr-only"> (opens in a new tab)</span>
          </a>
        </li>
      ))}
    </ul>
  );
}
