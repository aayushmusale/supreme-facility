/**
 * Fixed choices for job posts. Shared by the CMS (dropdowns HR picks from), the careers filters and the
 * application checks, so a value typed in the CMS can never fall out of step with the filter on the site.
 * HR owns these lists: to add a domain or job type, add one line here.
 */

export const jobDomains = [
  { value: "engineering", label: "Engineering" },
  { value: "technology", label: "Technology" },
  { value: "operations", label: "Operations" },
  { value: "driver", label: "Drivers and transport" },
  { value: "supply-chain", label: "Supply chain" },
  { value: "sales", label: "Sales and business development" },
  { value: "finance", label: "Finance and accounts" },
  { value: "hospitality", label: "Hospitality and food services" },
  { value: "hr-admin", label: "HR and administration" },
  { value: "other", label: "Other" },
] as const;

export const jobTypes = [
  { value: "full-time", label: "Full time" },
  { value: "part-time", label: "Part time" },
  { value: "contract", label: "Contract" },
  { value: "internship", label: "Internship" },
] as const;

export const experienceBands = [
  { value: "fresher", label: "Fresher (0 to 1 year)" },
  { value: "1-3", label: "1 to 3 years" },
  { value: "3-5", label: "3 to 5 years" },
  { value: "5-10", label: "5 to 10 years" },
  { value: "10+", label: "10+ years" },
] as const;

export type JobDomain = (typeof jobDomains)[number]["value"];
export type JobType = (typeof jobTypes)[number]["value"];
export type ExperienceBand = (typeof experienceBands)[number]["value"];

export const labelFor = (list: readonly { value: string; label: string }[], value?: string | null) =>
  list.find((item) => item.value === value)?.label ?? value ?? "";

/** Resume rules, enforced by the form and again on the server. Vercel rejects request bodies over 4.5 MB. */
export const resumeRules = {
  maxBytes: 4 * 1024 * 1024,
  extensions: [".pdf", ".doc", ".docx"],
  mimeTypes: [
    "application/pdf",
    "application/msword",
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  ],
} as const;
