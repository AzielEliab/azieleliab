/** Machine citation, markdown negotiation, TDM reservation, and hub health.
 * Additive discovery only. No visible chrome. Author: Aziel Eliab.
 */
import citationCff from "../CITATION.cff";
import {
  AUTHOR,
  CANON_ORIGIN,
  LICENSE,
  PAID_SATELLITE,
  PERSON_ID,
  RUNTIME_LOCAL,
  RUNTIME_VERSION,
  SITE,
} from "./copy.js";
import { SITEMAP_LASTMOD_FLOOR } from "./seo.js";

export const CITATION_CFF_PATH = "/CITATION.cff";
export const CITE_BIB_PATH = "/cite.bib";
export const CITE_CSL_PATH = "/cite.csl.json";
export const INDEX_MD_PATH = "/index.md";
export const TDMREP_PATH = "/.well-known/tdmrep.json";
export const HEALTH_PATH = "/v1/health";
export const HEALTH_ALIAS_PATH = "/health";

/** Repo CITATION.cff bytes. Not a second written copy. */
export function citationCffText() {
  return typeof citationCff === "string" ? citationCff : String(citationCff ?? "");
}

/** Highwire citation_date. Identity-lock floor, not an invented DOI date. */
export function citationDateHighwire() {
  return SITEMAP_LASTMOD_FLOOR.replace(/-/g, "/");
}

function esc(value) {
  return String(value).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
}

/** Invisible Highwire + Dublin Core tags. Same on every real HTML document. */
export function citationMetaTags() {
  const title = SITE;
  const author = AUTHOR;
  const url = CANON_ORIGIN + "/";
  return [
    '<meta name="citation_title" content="' + esc(title) + '">',
    '<meta name="citation_author" content="' + esc(author) + '">',
    '<meta name="citation_public_url" content="' + esc(url) + '">',
    '<meta name="citation_date" content="' + esc(citationDateHighwire()) + '">',
    '<meta name="DC.title" content="' + esc(title) + '">',
    '<meta name="DC.creator" content="' + esc(author) + '">',
    '<meta name="DC.identifier" content="' + esc(PERSON_ID) + '">',
    '<meta name="DC.rights" content="' + esc(LICENSE) + '">',
  ].join("\n");
}

/**
 * Markdown wins only when its q is strictly above text/html and application/xhtml+xml.
 * A tie stays HTML so a browser Accept list is unchanged. Absent Accept stays HTML.
 */
export function prefersMarkdown(accept) {
  const header = String(accept || "");
  if (!header.trim()) return false;
  let markdown = 0;
  let html = 0;
  for (const part of header.split(",")) {
    const bits = part
      .split(";")
      .map((s) => s.trim())
      .filter(Boolean);
    if (!bits.length) continue;
    const type = bits[0].toLowerCase();
    let q = 1;
    for (const bit of bits.slice(1)) {
      const match = /^q\s*=\s*([0-9.]+)$/i.exec(bit);
      if (!match) continue;
      const n = Number(match[1]);
      if (Number.isFinite(n)) q = Math.min(1, Math.max(0, n));
    }
    if (type === "text/markdown") markdown = Math.max(markdown, q);
    else if (type === "text/html" || type === "application/xhtml+xml") html = Math.max(html, q);
  }
  return markdown > 0 && markdown > html;
}

function bibLiteral(value) {
  return "{" + String(value).replace(/[{}]/g, "") + "}";
}

/** BibTeX from cite.json identity fields. DOI stays absent. */
export function citeBib(cite) {
  const author = (cite && cite.author) || AUTHOR;
  const title = (cite && cite.title) || SITE;
  const url = (cite && (cite.canonical || cite.site)) || CANON_ORIGIN + "/";
  const rights = (cite && cite.license) || LICENSE;
  const person = (cite && cite.person_id) || PERSON_ID;
  const day = SITEMAP_LASTMOD_FLOOR;
  const [year, month] = day.split("-");
  const note = "Person @id " + person + ". Identity-lock floor " + day + ". DOI none.";
  return [
    "@misc{azieleliab,",
    "  author = " + bibLiteral(author) + ",",
    "  title = " + bibLiteral(title) + ",",
    "  year = {" + year + "},",
    "  month = {" + month + "},",
    "  url = {" + url + "},",
    "  howpublished = {" + url + "},",
    "  note = " + bibLiteral(note).replace(/#/g, "\\#") + ",",
    "  rights = " + bibLiteral(rights) + ",",
    "  language = {en}",
    "}",
    "",
  ].join("\n");
}

/** CSL-JSON array. issued is the identity-lock floor. No DOI key. */
export function citeCsl(cite) {
  const author = (cite && cite.author) || AUTHOR;
  const title = (cite && cite.title) || SITE;
  const url = (cite && (cite.canonical || cite.site)) || CANON_ORIGIN + "/";
  const rights = (cite && cite.license) || LICENSE;
  const person = (cite && cite.person_id) || PERSON_ID;
  const [year, month, day] = SITEMAP_LASTMOD_FLOOR.split("-").map((n) => Number(n));
  const item = {
    id: person,
    type: "webpage",
    title,
    author: [{ literal: author }],
    URL: url,
    rights,
    language: "en",
    issued: { "date-parts": [[year, month, day]] },
    note: "Identity-lock floor " + SITEMAP_LASTMOD_FLOOR + ". Not a DOI. doi null. Person @id " + person + ".",
  };
  return JSON.stringify([item], null, 1) + "\n";
}

export function tdmRepBody() {
  return '[{"location":"/","tdm-reservation":0}]\n';
}

/**
 * Read-only hub health. ok means this Worker answered.
 * live stays false: this object is not a product-live claim.
 */
export function healthDoc() {
  return {
    ok: true,
    service: "azieleliab-com",
    author: AUTHOR,
    identity: AUTHOR,
    person_id: PERSON_ID,
    canonical: CANON_ORIGIN + "/",
    read_only: true,
    spend: "ZERO SPEND",
    paid_satellite: PAID_SATELLITE,
    cap7_is_icann: false,
    cap7_public_icann: false,
    decryption_complete: false,
    mesh_tld: ".az",
    public_name: ".aziel",
    mesh_tld_note: ".az is mesh-only. Public names use .aziel.",
    doi: null,
    cid: null,
    signed: false,
    live: false,
    runtime_version_cite: RUNTIME_VERSION,
    runtime_health: RUNTIME_LOCAL + "/v1/health",
    note: "Hub read-only health. ok means this Worker answered. live stays false so this stamp is not a product-live claim.",
  };
}
