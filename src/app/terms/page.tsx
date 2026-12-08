import { FileText } from "lucide-react";

export const metadata = {
  title: "Terms of Service — Wildlife Atlas",
  description: "Terms and conditions of use for Wildlife Atlas.",
};

export default function TermsPage() {
  return (
    <div className="py-16 px-4 sm:px-6 lg:px-8 max-w-4xl mx-auto">
      <div className="mb-12">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-forest-500/10 text-forest-600 dark:text-forest-400 text-xs font-semibold uppercase tracking-wider mb-3">
          <FileText className="w-4 h-4" />
          <span>Legal Agreement</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-foreground">
          Terms of Service
        </h1>
        <p className="text-xs text-[var(--muted)] mt-1">Effective Date: November 2026</p>
      </div>

      <div className="p-8 rounded-3xl border bg-[var(--card-bg)] border-[var(--card-border)] space-y-6 text-sm text-[var(--muted)] leading-relaxed">
        <section><h2 className="text-base font-bold text-foreground mb-2">Use of the service</h2><p>Wildlife Atlas provides species discovery tools and links to external biodiversity data. Source coverage and records may be incomplete or updated over time.</p></section>
        <section><h2 className="text-base font-bold text-foreground mb-2">Academic and educational citation</h2><p>When reusing information from external sources, follow the the current source attribution and licensing requirements. Cite the relevant dataset or source record where available.</p></section>
        <section><h2 className="text-base font-bold text-foreground mb-2">Biological completeness</h2><p>Wildlife Atlas does not claim to document every known animal species. Taxonomic backbones and occurrence records have gaps and can change as scientific knowledge develops.</p></section>
      </div>
    </div>
  );
}

