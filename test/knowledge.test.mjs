import { readFileSync } from "node:fs";
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import worker from "../src/index.js";
import { filmTheaterHtml } from "../src/film.js";
import { pageHtml, whoHtml } from "../src/page.js";
import { atomXml, FEED_IDENTITY_LOCK, FEED_UPDATED, feedJson } from "../src/feeds.js";
import {
  citationCffText,
  citationDateHighwire,
  citationMetaTags,
  citeBib,
  citeCsl,
  healthDoc,
  prefersMarkdown,
} from "../src/knowledge.js";
import { rssItems, rssXml } from "../src/rss.js";
import { KNOWLEDGE_ACCESS_AGENTS, SITEMAP_LASTMOD_FLOOR, citeDoc, robotsTxt } from "../src/seo.js";
import { AUTHOR, CANON_ORIGIN, LICENSE, PERSON_ID } from "../src/copy.js";

const read = (rel) => readFileSync(new URL("../" + rel, import.meta.url), "utf8");

function isolatedEnv() {
  return { VIEWS: { get: async () => null, put: async () => {} } };
}

async function fetchPath(path, init = {}) {
  return worker.fetch(new Request("https://www.azieleliab.com" + path, init), isolatedEnv());
}

function headOf(html) {
  return String(html).split(/<body[\s>]/i)[0];
}

function bodyOf(html) {
  const parts = String(html).split(/<body[\s>]/i);
  return parts.length > 1 ? parts.slice(1).join("<body") : "";
}

describe("knowledge access", () => {
  it("serves the repo CITATION.cff bytes", async () => {
    const file = read("CITATION.cff");
    assert.equal(citationCffText(), file);
    const res = await fetchPath("/CITATION.cff");
    assert.equal(res.status, 200);
    assert.match(res.headers.get("content-type"), /^text\/yaml/);
    assert.equal(await res.text(), file);
    assert.equal(file.includes("title: azieleliab.com"), true);
    const head = await fetchPath("/CITATION.cff", { method: "HEAD" });
    assert.equal(head.status, 200);
    assert.equal(await head.text(), "");
  });

  it("puts invisible citation meta in HTML heads", () => {
    const tags = citationMetaTags();
    assert.equal(citationDateHighwire(), "2026/10/02");
    assert.equal(SITEMAP_LASTMOD_FLOOR, "2026-10-02");
    assert.match(tags, /name="citation_title" content="Aziel Eliab"/);
    assert.match(tags, /name="citation_author" content="Aziel Eliab"/);
    assert.match(tags, /name="citation_public_url" content="https:\/\/www\.azieleliab\.com\/"/);
    assert.match(tags, /name="citation_date" content="2026\/10\/02"/);
    assert.match(tags, /name="DC\.title" content="Aziel Eliab"/);
    assert.match(tags, /name="DC\.creator" content="Aziel Eliab"/);
    assert.match(tags, /name="DC\.identifier" content="https:\/\/www\.azieleliab\.com\/#aziel"/);
    assert.match(tags, /name="DC\.rights" content="Apache-2\.0"/);
    for (const html of [filmTheaterHtml(), pageHtml(), whoHtml()]) {
      const head = headOf(html);
      const body = bodyOf(html);
      assert.ok(head.includes(tags), "head");
      assert.equal(body.includes('name="citation_title"'), false);
      assert.equal(body.includes('name="DC.identifier"'), false);
      assert.ok(head.includes('rel="alternate" type="application/atom+xml"'));
      assert.ok(head.includes('rel="alternate" type="application/feed+json"'));
      assert.ok(head.includes('rel="alternate" type="text/markdown" href="' + CANON_ORIGIN + '/index.md"'));
      assert.equal(body.includes("/atom.xml"), false);
      assert.equal(body.includes("/feed.json"), false);
      assert.equal(body.includes("/index.md"), false);
    }
  });

  it("exports cite.bib and cite.csl.json from cite.json identity fields", () => {
    const cite = citeDoc();
    assert.equal(cite.author, AUTHOR);
    assert.equal(cite.person_id, PERSON_ID);
    assert.equal(cite.doi, null);
    assert.equal(cite.license, LICENSE);
    const bib = citeBib(cite);
    assert.match(bib, /^@misc\{azieleliab,/);
    assert.ok(bib.includes("author = {Aziel Eliab}"));
    assert.ok(bib.includes("title = {Aziel Eliab}"));
    assert.ok(bib.includes("url = {https://www.azieleliab.com/}"));
    assert.ok(bib.includes("year = {2026}"));
    assert.ok(bib.includes("https://www.azieleliab.com/\\#aziel"));
    assert.ok(bib.includes("rights = {Apache-2.0}"));
    assert.equal(bib.includes("10.5281"), false);
    assert.equal(bib.includes("doi.org"), false);
    const csl = JSON.parse(citeCsl(cite));
    assert.equal(csl.length, 1);
    assert.equal(csl[0].id, PERSON_ID);
    assert.equal(csl[0].type, "webpage");
    assert.equal(csl[0].title, "Aziel Eliab");
    assert.deepEqual(csl[0].author, [{ literal: "Aziel Eliab" }]);
    assert.equal(csl[0].URL, CANON_ORIGIN + "/");
    assert.equal(csl[0].rights, "Apache-2.0");
    assert.deepEqual(csl[0].issued, { "date-parts": [[2026, 10, 2]] });
    assert.equal("DOI" in csl[0], false);
    assert.equal(JSON.stringify(csl).includes("10.5281"), false);
  });

  it("serves citation exports, feeds, tdmrep, and markdown", async () => {
    const bib = await fetchPath("/cite.bib");
    assert.equal(bib.status, 200);
    assert.match(bib.headers.get("content-type"), /application\/x-bibtex/);
    assert.match(await bib.text(), /@misc\{azieleliab,/);

    const csl = await fetchPath("/cite.csl.json");
    assert.equal(csl.status, 200);
    assert.match(csl.headers.get("content-type"), /application\/vnd\.citationstyles\.csl\+json/);
    const cslBody = await csl.json();
    assert.equal(cslBody[0].id, PERSON_ID);

    const items = rssItems();
    const atom = atomXml();
    assert.equal(atom.includes("<pubDate>"), false);
    assert.equal(atom.includes("azieleliab.com."), false);
    assert.equal(FEED_UPDATED, FEED_IDENTITY_LOCK + "T00:00:00Z");
    assert.equal(FEED_IDENTITY_LOCK, SITEMAP_LASTMOD_FLOOR);
    const updated = atom.match(/<updated>[^<]+<\/updated>/g) || [];
    assert.equal(updated.length, items.length + 1);
    for (const stamp of updated) assert.equal(stamp, "<updated>" + FEED_UPDATED + "</updated>");
    for (const item of items) {
      assert.ok(atom.includes("<title>" + item.title.replace(/&/g, "&amp;") + "</title>") || atom.includes("<title>" + item.title + "</title>"));
      assert.ok(atom.includes(item.link));
    }
    const atomRes = await fetchPath("/atom.xml");
    assert.equal(atomRes.status, 200);
    assert.match(atomRes.headers.get("content-type"), /application\/atom\+xml/);
    assert.equal(await atomRes.text(), atom);
    assert.equal(rssXml().includes("<pubDate>"), false);

    const feed = feedJson();
    assert.equal(feed.items.length, items.length);
    assert.deepEqual(
      feed.items.map((row) => row.url),
      items.map((row) => row.link),
    );
    assert.equal(feed.items.some((row) => "date_published" in row || "date_modified" in row), false);
    const feedRes = await fetchPath("/feed.json");
    assert.equal(feedRes.status, 200);
    assert.match(feedRes.headers.get("content-type"), /application\/feed\+json/);
    const servedFeed = await feedRes.json();
    assert.equal(servedFeed.feed_url, CANON_ORIGIN + "/feed.json");
    assert.deepEqual(
      servedFeed.items.map((row) => row.id),
      items.map((row) => row.guid || row.link),
    );

    const tdm = await fetchPath("/.well-known/tdmrep.json");
    assert.equal(tdm.status, 200);
    assert.equal(tdm.headers.get("content-type"), "application/tdmrep+json");
    assert.deepEqual(await tdm.json(), [{ location: "/", "tdm-reservation": 0 }]);

    const md = await fetchPath("/index.md");
    const llms = await fetchPath("/llms.txt");
    assert.equal(md.status, 200);
    assert.match(md.headers.get("content-type"), /text\/markdown/);
    const mdBody = await md.text();
    assert.equal(mdBody, await llms.text());
    assert.equal(mdBody.includes("Author: " + AUTHOR), true);
  });

  it("negotiates text/markdown on / and answers OPTIONS", async () => {
    assert.equal(prefersMarkdown(""), false);
    assert.equal(prefersMarkdown("text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8"), false);
    assert.equal(prefersMarkdown("text/markdown, text/html"), false);
    assert.equal(prefersMarkdown("text/markdown"), true);
    assert.equal(prefersMarkdown("text/markdown, text/html;q=0.9"), true);
    assert.equal(prefersMarkdown("text/markdown;q=0"), false);

    const html = await fetchPath("/");
    assert.equal(html.status, 200);
    assert.match(html.headers.get("content-type"), /text\/html/);
    assert.equal(html.headers.get("vary"), "Accept");
    assert.match(await html.text(), /<html/i);

    const md = await fetchPath("/", { headers: { accept: "text/markdown" } });
    assert.equal(md.status, 200);
    assert.match(md.headers.get("content-type"), /text\/markdown/);
    assert.equal(md.headers.get("vary"), "Accept");
    const mdBody = await md.text();
    assert.equal(mdBody.startsWith("# "), true);
    assert.equal(mdBody, await (await fetchPath("/index.md")).text());
    const headMd = await fetchPath("/", { method: "HEAD", headers: { accept: "text/markdown" } });
    assert.equal(headMd.status, 200);
    assert.match(headMd.headers.get("content-type"), /text\/markdown/);
    assert.equal(await headMd.text(), "");

    const tied = await fetchPath("/", { headers: { accept: "text/markdown, text/html" } });
    assert.match(tied.headers.get("content-type"), /text\/html/);

    const opt = await fetchPath("/", { method: "OPTIONS" });
    assert.equal(opt.status, 204);
    assert.equal(opt.headers.get("allow"), "GET, HEAD, OPTIONS");
    assert.equal(await opt.text(), "");
    const post = await fetchPath("/", { method: "POST" });
    assert.equal(post.status, 405);
    assert.equal(post.headers.get("allow"), "GET, HEAD, OPTIONS");
  });

  it("appends archiver and academic Allow groups and never Disallow", () => {
    const robots = robotsTxt();
    assert.match(robots, /Content-Signal: search=yes, ai-input=yes, ai-train=yes/);
    assert.doesNotMatch(robots, /Disallow:/);
    for (const agent of KNOWLEDGE_ACCESS_AGENTS) {
      assert.match(robots, new RegExp("User-agent: " + agent.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "\\nAllow: /"));
    }
    for (const path of [
      "/CITATION.cff",
      "/cite.bib",
      "/cite.csl.json",
      "/atom.xml",
      "/feed.json",
      "/index.md",
      "/.well-known/tdmrep.json",
      "/v1/health",
      "/health",
    ]) {
      assert.match(robots, new RegExp("^Allow: " + path.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "$", "m"));
    }
  });

  it("serves honest read-only health and leaves security.txt absent", async () => {
    const doc = healthDoc();
    assert.equal(doc.ok, true);
    assert.equal(doc.author, "Aziel Eliab");
    assert.equal(doc.identity, "Aziel Eliab");
    assert.equal(doc.person_id, "https://www.azieleliab.com/#aziel");
    assert.equal(doc.spend, "ZERO SPEND");
    assert.equal(doc.paid_satellite, "HELD");
    assert.equal(doc.cap7_is_icann, false);
    assert.equal(doc.cap7_public_icann, false);
    assert.equal(doc.decryption_complete, false);
    assert.equal(doc.mesh_tld, ".az");
    assert.equal(doc.public_name, ".aziel");
    assert.equal(doc.doi, null);
    assert.equal(doc.cid, null);
    assert.equal(doc.signed, false);
    assert.equal(doc.live, false);
    const raw = JSON.stringify(doc);
    assert.equal(raw.includes("Indiana"), false);
    assert.equal(raw.includes("Indianapolis"), false);
    assert.equal(raw.includes("dual-lattice"), false);
    assert.equal(raw.includes("immutable"), false);
    assert.equal(raw.includes('"live":true'), false);
    assert.doesNotMatch(raw, /"status"\s*:\s*"LIVE"/);
    for (const path of ["/v1/health", "/health"]) {
      const res = await fetchPath(path);
      assert.equal(res.status, 200, path);
      assert.match(res.headers.get("content-type"), /application\/json/);
      assert.deepEqual(await res.json(), doc);
      const opt = await fetchPath(path, { method: "OPTIONS" });
      assert.equal(opt.status, 204, path);
      const post = await fetchPath(path, { method: "POST" });
      assert.equal(post.status, 405, path);
    }
    const security = await fetchPath("/.well-known/security.txt");
    assert.equal(security.status, 404);
  });
});
