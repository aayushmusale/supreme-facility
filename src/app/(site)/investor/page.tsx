import type { ReactNode } from "react";
import { Mail, Phone } from "lucide-react";
import { DocumentLibrary } from "@/components/investor/document-library";
import { InvestorChips, InvestorRail } from "@/components/investor/section-nav";
import { SimpleDocList } from "@/components/investor/simple-doc-list";
import { PageHero } from "@/components/page/page-hero";
import {
  allInvestorYears,
  boardOfDirectors,
  committees,
  csrParagraphs,
  investorCategories,
  investorContacts,
  ipoDocs,
  materialContractDocs,
  policyDocs,
} from "@/content/investor";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Investor Relations",
  description:
    "Investor Relations for Supreme Facility Management Limited: IPO documents, policies, financials, annual reports, board composition and regulatory disclosures.",
  path: "/investor/",
});

const sectionHeading = "font-display text-[clamp(1.75rem,3vw,2.4rem)] leading-[1.1] font-semibold tracking-[-0.03em] text-balance";

/** One section of the page: heading, optional one-line intro, then the content. Sections are separated by a hairline. */
function Section({ id, title, intro, children }: { id: string; title: string; intro?: string; children: ReactNode }) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className="scroll-mt-28 py-12 first:pt-0 last:pb-0 md:py-16 md:first:pt-0">
      <h2 id={`${id}-title`} className={sectionHeading}>
        {title}
      </h2>
      {intro && <p className="mt-3 max-w-[65ch] text-pretty text-muted">{intro}</p>}
      <div className="mt-8">{children}</div>
    </section>
  );
}

function ContactCard({ contact }: { contact: { heading: string; name: string; role?: string; contactPerson?: string; phone: string; email: string } }) {
  return (
    <div className="rounded-2xl border border-line bg-white p-6">
      <p className="text-sm font-medium text-muted">{contact.heading}</p>
      <p className="mt-2 font-display text-xl font-semibold">{contact.name}</p>
      {contact.role && <p className="mt-1 text-ink">{contact.role}</p>}
      {contact.contactPerson && <p className="mt-1 text-ink">{contact.contactPerson}</p>}
      <div className="mt-4 space-y-2 text-[0.95rem]">
        <a href={`tel:${contact.phone.replaceAll(" ", "")}`} className="flex items-center gap-2 hover:text-brand-700">
          <Phone aria-hidden className="size-4 text-brand-700" />
          {contact.phone}
        </a>
        <a href={`mailto:${contact.email}`} className="flex items-center gap-2 break-all hover:text-brand-700">
          <Mail aria-hidden className="size-4 shrink-0 text-brand-700" />
          {contact.email}
        </a>
      </div>
    </div>
  );
}

export default function InvestorPage() {
  return (
    <main id="main-content">
      <PageHero
        breadcrumbs={[{ label: "Investor Relations", href: "/investor/" }]}
        title="Investor Relations"
        lead="Transparent, accurate information for shareholders, analysts and other stakeholders."
        showActions={false}
      />
      <InvestorChips />

      <div className="container-page py-12 md:py-16 lg:grid lg:grid-cols-[15rem_minmax(0,1fr)] lg:gap-14">
        <aside className="hidden lg:block">
          <InvestorRail contactEmail={investorContacts.companySecretary.email} />
        </aside>

        <div className="min-w-0 divide-y divide-line">
          <Section id="ipo" title="Initial Public Offer">
            <SimpleDocList docs={ipoDocs} />
          </Section>

          <Section id="policies" title="Policies">
            <SimpleDocList docs={policyDocs} />
          </Section>

          <Section
            id="investor-contacts"
            title="Investor Contacts"
            intro="The same contacts handle grievance redressal under Regulation 46 of the SEBI (LODR) Regulations."
          >
            <div className="grid grid-cols-[minmax(0,1fr)] gap-4 sm:grid-cols-2">
              <ContactCard contact={investorContacts.companySecretary} />
              <ContactCard contact={investorContacts.registrar} />
            </div>
          </Section>

          <Section id="board" title="Board of Directors and Committees">
            <h3 className="font-display text-xl font-semibold">Board of Directors</h3>
            <ul className="mt-4 divide-y divide-line overflow-hidden rounded-2xl border border-line bg-white">
              {boardOfDirectors.map((member) => (
                <li
                  key={member.din}
                  className="grid gap-x-6 gap-y-0.5 px-4 py-3.5 sm:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)_7rem] sm:items-baseline sm:px-5"
                >
                  <p className="font-medium">{member.name}</p>
                  <p className="text-ink">{member.designation}</p>
                  <p className="text-sm text-muted tabular-nums sm:text-right">DIN {member.din}</p>
                </li>
              ))}
            </ul>

            <h3 className="mt-12 font-display text-xl font-semibold">Committees</h3>
            <div className="mt-4 grid grid-cols-[minmax(0,1fr)] gap-4 xl:grid-cols-2">
              {committees.map((committee) => (
                <div key={committee.name} className="overflow-hidden rounded-2xl border border-line bg-white">
                  <h4 className="border-b border-line px-4 py-3 font-display font-semibold sm:px-5">{committee.name}</h4>
                  <ul className="divide-y divide-line">
                    {committee.members.map((member) => (
                      <li key={member.name} className="px-4 py-3 sm:px-5">
                        <p className="font-medium">{member.name}</p>
                        <p className="text-sm text-muted">
                          {[member.designation, member.category].filter(Boolean).join(" · ")}
                        </p>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>

            <h3 className="mt-12 font-display text-xl font-semibold">Material Contract</h3>
            <div className="mt-4">
              <SimpleDocList docs={materialContractDocs} />
            </div>
          </Section>

          <Section id="documents" title="Financials and regulatory disclosures" intro="Open a category to see its documents, or filter by category and year to find a specific filing.">
            <DocumentLibrary categories={investorCategories} years={allInvestorYears} />
          </Section>

          <Section id="csr" title="Corporate Social Responsibility">
            <div className="max-w-[68ch] space-y-4 leading-relaxed text-ink">
              {csrParagraphs.map((paragraph) => (
                <p key={paragraph.slice(0, 40)}>{paragraph}</p>
              ))}
            </div>
          </Section>
        </div>
      </div>
    </main>
  );
}
