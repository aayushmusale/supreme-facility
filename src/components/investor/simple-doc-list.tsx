import type { InvestorDoc } from "@/content/investor";
import { DocList } from "./doc-list";

/** A short, unfiltered list of documents, for small sections like IPO, Policies and Material Contracts. */
export function SimpleDocList({ docs }: { docs: InvestorDoc[] }) {
  return <DocList docs={docs} />;
}
