"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import {
  ArrowUpRight,
  BriefcaseBusiness,
  Bus,
  Cpu,
  Handshake,
  Landmark,
  MapPin,
  Search,
  SearchX,
  Truck,
  Utensils,
  Wrench,
  type LucideIcon,
} from "lucide-react";
import { experienceBands, jobDomains, jobTypes, labelFor, type JobDomain } from "@/content/job-options";
import type { JobPost } from "@/lib/careers/jobs";
import { cn } from "@/lib/utils";

const DOMAIN_ICON: Partial<Record<JobDomain, LucideIcon>> = {
  engineering: Wrench,
  technology: Cpu,
  driver: Bus,
  "supply-chain": Truck,
  sales: Handshake,
  finance: Landmark,
  hospitality: Utensils,
};

type Filters = { query: string; city: string; experience: string; jobType: string; domain: string };
const EMPTY: Filters = { query: "", city: "", experience: "", jobType: "", domain: "" };

const selectClass =
  "mt-1.5 block h-11 w-full rounded-xl border border-line bg-white px-3 text-[0.95rem] text-ink transition-colors focus:border-brand-600 focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2";

function matches(job: JobPost, f: Filters) {
  if (f.city && job.city !== f.city) return false;
  if (f.experience && job.experience !== f.experience) return false;
  if (f.jobType && job.jobType !== f.jobType) return false;
  if (f.domain && job.domain !== f.domain) return false;
  const words = f.query.toLowerCase().split(/\s+/).filter(Boolean);
  if (words.length === 0) return true;
  const haystack = [
    job.title,
    job.summary,
    job.location,
    labelFor(jobDomains, job.domain),
    labelFor(jobTypes, job.jobType),
    labelFor(experienceBands, job.experience),
    ...job.details.flatMap((block) => [block.heading, ...block.items]),
    ...job.facts.map((fact) => `${fact.label} ${fact.value}`),
  ]
    .join(" ")
    .toLowerCase();
  return words.every((word) => haystack.includes(word));
}

function FilterSelect({
  id,
  label,
  value,
  onChange,
  options,
  allLabel,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: { value: string; label: string }[];
  allLabel: string;
}) {
  return (
    <div>
      <label htmlFor={id} className="text-sm font-medium text-muted">
        {label}
      </label>
      <select id={id} value={value} onChange={(event) => onChange(event.target.value)} className={selectClass}>
        <option value="">{allLabel}</option>
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </div>
  );
}

function JobCard({ job }: { job: JobPost }) {
  const Icon = DOMAIN_ICON[job.domain] ?? BriefcaseBusiness;
  const chips = [labelFor(jobTypes, job.jobType), job.experience ? labelFor(experienceBands, job.experience) : "", labelFor(jobDomains, job.domain)].filter(Boolean);

  return (
    <li>
      <Link
        href={`/careers/${job.slug}/`}
        className="group flex items-start gap-4 rounded-3xl border border-line bg-white p-5 transition-[border-color,box-shadow] duration-300 hover:border-brand-600/30 hover:shadow-[0_20px_44px_-26px_rgb(42_13_16/0.45)] focus-visible:rounded-3xl md:gap-5 md:p-6"
      >
        <span aria-hidden className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-brand-50 text-brand-600 transition-colors duration-300 group-hover:bg-brand-600 group-hover:text-white">
          <Icon className="size-5" strokeWidth={1.75} />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block font-display text-lg leading-snug font-semibold text-balance md:text-xl">{job.title}</span>
          <span className="mt-1.5 inline-flex items-center gap-1 text-sm text-muted">
            <MapPin aria-hidden className="size-3.5" />
            {job.location}
          </span>
          <span className="mt-3 block max-w-[65ch] leading-relaxed text-ink/80">{job.summary}</span>
          <span className="mt-4 flex flex-wrap gap-2">
            {chips.map((chip) => (
              <span key={chip} className="rounded-full bg-black/[0.05] px-3 py-1 text-sm text-ink/80">
                {chip}
              </span>
            ))}
          </span>
        </span>
        <span className="mt-1 hidden shrink-0 items-center gap-1 text-sm font-semibold text-brand-700 sm:inline-flex">
          View and apply
          <ArrowUpRight aria-hidden className="size-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
        </span>
        <ArrowUpRight aria-hidden className="mt-1 size-5 shrink-0 text-brand-600 sm:hidden" />
      </Link>
    </li>
  );
}

export function JobBoard({ jobs, email }: { jobs: JobPost[]; email: string }) {
  const [filters, setFilters] = useState<Filters>(EMPTY);
  const set = (key: keyof Filters) => (value: string) => setFilters((current) => ({ ...current, [key]: value }));

  // Only offer choices that at least one open job has, so no filter ever leads to an empty list by itself.
  const cities = useMemo(() => [...new Set(jobs.map((job) => job.city))].sort().map((city) => ({ value: city, label: city })), [jobs]);
  const presentDomains = useMemo(() => jobDomains.filter((d) => jobs.some((job) => job.domain === d.value)), [jobs]);
  const presentTypes = useMemo(() => jobTypes.filter((t) => jobs.some((job) => job.jobType === t.value)), [jobs]);
  const presentExperience = useMemo(() => experienceBands.filter((e) => jobs.some((job) => job.experience === e.value)), [jobs]);

  const visible = useMemo(() => jobs.filter((job) => matches(job, filters)), [jobs, filters]);
  const filtered = JSON.stringify(filters) !== JSON.stringify(EMPTY);

  return (
    <section id="openings" aria-labelledby="openings-title" className="content-py scroll-mt-28">
      <div className="container-page">
        <h2 id="openings-title" className="font-display text-h2 font-semibold tracking-[-0.03em]">
          Current openings
        </h2>

        {jobs.length === 0 ? (
          <div className="mt-8 rounded-3xl border border-line bg-white p-8">
            <p className="text-lg font-medium">There are no openings listed right now.</p>
            <p className="mt-2 text-muted">
              We are always glad to hear from talented people. Email your CV to{" "}
              <a href={`mailto:${email}`} className="font-medium text-brand-700 underline underline-offset-4">
                {email}
              </a>
              .
            </p>
          </div>
        ) : (
          <>
            <form role="search" aria-label="Search and filter jobs" onSubmit={(event) => event.preventDefault()} className="mt-7 rounded-3xl border border-line bg-white p-4 sm:p-5">
              <label htmlFor="job-search" className="text-sm font-medium text-muted">
                Search jobs
              </label>
              <div className="relative mt-1.5">
                <Search aria-hidden className="pointer-events-none absolute top-1/2 left-4 size-5 -translate-y-1/2 text-muted" />
                <input
                  id="job-search"
                  type="search"
                  value={filters.query}
                  onChange={(event) => set("query")(event.target.value)}
                  placeholder="Job title or keyword, for example accounts or driver"
                  autoComplete="off"
                  className="block h-12 w-full rounded-xl border border-line bg-white pr-4 pl-12 text-base text-ink placeholder:text-muted/70 transition-colors focus:border-brand-600 focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2"
                />
              </div>

              <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <FilterSelect id="filter-location" label="Location" value={filters.city} onChange={set("city")} options={cities} allLabel="All locations" />
                <FilterSelect id="filter-experience" label="Experience" value={filters.experience} onChange={set("experience")} options={[...presentExperience]} allLabel="Any experience" />
                <FilterSelect id="filter-type" label="Job type" value={filters.jobType} onChange={set("jobType")} options={[...presentTypes]} allLabel="All job types" />
                <FilterSelect id="filter-domain" label="Domain" value={filters.domain} onChange={set("domain")} options={[...presentDomains]} allLabel="All domains" />
              </div>
            </form>

            <div className="mt-5 flex items-center justify-between gap-4">
              <p role="status" className="text-sm text-muted">
                Showing {visible.length} of {jobs.length} {jobs.length === 1 ? "role" : "roles"}
              </p>
              {filtered && (
                <button type="button" onClick={() => setFilters(EMPTY)} className="text-sm font-semibold text-brand-700 underline underline-offset-4">
                  Clear search and filters
                </button>
              )}
            </div>

            {visible.length === 0 ? (
              <div className="mt-4 rounded-3xl border border-dashed border-ink/20 p-8 text-center">
                <SearchX aria-hidden className="mx-auto size-8 text-brand-600" strokeWidth={1.5} />
                <p className="mt-4 text-lg font-medium">No roles match your search.</p>
                <button
                  type="button"
                  onClick={() => setFilters(EMPTY)}
                  className="mt-4 inline-flex h-11 items-center rounded-full border border-ink/15 px-5 font-medium transition-colors duration-200 hover:border-ink/40 hover:bg-white focus-visible:rounded-full"
                >
                  Show all roles
                </button>
              </div>
            ) : (
              <ul className={cn("mt-4 space-y-3")}>
                {visible.map((job) => (
                  <JobCard key={job.slug} job={job} />
                ))}
              </ul>
            )}

            <div className="mt-6 rounded-3xl border border-dashed border-ink/20 p-6 md:p-8">
              <h3 className="font-display text-xl font-semibold">Not seeing your role?</h3>
              <p className="mt-1.5 max-w-[52ch] text-ink/80">
                We are always glad to hear from talented people. Email your CV to{" "}
                <a href={`mailto:${email}`} className="font-medium text-brand-700 underline underline-offset-4">
                  {email}
                </a>
                .
              </p>
            </div>
          </>
        )}
      </div>
    </section>
  );
}
