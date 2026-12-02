// Legal pages are plain data so the wording can change without touching
// layout code. Wrap a phrase in **double asterisks** to bold it.

export type LegalBlock =
  | { type: "p"; text: string }
  | { type: "list"; items: string[] };

export interface LegalSubsection {
  id: string;
  title: string;
  blocks: LegalBlock[];
}

export interface LegalSection {
  id: string;
  title: string;
  blocks?: LegalBlock[];
  subsections?: LegalSubsection[];
}

export interface LegalDocument {
  title: string;
  /** ISO date (YYYY-MM-DD) the current version takes effect. */
  effectiveDate: string;
  intro: string[];
  sections: LegalSection[];
}
