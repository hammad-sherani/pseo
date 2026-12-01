// Copy without an API key: `export` writes briefs for the pages waiting for
// copy, a person or a Claude Code session fills in each draft, and `import`
// runs every draft through the same review as `generate` (number guard,
// duplicate check, quality gate) before saving it.
import type { PageSpec } from "../../src/lib/content";
import { avoidList, copyQueue, Editorial, factsFor, GENERATE_SYSTEM, review, siblingsFor } from "./generate";
import type { PipelineState } from "./types";

export interface Brief {
  slug: string;
  keyword: string;
  cluster: string;
  /** Everything the copy may rely on; figures outside it are rejected on import. */
  facts: ReturnType<typeof factsFor>;
  /** Sibling intros to take a different angle from. */
  avoid: string[];
  /** Why the last draft was rejected, when re-exporting a failed page. */
  previousProblems?: string;
  draft: Editorial;
}

export interface BriefsFile {
  instructions: string;
  pages: Brief[];
}

const FILL_IN = `Fill in each page's "draft": intro (40–80 words), howTo (3–5 steps), faq (3–5 questions with answers). Leave a draft's intro empty to skip that page; import ignores it and the page stays queued.`;

export function exportBriefs(state: PipelineState, existing: PageSpec[], limit?: number): BriefsFile {
  return {
    instructions: `${GENERATE_SYSTEM}\n\n${FILL_IN}`,
    pages: copyQueue(state, limit).map((spec) => ({
      slug: spec.slug,
      keyword: spec.keyword,
      cluster: spec.cluster,
      facts: factsFor(spec),
      avoid: avoidList(siblingsFor(state, existing, spec)),
      ...(spec.error ? { previousProblems: spec.error } : {}),
      draft: { intro: "", howTo: [], faq: [] },
    })),
  };
}

export interface ImportResult {
  slug: string;
  outcome: "generated" | "failed" | "skipped";
  detail: string;
}

/** Reviews each filled-in draft in file order and records it on the page. */
export function importDrafts(state: PipelineState, existing: PageSpec[], file: BriefsFile): ImportResult[] {
  const results: ImportResult[] = [];
  for (const brief of file.pages) {
    if (!brief.draft?.intro?.trim()) continue;
    const spec = state.specs.find((s) => s.slug === brief.slug);
    if (!spec || (spec.status !== "approved" && spec.status !== "failed")) {
      results.push({ slug: brief.slug, outcome: "skipped", detail: spec ? `page is ${spec.status}, not waiting for copy` : "no such page in the pipeline" });
      continue;
    }
    const parsed = Editorial.safeParse(brief.draft);
    const verdict = parsed.success ? review(spec, parsed.data, siblingsFor(state, existing, spec)) : null;
    if (parsed.success && verdict!.ok) {
      Object.assign(spec, { editorial: parsed.data, status: "generated", generatedAt: new Date().toISOString() });
      delete spec.error;
      results.push({ slug: spec.slug, outcome: "generated", detail: `score ${verdict!.score}` });
    } else {
      const error = parsed.success ? verdict!.problems.join(" ") : `Draft is malformed: ${parsed.error.issues.map((i) => `${i.path.join(".")} ${i.message}`).join("; ")}`;
      Object.assign(spec, { status: "failed", error });
      results.push({ slug: spec.slug, outcome: "failed", detail: error });
    }
  }
  return results;
}
