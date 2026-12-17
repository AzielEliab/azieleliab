import { describe, it } from "node:test";
import assert from "node:assert/strict";
import worker, { apexRedirect, donateCacheBustLocation, handleRequest, httpsRedirect } from "../src/index.js";
import { comicsHtml, donateHtml, embryoLockHtml, ecosystemHtml, hashRedirectScript, notFoundHtml, pageHtml, receiptsHtml, sectionPageHtml, spineNav, whoHtml } from "../src/page.js";
import { incrementViews, memoryKv } from "../src/views.js";
import { CATALOG_KV_KEY, DONATE_HTML_CACHE, HTML_CACHE, MESH_CACHE_URL, MESH_HTTP_CACHE, MESH_TTL_SEC, SEO_CACHE, cacheRequest, memoryCache } from "../src/edgeCache.js";
import { catalogFromLiveDoc, catalogHasThisIs, liveProductHref, softwareIndexBody } from "../src/liveCatalog.js";
import { FANOUT_MAX, allowOriginRefresh, isOperator } from "../src/costGuard.js";
import { aiTxt, citeDoc, jsonLd, llmsTxt, robotsTxt, sitemapXml, softwareNodeId } from "../src/seo.js";
import {
  ABOUT_PATHS,
  AUTHOR,
  CANON_ORIGIN,
  DESCRIPTION,
  CATALOG_GITHUB_FALLBACK,
  CATALOG_LATER_SLUGS,
  CATALOG_NAMES,
  CATALOG_ONLY,
  CATALOG_RUNTIME_HOME,
  CATALOG_SLUGS,
  CATALOG_SOFTWARE,
  catalogHref,
  catalogSoftwareFromSlugs,
  CATALOG_RUNTIME_PLACEMENT,
  IN_RUNTIME_PLACEMENTS,
  isInRuntimePlacement,
  runtimeTaskHome,
  DONATE_COPY,
  DONATE_DESCRIPTION,
  DONATE_DISCLAIMER,
  DONATE_HREF,
  DONATE_NETWORK_NOTE,
  DONATE_PATH,
  DONATE_RAILS,
  DONATE_SIGN,
  DONATE_TITLE,
  DONATE_XRP_TAG_NOTE,
  COMICS,
  COMICS_DESCRIPTION,
  COMICS_HREF,
  COMICS_PATH,
  COMICS_TITLE,
  DOORS,
  ECOSYSTEM_LINKS,
  ECOSYSTEM_TITLE,
  LIVE_PUBLIC_SITES,
  LIBRARY,
  LIBRARY_AZIEL,
  LIBRARY_SOFTWARE,
  GODLOCK_AZIEL,
  AZBROWSER_WORKER,
  AZHUB_GITHUB,
  AZHUB_WORKER,
  AZINTERFACE_GITHUB,
  AZINTERFACE_WORKER,
  AZMAIL_WORKER,
  AZNET_WORKER,
  ARK_DOWNLOAD,
  ARK_WORKER,
  EMBRYOLOCK_COPY,
  EMBRYOLOCK_HREF,
  EMBRYOLOCK_PATH,
  EMBRYOLOCK_WORKER,
  FRAGGATE_GITHUB,
  FRAGGATE_WORKER,
  GITHUB_QNM_NODE,
  GITHUB_RUNTIME,
  PEACELOCK_WORKER,
  PROSE,
  RECEIPTS_HREF,
  RECEIPTS_TITLE,
  RUNTIME_LOCAL,
  RUNTIME_NAME,
  RUNTIME_TITLE,
  BRANDMARK_NAME,
  SIGIL,
  SOFTWARE,
  SOFTWARE_EXTRAS,
  HASH_REDIRECTS,
  SOFTWARE_HREF,
  SOFTWARE_SECTION,
  SPINE,
  TAB_PAGES,
  indexableSection,
  RUNTIME_VERSION,
  RUNTIME_DOORS,
  GLAMA_RUNTIME,
  HEDIDNTJUMP,
  PERSON_ID,
  PERSON_SAME_AS,
  WHO_HREF,
  RUNTIME,
  RUNTIME_DOCS,
  TRADES_RUNTIME,
  TRADES_RUNTIME_CITE,
  TRADES_RUNTIME_LLMS,
  TRADES_RUNTIME_MCP,
  TRADES_RUNTIME_NAME,
  TRADES_RUNTIME_ONE_LINE,
  TRADES_RUNTIME_OPENAPI,
  TRADES_RUNTIME_VERSION,
  RUNTIME_ID,
  RUNTIME_NAMED_LINE,
  RUNTIME_NAMED_TOOLS,
  runtimeToolId,
  WEBSITE_ID,
  isAboutAlias,
  displaySoftwareName,
  isRuntimeSoftware,
  softwareBucket,
  sortSoftware,
  SPECTRALLOCK_DESCRIPTION,
  SPECTRALLOCK_DIGEST,
  SPECTRALLOCK_HANDWRITING,
  SPECTRALLOCK_ONE_LINE,
  SPECTRALLOCK_RECOVER,
  SPECTRALLOCK_UNREDACT,
  SPECTRALLOCK_WORKER,
  spectrallockCite,
} from "../src/copy.js";
import {
  destFromRuntimePath,
  handleRuntimeRoot,
  isRuntimeRequest,
  rewriteLocation,
  rewriteOriginUrls,
  rewriteRuntimeBody,
  RUNTIME_ORIGIN,
} from "../src/runtimeRoot.js";
import {
  injectMeshDiscovery,
  injectMeshOpenApi,
  LIVE_NODES_NOTE,
  MESH_NODES_PATH,
  MESH_NOTE,
  MESH_PATH,
  MESH_STATUS_PATH,
  DOWNLOADS_REASON,
  LIVE_NODES_DEFINITION,
  NODES_DEFINITION,
  liveNodesCount,
  liveNodesLabel,
  meshLiveNodesCount,
  meshEnabled,
  meshNodesCount,
  meshNodesBody,
  meshQuietLabel,
  meshSnapshot,
  meshStatusBody,
  overlaySitePresence,
  QNM_ENABLE_BEARER,
  QNM_SPEC,
  QNS_CD,
  QNS_CD_SPEC,
} from "../src/mesh.js";
import {
  isLocalMeshPath,
  isLocalUsesPath,
  shouldTrackRuntimeUse,
  USES_HOST,
  USES_VIA,
} from "../src/runtimeUses.js";
import { PERSON_JOB_TITLE, VISIBLE_LOCK_LINE } from "../src/identity.js";

function isolatedEnv(extra) {
  return {
    AZIEL_RUNTIME: {
      fetch: async () =>
        new Response(JSON.stringify({ error: "not found" }), {
          status: 404,
          headers: { "Content-Type": "application/json" },
        }),
    },
    ...(extra || {}),
  };
}

function envWithViews(seed = 0) {
  return isolatedEnv({ VIEWS: memoryKv(seed) });
}

function missStats(views, site) {
  const viewers = site > 0;
  const body = {
    ok: true,
    views,
    product: "azieleliab",
    site: "azieleliab.com",
    author: "Aziel Eliab",
    nodes: viewers ? null : 0,
    live_nodes: site,
    site_live_nodes: site,
    human_mesh_users: null,
    human_uses: null,
    software_nodes: null,
    downloads: null,
    downloads_reason: DOWNLOADS_REASON,
    hdj_excluded: true,
    invent_users: false,
    uses_are_not_people: true,
    nodes_unknown: viewers,
    live_nodes_unknown: false,
    live_nodes_partial: true,
    mesh_peek: "miss",
    mesh_stale: false,
    nodes_definition: NODES_DEFINITION,
    live_nodes_definition: LIVE_NODES_DEFINITION,
    software_nodes_reason: "software_nodes is the runtime {slug}-worker roster. It never feeds Nodes or Live Nodes.",
    live_nodes_reason:
      "human_mesh_users was not in the mesh payload. live_nodes is this host's concurrent human page viewers only.",
  };
  if (viewers) {
    body.nodes_reason =
      "runtime GET /v1/mesh did not return human_mesh_users or human_uses. Site viewers and interaction counters are not copied into Nodes.";
  }
  return body;
}

function softwareHtml(softwareItems) {
  return sectionPageHtml(indexableSection("/software"), 0, softwareItems);
}

function doorsHtml() {
  return sectionPageHtml(indexableSection("/doors"));
}

function whyHtml() {
  return sectionPageHtml(indexableSection("/why"));
}

function researchHtml() {
  return sectionPageHtml(indexableSection("/research"));
}

async function fetchPath(path, init = {}, env) {
  const request = new Request("https://www.azieleliab.com" + path, init);
  return worker.fetch(request, env ? isolatedEnv(env) : isolatedEnv());
}

function runtimeEnv(handler) {
  return {
    AZIEL_RUNTIME: {
      fetch: handler,
    },
  };
}

describe("landing copy", () => {
  it("keeps the exact opening, why, research, and close", () => {
    const home = pageHtml();
    for (const line of [...PROSE.open, PROSE.close, PROSE.sign]) {
      assert.ok(home.includes(line), "missing home copy: " + line);
    }
    const why = whyHtml();
    for (const line of PROSE.why) {
      assert.ok(why.includes(line), "missing why copy: " + line);
    }
    const research = researchHtml();
    for (const line of PROSE.research) {
      const needle = LIBRARY + "/";
      if (line.includes(needle)) {
        assert.ok(research.includes(line.split(needle)[0]), "missing research prefix: " + line);
        assert.ok(research.includes('href="' + needle + '"'), "missing research href");
      } else {
        assert.ok(research.includes(line), "missing copy: " + line);
      }
    }
    assert.ok(home.includes("Aziel Eliab"));
    assert.ok(home.includes("azieleliab.com"));
    const visible = home.split("<body>")[1] || "";
    assert.ok(!visible.includes(VISIBLE_LOCK_LINE));
    assert.ok(home.includes('name="description" content="' + DESCRIPTION + '"'));
    assert.ok(home.includes('property="og:description" content="' + DESCRIPTION + '"'));
    assert.ok(visible.includes("You don’t get to know me."));
    assert.ok(home.includes("<title>Aziel Eliab</title>"));
  });

  it("memory-locks Mission/Status off every literary page and uses real spine paths", async () => {
    const visible = (html) =>
      html.replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>/g, "").replace(/<style>[\s\S]*?<\/style>/g, "");
    const pages = [pageHtml(), whyHtml(), softwareHtml(), researchHtml(), doorsHtml(), await receiptsHtml(), donateHtml()];
    for (const html of pages) {
      const body = visible(html);
      assert.ok(!body.includes("<h2>Mission</h2>"), "Mission heading");
      assert.ok(!body.includes("<h2>Status</h2>"), "Status heading");
      assert.ok(!body.includes('id="mission"'), "mission id");
      assert.doesNotMatch(body, /Successful:\s*Aziel Runtime/);
      assert.doesNotMatch(body, /Underrated:\s*ForgeReceipts/);
      assert.ok(!body.includes("Freedom of information is not a time-volume"));
      assert.ok(!body.includes("Awareness of published work, not vanity"));
      assert.ok(!body.includes('class="awareness"'));
      assert.ok(!body.includes('href="#why"'));
      assert.ok(!body.includes('href="#software"'));
      assert.ok(!body.includes('href="#research"'));
      assert.ok(!body.includes('href="#doors"'));
      assert.ok(!body.includes('href="#mission"'));
      assert.ok(body.includes('href="' + CANON_ORIGIN + '/why"'));
      assert.ok(body.includes('href="' + SOFTWARE_HREF + '"'));
      assert.ok(body.includes('href="' + CANON_ORIGIN + '/research"'));
      assert.ok(body.includes('href="' + CANON_ORIGIN + '/doors"'));
      assert.ok(body.includes('href="' + RECEIPTS_HREF + '"'));
    }
    assert.ok(!TAB_PAGES.some((p) => p.id === "mission"));
    assert.equal(pageHtml().includes('id="aziel"'), true);
    assert.ok(pageHtml().includes('id="runtime"'));
    assert.match(pageHtml(), /class="runtime-cta"[^>]*>Try on Glama</);
  });

  it("uses white / near-white body color and no royal-purple body text", () => {
    const html = pageHtml();
    assert.match(html, /--ink:#ffffff/);
    assert.match(html, /--bg:#0e0c09/);
    assert.match(html, /--bg-lift:#12100c/);
    assert.match(html, /--gold:#c9a227/);
    assert.doesNotMatch(html, /--royal|#6b3fa0|#4a2870/);
    assert.ok(html.includes("soft-card") || html.includes('class="card"') || html.includes('class="card lead"'));
  });

  it("puts the rose-star brand mark top-left and never says everblooming sigil", async () => {
    assert.equal(BRANDMARK_NAME, "rose-star brand mark");
    assert.equal(SIGIL, CANON_ORIGIN + "/sigil.png");
    const pages = [pageHtml(), softwareHtml(), whyHtml(), researchHtml(), doorsHtml(), await receiptsHtml(), donateHtml(), embryoLockHtml(), notFoundHtml()];
    for (const html of pages) {
      assert.match(html, /<header class="brandrow">[\s\S]*?<img class="brandmark" src="/);
      assert.ok(html.includes('src="' + SIGIL + '"'));
      assert.ok(html.indexOf('class="brandrow"') < html.indexOf("<h1"));
      assert.ok(!html.includes("https://www.azielcorpuslibrary.net/sigil.png"));
      assert.doesNotMatch(html, /everblooming\s+sigil/i);
      assert.doesNotMatch(html, /Everblooming/);
    }
    assert.doesNotMatch(llmsTxt(), /everblooming\s+sigil/i);
    assert.doesNotMatch(llmsTxt(), /Everblooming/);
    assert.match(llmsTxt(), /hosted rose-star brand mark/);
    const cite = citeDoc();
    assert.equal(cite.brandmark, SIGIL);
    assert.equal(cite.brandmark_name, BRANDMARK_NAME);
    assert.equal(cite.sigil, SIGIL);
    assert.equal(cite.identity, AUTHOR);
  });
});

describe("software doors", () => {
  it("hyperlinks every SOFTWARE name to a verified URL", () => {
    const html = softwareHtml();
    assert.equal(CATALOG_SOFTWARE.length, 42);
    assert.equal(SOFTWARE.length, 42);
    for (const item of SOFTWARE) {
      const needle = 'href="' + item.href + '"';
      assert.ok(html.includes(needle), "missing href for " + item.name);
      assert.ok(html.includes(">" + item.name + "<"), "missing visible name " + item.name);
    }
    assert.doesNotMatch(html, /Run them without me/);
    assert.match(html, /<h2>Software<\/h2>\s*<div class="soft-line">/);
    assert.doesNotMatch(html, /soft-close/);
    assert.doesNotMatch(html, /runtime 1\.6\.\d+ FragGate/i);
    const softwareCard = html.match(/<section class="card lead" id="software">[\s\S]*?<\/section>/);
    assert.ok(softwareCard);
    assert.match(softwareCard[0], /<h2>Software<\/h2>\s*<div class="soft-line">/);
    assert.doesNotMatch(softwareCard[0], /Official Runtime|Try on Glama|Try \/ Deploy on Glama|Documentation \/ Architecture|Suite pack|named components|Ask Jeeves/);
    assert.doesNotMatch(softwareCard[0], /2\.0\.0-rc1/);
  });

  it("cites Aziel Runtime 2.0.0-rc1 and Glama distribution doors outside Softwares", () => {
    assert.equal(RUNTIME_VERSION, "2.0.0-rc1");
    assert.equal(GLAMA_RUNTIME, "https://glama.ai/mcp/servers/AzielEliab/aziel-runtime");
    assert.equal(RUNTIME_DOCS, "https://github.com/AzielEliab/aziel-runtime/tree/main/docs/2.0");
    assert.deepEqual(
      RUNTIME_DOORS.map((d) => d.label),
      ["Try on Glama", "Official Runtime", "Suite pack", "Source on GitHub", "Documentation / Architecture"],
    );
    assert.equal(RUNTIME_DOORS[0].label, "Try on Glama");
    assert.equal(RUNTIME_DOORS[0].href, GLAMA_RUNTIME);
    assert.equal(RUNTIME_DOORS[0].primary, true);
    assert.ok(RUNTIME_DOORS.slice(1).every((d) => !d.primary));
    const html = pageHtml();
    assert.match(html, /<section class="card" id="runtime">/);
    assert.match(html, /<h2>Aziel Runtime<\/h2>/);
    assert.match(html, /id="aziel-runtime-version">2\.0\.0-rc1</);
    assert.match(html, /\/runtime\/v1\/health/);
    for (const door of RUNTIME_DOORS) {
      assert.ok(html.includes('href="' + door.href + '"'), door.label);
      assert.ok(html.includes(">" + door.label + "<"), door.label + " label");
    }
    assert.match(html, /href="https:\/\/glama\.ai\/mcp\/servers\/AzielEliab\/aziel-runtime" class="runtime-cta"/);
    assert.match(html, /class="runtime-cta"[^>]*>Try on Glama</);
    assert.doesNotMatch(html, /Try \/ Deploy on Glama|Try\/Deploy on Glama/);
    const runtimeCard = html.match(/<section class="card" id="runtime">[\s\S]*?<\/section>/);
    assert.ok(runtimeCard);
    assert.ok(runtimeCard[0].includes(RUNTIME_NAMED_LINE));
    assert.match(runtimeCard[0], /class="runtime-cta"[^>]*>Try on Glama</);
    assert.doesNotMatch(runtimeCard[0], /class="runtime-cta"[^>]*>Official Runtime</);
    assert.match(runtimeCard[0], /class="runtime-secondary"/);
    assert.ok(runtimeCard[0].indexOf("Try on Glama") < runtimeCard[0].indexOf("Official Runtime"));
    assert.ok(runtimeCard[0].indexOf("Official Runtime") < runtimeCard[0].indexOf("Suite pack"));
    assert.ok(runtimeCard[0].indexOf("Suite pack") < runtimeCard[0].indexOf("Source on GitHub"));
    assert.doesNotMatch(html, /runtime 2\.0\.0-rc1 FragGate/i);
    const ld = jsonLd();
    assert.equal(ld["@graph"][2].softwareVersion, "2.0.0-rc1");
    assert.ok(!/2\.0\.0-rc1/.test(ld["@graph"][2].description.split(".")[0]));
    const cite = citeDoc();
    assert.equal(cite.runtime_version, "2.0.0-rc1");
    assert.equal(cite.glama_runtime, GLAMA_RUNTIME);
    assert.equal(cite.runtime_docs, RUNTIME_DOCS);
    assert.equal(cite.runtime_doors.length, 5);
    assert.equal(cite.runtime_doors[0].label, "Try on Glama");
    assert.equal(cite.runtime_doors[0].url, GLAMA_RUNTIME);
    assert.equal(cite.runtime_doors[0].primary, true);
    assert.equal(cite.runtime_doors[1].label, "Official Runtime");
    assert.equal(cite.runtime_doors[1].primary, false);
    assert.equal(cite.runtime_doors[2].label, "Suite pack");
    assert.equal(cite.runtime_sot.git_short, "16b543b");
    assert.equal(cite.runtime_sot.git_sha, "16b543b5961f03813076e38ff19d883d46845c48");
    assert.equal(cite.runtime_sot.version_id, "21b64dc5-6f0f-4f60-9009-5d4da59a1683");
    assert.match(cite.runtime_sot.version_id_note, /21b64dc5-6f0f-4f60-9009-5d4da59a1683/);
    assert.match(cite.runtime_sot.version_id_note, /last-known pin/);
    assert.equal(
      cite.runtime_sot.note,
      "Runtime SoT LIVE: main 16b543b / version_id 21b64dc5-6f0f-4f60-9009-5d4da59a1683 / 2.0.0-rc1 at https://aziel-runtime.vibelock.workers.dev",
    );
    assert.doesNotMatch(cite.runtime_sot.note, /105fa1ee|231b02f/);
    assert.equal("" in cite, false);
    assert.equal(cite.master_33, false);
    assert.equal(cite.mcp.softwares, "fraggate_call only");
    assert.equal(cite.node_gate, true);
    assert.equal(cite.neighbor_heal, true);
    assert.equal(cite.network, true);
    assert.equal(cite.vpn.auto_use, true);
    assert.equal(cite.channel_plane.wifi, "on");
    assert.equal(cite.worker_hardware, false);
  });

  it("names aziel-runtime / Aziel Runtime and refuses version+FragGate mash", () => {
    assert.equal(displaySoftwareName("aziel-runtime", "runtime 1.6.15 FragGate"), RUNTIME_NAME);
    assert.equal(displaySoftwareName("runtime", "Aziel Runtime"), RUNTIME_NAME);
    assert.equal(displaySoftwareName("aziel-runtime", "aziel-runtime"), RUNTIME_NAME);
    assert.equal(isRuntimeSoftware("aziel-runtime", "runtime 1.6.15 FragGate"), true);
    assert.equal(isRuntimeSoftware("fraggate", "FragGate"), false);
    assert.equal(displaySoftwareName("fraggate", "FragGate"), "FragGate");
    assert.equal(displaySoftwareName("azai", "AZAI"), "AZAI");
    const html = softwareHtml();
    assert.ok(!html.includes('class="soft-name">' + RUNTIME_NAME + "<"));
    assert.doesNotMatch(html, /runtime 1\.6\.\d+ FragGate/i);
    const ld = jsonLd();
    assert.equal(ld["@graph"][2].name, RUNTIME_TITLE);
    assert.equal(ld["@graph"][3].name, RUNTIME_TITLE);
  });

  it("syncs CATALOG_SOFTWARE from documented catalog slugs including peacelock and azmail", () => {
    assert.ok(CATALOG_SLUGS.includes("peacelock"));
    assert.ok(CATALOG_SLUGS.includes("azmail"));
    assert.equal(CATALOG_NAMES.peacelock, "PeaceLock");
    assert.equal(CATALOG_NAMES.azmail, "AZMail");
    assert.deepEqual(
      CATALOG_SOFTWARE.map((s) => s.slug).sort(),
      [...CATALOG_SLUGS].sort(),
    );
    assert.deepEqual(
      catalogSoftwareFromSlugs().map((s) => s.slug).sort(),
      [...CATALOG_SLUGS].sort(),
    );
    const names = SOFTWARE.map((s) => s.name);
    assert.ok(names.includes("PeaceLock"));
    assert.ok(names.includes("AZMail"));
    assert.ok(names.includes("AZBrowser"));
    assert.ok(names.includes("AZHub"));
    assert.ok(names.includes("AZInterface"));
    assert.ok(names.includes("AZNet"));
    assert.ok(names.includes("EmbryoLock"));
    assert.ok(names.includes("The ARK"));
    assert.equal(CATALOG_NAMES.ark, "The ARK");
    assert.equal(catalogHref("ark"), ARK_WORKER);
    assert.ok(!names.includes("aziel-runtime"));
    assert.ok(!names.includes("FragGate"));
    assert.ok(!names.includes("Ask Jeeves"));
    assert.ok(!names.includes("mesh"));
    assert.ok(names.includes("4DMap"));
    assert.ok(names.includes("AZChat"));
    assert.ok(names.includes("AZCoherence"));
    assert.ok(names.includes("AZVPN"));
    assert.ok(names.includes("MMConsensus"));
    assert.ok(names.includes("ToolBench"));
    assert.ok(names.includes("ZKAttest"));
    assert.ok(SOFTWARE_EXTRAS.some((s) => s.name === "FragGate"));
    assert.ok(SOFTWARE_EXTRAS.some((s) => s.slug === "mesh" && s.software_tab === false));
    assert.ok(!names.includes("Lumen"));
    assert.deepEqual(CATALOG_LATER_SLUGS, []);
    assert.equal(softwareBucket("AZVPN"), 0);
    assert.equal(softwareBucket("MMConsensus"), 0);
    assert.equal(softwareBucket("ToolBench"), 0);
    assert.equal(softwareBucket("ZKAttest"), 0);
    assert.equal(catalogHref("azvpn"), CATALOG_RUNTIME_HOME.azvpn);
    assert.equal(catalogHref("mmconsensus"), CATALOG_RUNTIME_HOME.mmconsensus);
    assert.equal(catalogHref("toolbench"), CATALOG_RUNTIME_HOME.toolbench);
    assert.equal(catalogHref("zkattest"), CATALOG_RUNTIME_HOME.zkattest);
    assert.equal(runtimeTaskHome("azvpn"), CATALOG_RUNTIME_HOME.azvpn);
    assert.equal(isInRuntimePlacement({ slug: "azvpn", worker_home: null, github: GITHUB_RUNTIME }, "azvpn"), true);
    assert.equal(CATALOG_RUNTIME_PLACEMENT.azvpn, "tunnel-concentrator");
    assert.ok(IN_RUNTIME_PLACEMENTS.includes("tool-playground"));
    assert.ok(!String(catalogHref("azvpn")).includes("azvpn-download-tracker"));
    assert.ok(citeDoc().software_names.some((s) => s.name === "AZVPN" && s.url === CATALOG_RUNTIME_HOME.azvpn));
  });

  it("lists PeaceLock in Lock and uses PEACELOCK_WORKER now that the tracker is live", () => {
    const html = softwareHtml();
    const peace = SOFTWARE.find((s) => s.name === "PeaceLock");
    assert.ok(peace);
    assert.equal(peace.slug, "peacelock");
    assert.equal(softwareBucket("PeaceLock"), 2);
    assert.equal(catalogHref("peacelock"), PEACELOCK_WORKER);
    assert.equal(peace.href, PEACELOCK_WORKER);
    assert.ok(!CATALOG_GITHUB_FALLBACK.has("peacelock"));
    assert.equal(CATALOG_GITHUB_FALLBACK.size, 0);
    assert.equal(PEACELOCK_WORKER, "https://peacelock-download-tracker.vibelock.workers.dev/");
    assert.ok(html.includes('href="' + PEACELOCK_WORKER + '"'));
    assert.ok(html.includes(">PeaceLock<"));
    assert.match(html, /peacelock-download-tracker/i);
    assert.ok(citeDoc().software_names.some((s) => s.name === "PeaceLock" && s.url === PEACELOCK_WORKER));
    assert.equal(citeDoc().peacelock.runtime, "local-only");
    assert.equal(citeDoc().peacelock.github, "https://github.com/AzielEliab/peacelock");
    assert.ok(html.includes('class="soft-name"'));
    assert.ok(html.includes(">PeaceLock<"));
    assert.doesNotMatch(html, /public git|local-only runtime/);
    const catalog = softwareIndexBody();
    assert.equal(catalog.peacelock.runtime, "local-only");
    assert.equal(catalog.peacelock.github, "https://github.com/AzielEliab/peacelock");
    assert.equal(catalog.peacelock.worker_home, PEACELOCK_WORKER);
    assert.equal(catalog.softwares_ssot.field, "version");
    assert.match(catalog.softwares_ssot.note, /One public Softwares version/);
  });

  it("lists AZMail in Plain and uses AZMAIL_WORKER now that it is in the catalog", () => {
    const html = softwareHtml();
    const azmail = SOFTWARE.find((s) => s.name === "AZMail");
    assert.ok(azmail);
    assert.equal(azmail.slug, "azmail");
    assert.equal(softwareBucket("AZMail"), 0);
    assert.equal(catalogHref("azmail"), AZMAIL_WORKER);
    assert.equal(azmail.href, AZMAIL_WORKER);
    assert.ok(!CATALOG_GITHUB_FALLBACK.has("azmail"));
    assert.equal(AZMAIL_WORKER, "https://azmail-download-tracker.vibelock.workers.dev/");
    assert.ok(html.includes('href="' + AZMAIL_WORKER + '"'));
    assert.ok(html.includes(">AZMail<"));
    assert.match(html, /azmail-download-tracker/i);
    assert.ok(citeDoc().software_names.some((s) => s.name === "AZMail" && s.url === AZMAIL_WORKER));
    assert.ok(CATALOG_SOFTWARE.some((s) => s.slug === "azmail"));
  });

  it("points EmbryoLock Softwares at catalog worker_home and keeps a secondary local page", () => {
    const html = softwareHtml();
    assert.deepEqual(CATALOG_ONLY, []);
    const embryo = SOFTWARE.find((s) => s.name === "EmbryoLock");
    assert.equal(EMBRYOLOCK_PATH, "/embryolock");
    assert.equal(EMBRYOLOCK_HREF, CANON_ORIGIN + "/embryolock");
    assert.equal(EMBRYOLOCK_WORKER, "https://embryolock-download-tracker.vibelock.workers.dev/");
    assert.equal(embryo.href, EMBRYOLOCK_WORKER);
    assert.equal(embryo.worker_home, EMBRYOLOCK_WORKER);
    assert.notEqual(embryo.href, LIBRARY_SOFTWARE);
    assert.doesNotMatch(embryo.href, /azielcorpuslibrary\.net\/software/i);
    assert.ok(html.includes('href="' + EMBRYOLOCK_WORKER + '"'));
    assert.ok(html.includes(">EmbryoLock<"));
    assert.doesNotMatch(html, /href="https:\/\/www\.azielcorpuslibrary\.net\/software" class="soft-name"/);
    assert.doesNotMatch(html, />Lumen</);
    assert.ok(!citeDoc().software_names.some((s) => s.name === "Lumen"));
    assert.ok(citeDoc().software_names.some((s) => s.name === "EmbryoLock" && s.url === EMBRYOLOCK_WORKER));
    assert.ok(citeDoc().software_names.some((s) => s.name === "The ARK" && s.url === ARK_WORKER));
    assert.ok(citeDoc().softwares_addendum.includes("The ARK"));
    assert.ok(citeDoc().softwares_addendum.includes("local deniable vault"));
    assert.equal(citeDoc().what_he_does_softwares, "Softwares via FragGate (live GET /v1/software).");
    assert.ok(citeDoc().software_names.some((s) => s.name === "PeaceLock"));
    const stub = embryoLockHtml();
    assert.ok(stub.includes('rel="canonical" href="' + EMBRYOLOCK_HREF + '"'));
    assert.ok(stub.includes(SIGIL));
    assert.ok(stub.includes(EMBRYOLOCK_WORKER));
    for (const line of EMBRYOLOCK_COPY.open) {
      assert.ok(stub.includes(line), "missing stub copy: " + line);
    }
    assert.ok(stub.includes("Secondary local page"));
    assert.ok(stub.includes("worker_home"));
    assert.match(stub, /embryolock-download-tracker/i);
  });

  it("lists AZBrowser in Plain as its own Worker UI, not nested with FragGate or AZNet", () => {
    const html = softwareHtml();
    const azbrowser = SOFTWARE.find((s) => s.name === "AZBrowser");
    const aznet = SOFTWARE.find((s) => s.name === "AZNet");
    const fraggate = SOFTWARE_EXTRAS.find((s) => s.name === "FragGate");
    assert.ok(azbrowser);
    assert.ok(aznet);
    assert.ok(fraggate);
    assert.equal(softwareBucket("AZBrowser"), 0);
    assert.equal(AZBROWSER_WORKER, "https://azbrowser-download-tracker.vibelock.workers.dev/");
    assert.equal(azbrowser.href, AZBROWSER_WORKER);
    assert.notEqual(azbrowser.href, fraggate.href);
    assert.notEqual(azbrowser.href, aznet.href);
    assert.ok(html.includes('href="' + AZBROWSER_WORKER + '"'));
    assert.ok(html.includes(">AZBrowser<"));
    assert.match(html, /azbrowser-download-tracker/i);
    assert.ok(citeDoc().software_names.some((s) => s.name === "AZBrowser" && s.url === AZBROWSER_WORKER));
  });

  it("lists AZNet in Plain as its own Worker UI, not nested under AZBrowser", () => {
    const html = softwareHtml();
    const aznet = SOFTWARE.find((s) => s.name === "AZNet");
    const azbrowser = SOFTWARE.find((s) => s.name === "AZBrowser");
    const fraggate = SOFTWARE_EXTRAS.find((s) => s.name === "FragGate");
    assert.ok(aznet);
    assert.ok(azbrowser);
    assert.ok(fraggate);
    assert.equal(softwareBucket("AZNet"), 0);
    assert.equal(AZNET_WORKER, "https://aznet-download-tracker.vibelock.workers.dev/");
    assert.equal(aznet.href, AZNET_WORKER);
    assert.notEqual(aznet.href, azbrowser.href);
    assert.notEqual(aznet.href, fraggate.href);
    assert.ok(html.includes('href="' + AZNET_WORKER + '"'));
    assert.ok(html.includes(">AZNet<"));
    assert.match(html, /aznet-download-tracker/i);
    assert.ok(citeDoc().software_names.some((s) => s.name === "AZNet" && s.url === AZNET_WORKER));
    assert.ok(!html.includes("Lumen"));
  });

  it("lists AZHub in Plain as its own Worker UI, not nested with AZInterface", () => {
    const html = softwareHtml();
    const azhub = SOFTWARE.find((s) => s.name === "AZHub");
    const azinterface = SOFTWARE.find((s) => s.name === "AZInterface");
    const azbrowser = SOFTWARE.find((s) => s.name === "AZBrowser");
    const aznet = SOFTWARE.find((s) => s.name === "AZNet");
    const fraggate = SOFTWARE_EXTRAS.find((s) => s.name === "FragGate");
    assert.ok(azhub);
    assert.ok(azinterface);
    assert.ok(azbrowser);
    assert.ok(aznet);
    assert.ok(fraggate);
    assert.equal(softwareBucket("AZHub"), 0);
    assert.equal(AZHUB_WORKER, "https://azhub-download-tracker.vibelock.workers.dev/");
    assert.equal(AZHUB_GITHUB, "https://github.com/AzielEliab/azhub");
    assert.equal(azhub.href, AZHUB_WORKER);
    assert.notEqual(azhub.href, azinterface.href);
    assert.notEqual(azhub.href, azbrowser.href);
    assert.notEqual(azhub.href, aznet.href);
    assert.notEqual(azhub.href, fraggate.href);
    assert.ok(html.includes('href="' + AZHUB_WORKER + '"'));
    assert.ok(html.includes(">AZHub<"));
    assert.match(html, /azhub-download-tracker/i);
    assert.ok(!html.includes('href="' + AZHUB_GITHUB + '" class="soft-name"'));
    assert.ok(citeDoc().software_names.some((s) => s.name === "AZHub" && s.url === AZHUB_WORKER));
  });

  it("lists AZInterface in Plain as its own Worker UI, not nested under AZHub", () => {
    const html = softwareHtml();
    const azinterface = SOFTWARE.find((s) => s.name === "AZInterface");
    const azhub = SOFTWARE.find((s) => s.name === "AZHub");
    const azbrowser = SOFTWARE.find((s) => s.name === "AZBrowser");
    const aznet = SOFTWARE.find((s) => s.name === "AZNet");
    const fraggate = SOFTWARE_EXTRAS.find((s) => s.name === "FragGate");
    assert.ok(azinterface);
    assert.ok(azhub);
    assert.ok(azbrowser);
    assert.ok(aznet);
    assert.ok(fraggate);
    assert.equal(softwareBucket("AZInterface"), 0);
    assert.equal(AZINTERFACE_WORKER, "https://azinterface-download-tracker.vibelock.workers.dev/");
    assert.equal(AZINTERFACE_GITHUB, "https://github.com/AzielEliab/azinterface");
    assert.equal(azinterface.href, AZINTERFACE_WORKER);
    assert.notEqual(azinterface.href, azhub.href);
    assert.notEqual(azinterface.href, azbrowser.href);
    assert.notEqual(azinterface.href, aznet.href);
    assert.notEqual(azinterface.href, fraggate.href);
    assert.ok(html.includes('href="' + AZINTERFACE_WORKER + '"'));
    assert.ok(html.includes(">AZInterface<"));
    assert.match(html, /azinterface-download-tracker/i);
    assert.ok(!html.includes('href="' + AZINTERFACE_GITHUB + '" class="soft-name"'));
    assert.ok(citeDoc().software_names.some((s) => s.name === "AZInterface" && s.url === AZINTERFACE_WORKER));
    assert.ok(!html.includes("Lumen"));
  });

  it("keeps GodLock on Softwares and FragGate / runtime as extras only", () => {
    const html = softwareHtml();
    const byName = Object.fromEntries(SOFTWARE.map((s) => [s.name, s.href]));
    const fraggate = SOFTWARE_EXTRAS.find((s) => s.name === "FragGate");
    const runtime = SOFTWARE_EXTRAS.find((s) => s.slug === "aziel-runtime");
    assert.equal(byName.GodLock, "https://godlock-download-tracker.vibelock.workers.dev/");
    assert.equal(byName["aziel-runtime"], undefined);
    assert.equal(softwareBucket("FragGate"), 1);
    assert.equal(FRAGGATE_WORKER, "https://fraggate-download-tracker.vibelock.workers.dev/");
    assert.equal(FRAGGATE_GITHUB, "https://github.com/AzielEliab/fraggate");
    assert.equal(fraggate.href, FRAGGATE_WORKER);
    assert.equal(runtime.href, RUNTIME_LOCAL);
    assert.ok(!html.includes('class="soft-name">FragGate<'));
    assert.ok(!html.includes('href="' + FRAGGATE_GITHUB + '" class="soft-name"'));
    assert.ok(!citeDoc().software_names.some((s) => s.name === "FragGate"));
    assert.equal(citeDoc().fraggate, FRAGGATE_WORKER);
  });

  it("sortSoftware buckets Plain, then Gate, then Lock (gate before lock)", () => {
    const mixed = [
      { name: "VeilLock" },
      { name: "FragGate" },
      { name: "AZAI" },
      { name: "DecisionGATE" },
      { name: "EmbryoLock" },
      { name: "aziel-runtime" },
      { name: "CodeLock" },
      { name: "ForgeReceipts" },
      { name: "GateLock" },
      { name: "StaticClock" },
    ];
    assert.deepEqual(
      sortSoftware(mixed).map((s) => s.name),
      [
        "AZAI",
        "aziel-runtime",
        "ForgeReceipts",
        "StaticClock",
        "DecisionGATE",
        "FragGate",
        "GateLock",
        "CodeLock",
        "EmbryoLock",
        "VeilLock",
      ],
    );
    assert.equal(softwareBucket("StaticClock"), 0);
    assert.equal(softwareBucket("GateLock"), 1);
    assert.equal(softwareBucket("DecisionGATE"), 1);
    assert.equal(softwareBucket("FragGate"), 1);
    assert.equal(softwareBucket("CodeLock"), 2);
    assert.equal(softwareBucket("GodLock"), 2);
    assert.equal(softwareBucket("EmbryoLock"), 2);
    assert.equal(softwareBucket("PeaceLock"), 2);
    assert.equal(softwareBucket("TemporalLock"), 2);
    assert.equal(softwareBucket("M.I.A.Lock"), 2);
    assert.equal(softwareBucket("AZAI"), 0);
    assert.equal(softwareBucket("AZBrowser"), 0);
    assert.equal(softwareBucket("AZHub"), 0);
    assert.equal(softwareBucket("AZInterface"), 0);
    assert.equal(softwareBucket("AZMail"), 0);
    assert.equal(softwareBucket("AZNet"), 0);
    const names = SOFTWARE.map((s) => s.name);
    assert.equal(softwareBucket("StaticClock"), 0);
    assert.ok(names.includes("StaticClock"));
    assert.ok(names.includes("AZMail"));
    assert.ok(names.includes("AZBrowser"));
    assert.ok(names.includes("AZHub"));
    assert.ok(names.includes("AZInterface"));
    assert.ok(names.includes("AZNet"));
    const lastPlain = names.findLastIndex((n) => softwareBucket(n) === 0);
    const firstGate = names.findIndex((n) => softwareBucket(n) === 1);
    const lastGate = names.findLastIndex((n) => softwareBucket(n) === 1);
    const firstLock = names.findIndex((n) => softwareBucket(n) === 2);
    assert.ok(lastPlain < firstGate && lastGate < firstLock);
    const plains = names.filter((n) => softwareBucket(n) === 0);
    const gates = names.filter((n) => softwareBucket(n) === 1);
    const locks = names.filter((n) => softwareBucket(n) === 2);
    const az = (a, b) => a.localeCompare(b, "en", { sensitivity: "base" });
    assert.deepEqual(plains, [...plains].sort(az));
    assert.deepEqual(gates, [...gates].sort(az));
    assert.deepEqual(locks, [...locks].sort(az));
    assert.deepEqual(names, [...plains, ...gates, ...locks]);
    assert.ok(names.includes("EmbryoLock"));
    assert.ok(names.includes("PeaceLock"));
    assert.ok(names.includes("AZMail"));
    assert.ok(!names.includes("Lumen"));
    const html = softwareHtml();
    const idx = (name) => html.indexOf(">" + name + "<");
    assert.ok(idx("AZAI") < idx("StaticClock"));
    assert.ok(idx("AZBot") < idx("AZBrowser"));
    assert.ok(idx("AZBrowser") < idx("AZHub"));
    assert.ok(idx("AZHub") < idx("Aziel Digital Library"));
    assert.ok(idx("AZBrowser") < idx("Aziel Digital Library"));
    assert.ok(idx("AzielTether") < idx("AZInterface"));
    assert.ok(idx("AZInterface") < idx("AZMail"));
    assert.ok(idx("AZHub") < idx("AZInterface"));
    assert.ok(idx("AZBot") < idx("AZMail"));
    assert.ok(idx("AZBrowser") < idx("AZMail"));
    assert.ok(idx("AzielTether") < idx("AZMail"));
    assert.ok(idx("AZMail") < idx("AZNet"));
    assert.ok(idx("AZNet") < idx("ForgeReceipts"));
    assert.ok(idx("AZMail") < idx("ForgeReceipts"));
    assert.ok(idx("AZMail") < idx("StaticClock"));
    assert.ok(idx("4DMap") < idx("AZAI"));
    assert.ok(idx("AZBrowser") < idx("AZChat"));
    assert.ok(idx("AZChat") < idx("AZCoherence"));
    assert.ok(idx("AZCoherence") < idx("AZHub"));
    assert.ok(idx("StaticClock") < idx("DecisionGATE"));
    assert.ok(idx("AZAI") < idx("DecisionGATE"));
    assert.ok(idx("AZMail") < idx("DecisionGATE"));
    assert.ok(idx("DecisionGATE") < idx("CodeLock"));
    assert.ok(idx("EmbryoLock") > idx("DecisionGATE"));
    assert.ok(idx("PeaceLock") > idx("DecisionGATE"));
    assert.ok(idx("M.I.A.Lock") < idx("PeaceLock"));
    assert.ok(idx("PeaceLock") < idx("ShadowLock"));
  });
});

describe("doors", () => {
  it("hyperlinks every door label and URL", () => {
    const html = doorsHtml();
    for (const door of DOORS) {
      assert.ok(html.includes('href="' + door.href + '"'), door.label);
      assert.ok(html.includes(">" + door.label + "<"), door.label + " label");
      assert.ok(html.includes(">" + door.href + "<") || html.includes(door.href + "</a>"), door.label + " url text");
      if (door.also) {
        assert.ok(html.includes('href="' + door.also.href + '"'));
        assert.ok(html.includes(door.also.label));
      }
    }
  });

  it("lists Research as a first-class door to the corpus", () => {
    const research = DOORS.find((d) => d.label === "Research");
    assert.ok(research);
    assert.equal(research.href, LIBRARY + "/");
    assert.equal(research.also.href, LIBRARY_AZIEL);
    const html = pageHtml();
    assert.ok(html.includes(">Research<"));
    assert.ok(PROSE.research.some((line) => line.includes(LIBRARY)));
  });

  it("lists He Didn't Jump as a first-class door and ecosystem sister site", () => {
    assert.equal(HEDIDNTJUMP, "https://hedidntjump.com");
    const door = DOORS.find((d) => d.label === "He Didn't Jump");
    assert.ok(door);
    assert.equal(door.href, HEDIDNTJUMP + "/");
    const eco = ECOSYSTEM_LINKS.find((d) => d.label === "He Didn't Jump");
    assert.ok(eco);
    assert.equal(eco.href, HEDIDNTJUMP + "/");
    const html = doorsHtml();
    const doorsCard = html.match(/<section class="card lead" id="doors">[\s\S]*?<\/section>/);
    assert.ok(doorsCard);
    assert.ok(doorsCard[0].includes('class="door-label"'));
    assert.ok(doorsCard[0].includes(">He Didn't Jump<"));
    assert.ok(doorsCard[0].includes('href="' + HEDIDNTJUMP + '/"'));
    assert.ok(doorsCard[0].includes('class="door-url"'));
    assert.ok(doorsCard[0].includes(">" + HEDIDNTJUMP + "/<"));
    const footer = html.match(/<footer>[\s\S]*?<\/footer>/);
    assert.ok(footer);
    assert.ok(footer[0].includes(">He Didn't Jump<"));
    assert.ok(footer[0].includes('href="' + HEDIDNTJUMP + '/"'));
    const cite = citeDoc();
    assert.equal(cite.hedidntjump, HEDIDNTJUMP + "/");
    assert.ok(cite.doors.some((d) => d.label === "He Didn't Jump" && d.url === HEDIDNTJUMP + "/"));
    assert.equal(cite.doors.filter((d) => /hedidntjump/i.test(d.url)).length, 1);
    assert.ok(PERSON_SAME_AS.includes(HEDIDNTJUMP + "/"));
    assert.equal(PERSON_SAME_AS.filter((u) => u === HEDIDNTJUMP + "/").length, 1);
    assert.ok(jsonLd()["@graph"][0].sameAs.includes(HEDIDNTJUMP + "/"));
    assert.ok(llmsTxt().includes("He Didn't Jump: " + HEDIDNTJUMP + "/"));
    assert.ok(aiTxt().includes("He Didn't Jump: " + HEDIDNTJUMP + "/"));
    assert.ok(llmsTxt().includes("sameAs: " + PERSON_SAME_AS.join(" · ")));
    assert.ok(aiTxt().includes("sameAs: " + PERSON_SAME_AS.join(" · ")));
    assert.ok(llmsTxt().includes("## Site coverage"));
    assert.ok(aiTxt().includes("## Site coverage"));
    assert.ok(cite.site_coverage.length === 10);
    assert.match(llmsTxt(), /## Doors[\s\S]*He Didn't Jump: https:\/\/hedidntjump\.com\//);
    assert.match(aiTxt(), /## Doors[\s\S]*He Didn't Jump: https:\/\/hedidntjump\.com\//);
    assert.ok(!sitemapXml().includes("<loc>" + HEDIDNTJUMP + "/</loc>"));
    assert.ok(!sitemapXml().includes("<loc>https://github.com/AzielEliab/peacelock</loc>"));
    assert.ok(!sitemapXml().includes("download-tracker"));
  });

  it("lists Furnace and Time to Unseal as official doors, Aziel handles, and SEO links", () => {
    const furnace = "https://furnaceisntfree.com/";
    const furnaceAziel = "https://furnaceisntfree.com/aziel/";
    const unseal = "https://timetounsealthebook.net/";
    const furnaceDoor = DOORS.find((d) => d.label === "The Furnace Isn't Free");
    const unsealDoor = DOORS.find((d) => d.label === "Time to Unseal the Book");
    assert.ok(furnaceDoor);
    assert.equal(furnaceDoor.href, furnace);
    assert.equal(furnaceDoor.also.href, furnaceAziel);
    assert.ok(unsealDoor);
    assert.equal(unsealDoor.href, unseal);
    const html = doorsHtml();
    const card = html.match(/<section class="card lead" id="doors">[\s\S]*?<\/section>/)[0];
    assert.ok(card.includes('href="' + furnace + '"'));
    assert.ok(card.includes('href="' + furnaceAziel + '"'));
    assert.ok(card.includes('href="' + unseal + '"'));
    assert.ok(card.includes(">The Furnace Isn't Free<"));
    assert.ok(card.includes(">Time to Unseal the Book<"));
    const footer = html.match(/<footer>[\s\S]*?<\/footer>/)[0];
    for (const url of [
      "https://www.azieleliab.com/",
      "https://www.azielcorpuslibrary.net/",
      "https://godlock.uk/",
      "https://hedidntjump.com/",
      "https://www.azieleliab.com/software",
      "https://aziel-runtime.vibelock.workers.dev/",
      furnace,
      unseal,
    ]) {
      assert.ok(footer.includes('href="' + url + '"'), url);
    }
    const hub = pageHtml();
    const handles = hub.match(/<section class="card" id="handles">[\s\S]*?<\/section>/)[0];
    assert.ok(handles.includes('href="' + furnace + '"'));
    assert.ok(handles.includes('href="' + furnaceAziel + '"'));
    assert.ok(handles.includes('href="' + unseal + '"'));
    assert.ok(handles.includes(">Softwares<"));
    assert.ok(handles.includes("Paid satellite stays HELD"));
    assert.ok(handles.includes("Cap-7 is not ICANN"));
    const cite = citeDoc();
    assert.equal(cite.furnace, furnace);
    assert.equal(cite.furnace_aziel, furnaceAziel);
    assert.equal(cite.timetounsealthebook, unseal);
    assert.equal(cite.paid_satellite, "HELD");
    assert.equal(cite.cap7.public_icann, false);
    assert.equal(cite.sister_mesh.paid_satellite, "HELD");
    assert.equal(cite.sister_mesh.cap7_public_icann, false);
    assert.equal(cite.sister_mesh.live_nodes, false);
    assert.equal(cite.sister_mesh.mesh_live, false);
    assert.equal(cite.sister_mesh.sites.length, 10);
    assert.ok(cite.sister_mesh.sites.every((row) => row.official === true && row.live_node === false));
    assert.ok(llmsTxt().includes(furnace));
    assert.ok(llmsTxt().includes(furnaceAziel));
    assert.ok(llmsTxt().includes(unseal));
    assert.ok(aiTxt().includes(furnace));
    assert.ok(aiTxt().includes(furnaceAziel));
    assert.ok(aiTxt().includes(unseal));
    assert.ok(llmsTxt().includes("Paid satellite: HELD"));
    assert.ok(aiTxt().includes("Paid satellite: HELD"));
    assert.match(llmsTxt(), /Cap-7 public_icann: false/);
    const map = sitemapXml();
    assert.ok(!map.includes("<loc>" + furnace + "</loc>"));
    assert.ok(!map.includes("<loc>" + furnaceAziel + "</loc>"));
    assert.ok(!map.includes("<loc>" + unseal + "</loc>"));
    assert.ok(!map.includes("thefurnaceisntfree.com"));
    assert.ok(!map.includes("download-tracker"));
    assert.ok(PERSON_SAME_AS.includes(furnace));
    assert.ok(PERSON_SAME_AS.includes(unseal));
  });

  it("lists Trades-Runtime on /doors beside Runtime, linking the giveaway Worker", () => {
    assert.equal(TRADES_RUNTIME_VERSION, "0.4.9");
    const labels = DOORS.map((d) => d.label);
    const runtime = labels.indexOf("Runtime");
    const trades = labels.indexOf(TRADES_RUNTIME_NAME);
    assert.equal(trades, runtime + 1);
    assert.equal(labels[trades + 1], "MirageGrid");
    const door = DOORS[trades];
    assert.equal(door.href, TRADES_RUNTIME + "/");
    assert.equal(door.purpose, TRADES_RUNTIME_ONE_LINE);
    assert.equal(door.version, undefined);
    assert.equal(door.cites[0].href, "https://glama.ai/mcp/servers/AzielEliab/trades-runtime");
    assert.equal(door.also.label, "MCP");
    assert.equal(door.also.href, TRADES_RUNTIME_MCP);
    assert.equal(door.also.labelOnly, true);
    const html = doorsHtml();
    const card = html.match(/<section class="card lead" id="doors">[\s\S]*?<\/section>/);
    assert.ok(card);
    const tradesLi = card[0].split("<li>").find((part) => part.includes(">Trades-Runtime<"));
    assert.ok(tradesLi);
    assert.equal((tradesLi.match(/class="also"/g) || []).length, 2);
    assert.match(tradesLi, /class="also">also <a [^>]*href="https:\/\/trades-runtime\.vibelock\.workers\.dev\/mcp"[^>]*>MCP<\/a><\/span>/);
    assert.ok(card[0].includes(">Trades-Runtime<"));
    assert.ok(card[0].includes('class="door-purpose"'));
    assert.ok(card[0].includes(TRADES_RUNTIME_ONE_LINE));
    assert.ok(card[0].includes('href="' + TRADES_RUNTIME + '/"'));
    assert.ok(card[0].includes('href="' + TRADES_RUNTIME_MCP + '"'));
    assert.ok(card[0].includes(">MCP<"));
    assert.equal(card[0].includes(">" + TRADES_RUNTIME_MCP + "<"), false);
    assert.equal(card[0].includes(TRADES_RUNTIME_OPENAPI), false);
    assert.equal(card[0].includes(TRADES_RUNTIME_CITE), false);
    assert.equal(card[0].includes(TRADES_RUNTIME_LLMS), false);
    assert.equal(card[0].includes(">0.4.9<"), false);
    assert.doesNotMatch(card[0], /class="soft-|id="software"|id="runtime"/);
    const section = indexableSection("/doors");
    assert.match(section.description, /Runtime, Trades-Runtime/);
    assert.ok(html.includes(section.description));
  });

  it("keeps /doors to one Runtime door and does not re-host the homepage Runtime panel", () => {
    const runtimeDoors = DOORS.filter((d) => d.label === "Runtime" || d.label === "Aziel Runtime");
    assert.equal(runtimeDoors.length, 1);
    assert.equal(runtimeDoors[0].href, RUNTIME + "/");
    assert.equal(runtimeDoors[0].also.label, "Try on Glama");
    assert.equal(runtimeDoors[0].also.href, GLAMA_RUNTIME);
    assert.equal(runtimeDoors[0].cites[0].href, RUNTIME_LOCAL);
    const html = doorsHtml();
    const body = html.split("<body>")[1].split("</body>")[0];
    const card = body.match(/<section class="card lead" id="doors">[\s\S]*?<\/section>/)[0];
    assert.equal(card.split(">Runtime<").length - 1, 1);
    assert.ok(card.includes(">Try on Glama<"));
    assert.ok(card.includes(">" + GLAMA_RUNTIME + "<"));
    assert.ok(card.includes('href="' + RUNTIME + '/"'));
    assert.doesNotMatch(card, /id="runtime"|class="runtime-cta"|Official Runtime|Suite pack/);
    assert.doesNotMatch(body, /class="soft-name"|class="soft-list"|class="soft-line"|id="runtime"|class="runtime-cta"|Official Runtime|Suite pack/);
    assert.doesNotMatch(html, />Aziel Runtime on GitHub</);
    const footer = body.match(/<nav class="ecosystem"[\s\S]*?<\/nav>/);
    assert.ok(footer);
    assert.equal(footer[0].split(">Aziel Runtime<").length - 1, 1);
    assert.ok(footer[0].includes('href="' + RUNTIME + '/"'));
    assert.ok(footer[0].includes(">Try on Glama<"));
    assert.doesNotMatch(footer[0], /Aziel Runtime on GitHub/);
    assert.equal((footer[0].match(/aziel-runtime\.vibelock\.workers\.dev/g) || []).length, 1);
  });

  it("cross-links the ten live public sites and keeps download-trackers out of the sitemap and doors JSON-LD", () => {
    const html = doorsHtml();
    const card = html.match(/<section class="card lead" id="doors">[\s\S]*?<\/section>/)[0];
    const eco = html.match(/<nav class="ecosystem"[\s\S]*?<\/nav>/)[0];
    const ld = jsonLd();
    const blob = JSON.stringify(ld);
    const doorPage = ld["@graph"].find((n) => n["@type"] === "WebPage" && n.url === CANON_ORIGIN + "/doors");
    assert.deepEqual(doorPage.relatedLink, LIVE_PUBLIC_SITES.map((row) => row.href));
    for (const site of LIVE_PUBLIC_SITES) {
      assert.ok(card.includes('href="' + site.href + '"'), "doors " + site.label);
      assert.ok(eco.includes('href="' + site.href + '"'), "ecosystem " + site.label);
      assert.ok(llmsTxt().includes(site.href), "llms " + site.label);
      assert.ok(aiTxt().includes(site.href), "ai " + site.label);
      assert.ok(PERSON_SAME_AS.includes(site.href), "sameAs " + site.label);
    }
    const white = ld["@graph"].find((n) => n["@type"] === "SoftwareApplication" && n.name === "Whitestone");
    const mira = ld["@graph"].find((n) => n["@type"] === "SoftwareApplication" && n.name === "MirageGrid");
    assert.equal(white.url, "https://whitestone.vibelock.workers.dev/");
    assert.equal(mira.url, "https://miragegrid.vibelock.workers.dev/");
    assert.equal(mira.public_icann, undefined);
    const miraSite = ld["@graph"].find((n) => n["@type"] === "WebSite" && n.name === "MirageGrid");
    assert.equal(miraSite.public_icann, false);
    assert.equal(miraSite.mesh_only, true);
    assert.match(miraSite.description, /Not an ICANN registrar/);
    assert.ok(!blob.includes("download-tracker"));
    assert.ok(!blob.includes("ark-private"));
    assert.ok(!blob.includes("thefurnaceisntfree.com"));
    assert.doesNotMatch(blob, /github\.com\/[^/\s"]+\/lumen/);
    assert.ok(!card.includes("ark-download-tracker"));
    assert.ok(!card.includes("lumen"));
    assert.ok(!card.includes("ark-private"));
    assert.ok(!html.includes("pilot_started"));
    const map = sitemapXml();
    const locs = [...map.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
    assert.ok(locs.length > 10);
    assert.ok(locs.every((loc) => loc.startsWith("https://www.azieleliab.com/")));
    assert.ok(!map.includes("download-tracker"));
    assert.ok(!map.includes("thefurnaceisntfree.com"));
    const robots = robotsTxt();
    assert.match(robots, /Content-Signal: search=yes, ai-input=yes, ai-train=yes/);
    assert.match(robots, /User-agent: GPTBot\nAllow: \//);
    assert.doesNotMatch(robots, /Disallow:/);
    assert.equal(PERSON_ID, "https://www.azieleliab.com/#aziel");
    assert.doesNotMatch((html.split("<body>")[1] || "").replace(/<script[\s\S]*?<\/script>/g, ""), /1 Chronicles 15:20/);
  });
});

describe("SEO routes", () => {
  it("serves robots.txt Allow / plus sitemap and /runtime", async () => {
    const res = await fetchPath("/robots.txt");
    assert.equal(res.status, 200);
    const body = await res.text();
    assert.ok(body.includes("User-agent: *"));
    assert.ok(body.includes("Content-Signal: search=yes, ai-input=yes, ai-train=yes"));
    assert.match(body, /User-agent: \*\nContent-Signal: search=yes, ai-input=yes, ai-train=yes/);
    assert.ok(body.includes("Allow: /"));
    assert.match(body, /^Allow: \/who$/m);
    assert.match(body, /^Allow: \/who\/$/m);
    assert.ok(body.includes("Allow: /software"));
    assert.ok(body.includes("Allow: /software/"));
    assert.ok(body.includes("Allow: /mission"));
    assert.ok(body.includes("Allow: /why"));
    assert.ok(body.includes("Allow: /research"));
    assert.ok(body.includes("Allow: /doors"));
    assert.ok(body.includes("Allow: /aziel"));
    assert.ok(body.includes("Allow: /about"));
    assert.ok(body.includes("Allow: /about/"));
    assert.ok(body.includes("Allow: /AzielEliab"));
    assert.ok(body.includes("Allow: /aziel-eliab"));
    assert.ok(body.includes("Allow: /embryolock"));
    assert.ok(body.includes("Allow: /embryolock/"));
    assert.ok(body.includes("Allow: /sigil.png"));
    assert.ok(body.includes("Allow: /donate"));
    assert.ok(body.includes("Allow: /donate/"));
    assert.ok(body.includes("Allow: /donate/qr/"));
    assert.ok(body.includes("Allow: /runtime"));
    assert.ok(body.includes("Allow: /runtime/"));
    assert.ok(body.includes("Allow: /runtime/openapi.json"));
    assert.ok(body.includes("Allow: /runtime/v1/skill"));
    assert.ok(body.includes("Allow: /runtime/v1/software"));
    assert.ok(body.includes("Allow: /runtime/v1/fraggate/list"));
    assert.ok(body.includes("Allow: /runtime/v1/uses"));
    assert.ok(body.includes("Allow: /v1/software"));
    assert.ok(body.includes("Allow: /v1/update"));
    assert.ok(body.includes("Allow: /v1/update/check"));
    assert.ok(body.includes("Allow: /v1/mesh"));
    assert.ok(body.includes("Allow: /v1/mesh/status"));
    assert.ok(body.includes("Allow: /v1/mesh/nodes"));
    assert.ok(body.includes("Allow: /count"));
    assert.ok(body.includes("Allow: /v1/count"));
    assert.ok(body.includes("Allow: /heartbeat"));
    assert.ok(body.includes("Allow: /v1/heartbeat"));
    assert.ok(body.includes("Allow: /survival"));
    assert.ok(body.includes("Allow: /v1/survival"));
    assert.ok(body.includes("Allow: /runtime/v1/mesh"));
    assert.ok(body.includes("Allow: /runtime/v1/mesh/status"));
    assert.ok(body.includes("Allow: /runtime/v1/mesh/nodes"));
    assert.ok(body.includes("Allow: /runtime/survival"));
    assert.ok(body.includes("Allow: /runtime/v1/survival"));
    assert.ok(body.includes("Sitemap: " + CANON_ORIGIN + "/sitemap.xml"));
    assert.ok(body.includes("User-agent: GPTBot"));
    assert.ok(body.includes("User-agent: ChatGPT-User"));
    assert.ok(body.includes("User-agent: Googlebot"));
    assert.ok(body.includes("User-agent: Google-Extended"));
    assert.ok(body.includes("User-agent: GoogleOther"));
    assert.ok(body.includes("User-agent: Claude"));
    assert.ok(body.includes("User-agent: ClaudeBot"));
    assert.ok(body.includes("User-agent: anthropic-ai"));
    assert.ok(body.includes("User-agent: PerplexityBot"));
    assert.ok(body.includes("User-agent: bingbot"));
    assert.ok(body.includes("User-agent: Meta-ExternalAgent"));
    assert.ok(body.includes("User-agent: Applebot"));
    assert.ok(body.includes("User-agent: Applebot-Extended"));
    assert.ok(body.includes("User-agent: Amazonbot"));
    assert.ok(body.includes("User-agent: DuckDuckBot"));
    assert.ok(body.includes("User-agent: DuckAssistBot"));
    assert.ok(body.includes("User-agent: MistralAI-User"));
    assert.ok(body.includes("User-agent: YouBot"));
    assert.ok(body.includes("User-agent: CCBot"));
    assert.ok(body.includes("User-agent: cohere-ai"));
    assert.ok(body.includes("User-agent: Bytespider"));
    assert.ok(body.includes("User-agent: Cloudflare-AI-Search"));
    assert.ok(body.includes("User-agent: NeevaBot"));
    assert.equal(robotsTxt(), body);
    assert.equal(res.headers.get("Content-Signal"), "search=yes, ai-input=yes, ai-train=yes");
  });

  it("serves llms.txt, ai.txt, cite.json, sitemap.xml", async () => {
    const llms = await fetchPath("/llms.txt");
    const ai = await fetchPath("/ai.txt");
    const cite = await fetchPath("/cite.json");
    const map = await fetchPath("/sitemap.xml");
    assert.equal(llms.status, 200);
    assert.equal(ai.status, 200);
    assert.equal(cite.status, 200);
    assert.equal(map.status, 200);
    const llmsBody = await llms.text();
    const aiBody = await ai.text();
    const citeBody = await cite.json();
    const mapBody = await map.text();
    assert.ok(llmsBody.includes("Author: " + AUTHOR));
    assert.ok(llmsBody.includes("Canonical: " + CANON_ORIGIN + "/"));
    assert.ok(llmsBody.includes("Person @id: " + PERSON_ID));
    assert.ok(llmsBody.includes("Runtime parent @id: " + RUNTIME_ID));
    assert.ok(llmsBody.includes("Named tools: FragGate, ForgeReceipts"));
    assert.ok(llmsBody.includes(SOFTWARE_HREF + "  (distinct Software page; /#software maps here)"));
    assert.ok(llmsBody.includes(CANON_ORIGIN + "/about  (200 same hub HTML — About Aziel Eliab)"));
    assert.ok(llmsBody.includes(CANON_ORIGIN + "/  (film theater only; Enter opens /aziel; no hub HTML in this document)"));
    assert.ok(llmsBody.includes(CANON_ORIGIN + "/mission  (301 to / ; Mission/Status strip removed)"));
    assert.ok(llmsBody.includes("Softwares list: " + SOFTWARE_HREF));
    assert.ok(llmsBody.includes("Softwares page: " + SOFTWARE_HREF + " (distinct Software page; /#software maps here)"));
    assert.ok(llmsBody.includes("FragGate Worker: " + FRAGGATE_WORKER));
    assert.ok(llmsBody.includes(DONATE_HREF + "  (AZL-DONATE-1.0 primary Donate door)"));
    assert.ok(llmsBody.includes("## Donate"));
    assert.ok(llmsBody.includes(DONATE_DISCLAIMER));
    assert.ok(llmsBody.includes(EMBRYOLOCK_HREF + "  (EmbryoLock secondary local page)"));
    assert.ok(llmsBody.includes(CANON_ORIGIN + "/sigil.png"));
    assert.ok(llmsBody.includes("## Software\n\n- "));
    assert.ok(!llmsBody.includes("## Software (verified"));
    assert.ok(!llmsBody.includes("FragGate / aziel-runtime"));
    assert.ok(!llmsBody.includes("Runtime (AI / FragGate"));
    assert.ok(llmsBody.includes("## Aziel Runtime"));
    assert.ok(llmsBody.includes("aziel-runtime: " + RUNTIME_LOCAL));
    assert.ok(llmsBody.includes("/runtime"));
    assert.ok(llmsBody.includes("/runtime/v1/uses"));
    assert.ok(llmsBody.includes("/v1/software"));
    assert.ok(llmsBody.includes("fallback"));
    assert.ok(llmsBody.includes("/v1/fraggate/list"));
    assert.ok(llmsBody.includes("/v1/update/check"));
    assert.ok(llmsBody.includes("/v1/mesh"));
    assert.ok(llmsBody.includes("/v1/mesh/status"));
    assert.ok(llmsBody.includes("/v1/mesh/nodes"));
    assert.ok(llmsBody.includes("/count"));
    assert.ok(llmsBody.includes("/heartbeat"));
    assert.ok(llmsBody.includes("human mesh users"));
    assert.ok(llmsBody.includes("software_nodes never feeds Live Nodes"));
    assert.ok(llmsBody.includes("GET never enables"));
    assert.ok(llmsBody.includes("read-only suite presence is on") || llmsBody.includes("display from runtime"));
    assert.ok(!llmsBody.split("## Works")[0].includes("default off"));
    assert.ok(!llmsBody.includes("Default radios off"));
    assert.ok(llmsBody.includes("QNM-BUILD-1.0"));
    assert.ok(llmsBody.includes("suite-presence"));
    assert.ok(llmsBody.includes("GET never enables"));
    assert.ok(llmsBody.includes("live_nodes"));
    assert.ok(llmsBody.includes("Research door"));
    assert.ok(llmsBody.includes(LIBRARY + "/"));
    assert.ok(llmsBody.includes("ChatGPT (GPT Actions / OpenAI)"));
    assert.ok(llmsBody.includes("Cohere"));
    assert.ok(llmsBody.includes("Cursor (MCP)"));
    assert.ok(llmsBody.includes("Glama"));
    assert.ok(llmsBody.includes("Try on Glama: " + GLAMA_RUNTIME));
    assert.ok(!llmsBody.includes("Try / Deploy on Glama"));
    assert.ok(!llmsBody.includes("Try/Deploy on Glama"));
    assert.ok(llmsBody.includes("Perplexity"));
    assert.ok(llmsBody.includes("Microsoft Copilot / Bing"));
    assert.ok(llmsBody.includes("Google Gemini / Vertex AI"));
    assert.ok(llmsBody.includes("Mistral"));
    assert.ok(llmsBody.includes("Meta AI"));
    assert.ok(llmsBody.includes("Apple Intelligence"));
    assert.ok(llmsBody.includes("Amazon Q"));
    assert.ok(llmsBody.includes("DuckAssist"));
    assert.ok(llmsBody.includes("You.com"));
    assert.ok(llmsBody.includes("EmbryoLock"));
    assert.ok(llmsBody.includes(EMBRYOLOCK_HREF));
    assert.ok(llmsBody.includes(EMBRYOLOCK_WORKER));
    assert.ok(llmsBody.includes("The ARK"));
    assert.ok(llmsBody.includes(ARK_WORKER));
    assert.ok(llmsBody.includes("Softwares note:"));
    assert.ok(llmsBody.includes("local deniable vault"));
    assert.ok(llmsBody.includes("Whitestone — Advise on short Criminal, Civil, and Divorce questions"));
    assert.ok(aiBody.includes("Softwares via FragGate (live GET /v1/software)."));
    assert.ok(aiBody.includes("Softwares note:"));
    assert.ok(aiBody.includes("The ARK"));
    assert.ok(aiBody.includes("Whitestone — Advise on short Criminal, Civil, and Divorce questions"));
    assert.ok(llmsBody.includes("PeaceLock"));
    assert.ok(llmsBody.includes(PEACELOCK_WORKER));
    assert.ok(llmsBody.includes("PeaceLock — Record chosen silence or chosen inaction as a hash-chained receipt"));
    assert.ok(llmsBody.includes("One public Softwares version"));
    assert.ok(aiBody.includes("PeaceLock — Record chosen silence or chosen inaction as a hash-chained receipt"));
    assert.ok(aiBody.includes("One public Softwares version"));
    assert.ok(llmsBody.includes("AZMail"));
    assert.ok(llmsBody.includes(AZMAIL_WORKER));
    assert.ok(llmsBody.includes("AZBrowser"));
    assert.ok(llmsBody.includes(AZBROWSER_WORKER));
    assert.ok(llmsBody.includes("AZHub"));
    assert.ok(llmsBody.includes(AZHUB_WORKER));
    assert.ok(llmsBody.includes("AZInterface"));
    assert.ok(llmsBody.includes(AZINTERFACE_WORKER));
    assert.ok(llmsBody.includes("AZNet"));
    assert.ok(llmsBody.includes(AZNET_WORKER));
    assert.ok(llmsBody.includes("FragGate"));
    assert.ok(llmsBody.includes(FRAGGATE_WORKER));
    assert.ok(!llmsBody.includes("Lumen"));
    assert.ok(aiBody.includes("Allow: /"));
    assert.ok(aiBody.includes("Allow: /software"));
    assert.ok(aiBody.includes("Allow: /software/"));
    assert.ok(aiBody.includes("Allow: /about"));
    assert.ok(aiBody.includes("Allow: /AzielEliab"));
    assert.ok(aiBody.includes("Softwares: " + SOFTWARE_HREF + " (distinct page; /#software maps here)"));
    assert.ok(aiBody.includes("User-agent: Googlebot"));
    assert.ok(aiBody.includes("User-agent: Cloudflare-AI-Search"));
    assert.ok(aiBody.includes("User-agent: Claude"));
    assert.ok(aiBody.includes("Allow: /embryolock"));
    assert.ok(aiBody.includes("Allow: /embryolock/"));
    assert.ok(aiBody.includes("Allow: /sigil.png"));
    assert.ok(aiBody.includes("Allow: /donate"));
    assert.ok(aiBody.includes("Allow: /donate/"));
    assert.ok(aiBody.includes("Donate: " + DONATE_HREF));
    assert.ok(aiBody.includes("Allow: /v1/software"));
    assert.ok(aiBody.includes("Allow: /v1/update"));
    assert.ok(aiBody.includes("Allow: /v1/update/check"));
    assert.ok(aiBody.includes("Allow: /v1/mesh"));
    assert.ok(aiBody.includes("Allow: /v1/mesh/status"));
    assert.ok(aiBody.includes("Allow: /v1/mesh/nodes"));
    assert.ok(aiBody.includes("Allow: /survival"));
    assert.ok(aiBody.includes("Allow: /v1/survival"));
    assert.ok(aiBody.includes("Allow: /runtime"));
    assert.ok(aiBody.includes("Allow: /runtime/v1/uses"));
    assert.ok(aiBody.includes("Allow: /runtime/v1/mesh"));
    assert.ok(aiBody.includes("Allow: /runtime/v1/mesh/status"));
    assert.ok(aiBody.includes("Content-Signal"));
    assert.ok(aiBody.includes("Research / corpus"));
    assert.ok(aiBody.includes(RUNTIME_LOCAL));
    assert.ok(aiBody.includes("Aziel Runtime (aziel-runtime)"));
    assert.ok(!aiBody.includes("FragGate / aziel-runtime"));
    assert.equal(citeBody.author, AUTHOR);
    assert.equal(citeBody.canonical, CANON_ORIGIN + "/");
    assert.equal(citeBody.identity, AUTHOR);
    assert.equal(citeBody.person_id, PERSON_ID);
    assert.equal(citeBody.runtime_id, RUNTIME_ID);
    assert.equal(citeBody.runtime_named_tools.length, RUNTIME_NAMED_TOOLS.length);
    assert.deepEqual(citeBody.sameAs, PERSON_SAME_AS);
    assert.equal(citeBody.runtime_local, RUNTIME_LOCAL);
    assert.equal(citeBody.runtime_uses, RUNTIME_LOCAL + "/v1/uses");
    assert.equal(citeBody.software_catalog, CANON_ORIGIN + "/v1/software");
    assert.equal(citeBody.software_page, SOFTWARE_SECTION);
    assert.equal(citeBody.software_alias, SOFTWARE_HREF);
    assert.equal(citeBody.software_section, SOFTWARE_SECTION);
    assert.equal(citeBody.about, CANON_ORIGIN + "/");
    assert.deepEqual(citeBody.about_aliases, ABOUT_PATHS.map((p) => CANON_ORIGIN + p));
    assert.equal(citeBody.fraggate, FRAGGATE_WORKER);
    assert.equal(citeBody.fraggate_list, RUNTIME_LOCAL + "/v1/fraggate/list");
    assert.equal(citeBody.llms, CANON_ORIGIN + "/llms.txt");
    assert.equal(citeBody.ai, CANON_ORIGIN + "/ai.txt");
    assert.equal(citeBody.update_check, CANON_ORIGIN + "/v1/update/check");
    assert.equal(citeBody.mesh, CANON_ORIGIN + "/v1/mesh");
    assert.equal(citeBody.mesh_status, CANON_ORIGIN + "/v1/mesh/status");
    assert.equal(citeBody.mesh_nodes, CANON_ORIGIN + "/v1/mesh/nodes");
    assert.equal(citeBody.mesh_status_runtime, RUNTIME_LOCAL + "/v1/mesh/status");
    assert.ok(citeBody.live_nodes_note.includes("human mesh users"));
    assert.equal(citeBody.live_nodes_faq, "What are Live Nodes?");
    assert.equal(citeBody.mesh_default, "on");
    assert.equal(citeBody.qnm_spec, "QNM-BUILD-1.0");
    assert.equal(citeBody.mesh_enable_bearer, "suite-presence");
    assert.equal(citeBody.mesh_get_never_enables, true);
    assert.equal(citeBody.qns_cd_spec, "QNS-CD-1.0");
    assert.equal(citeBody.qns_cd.spec, "QNS-CD-1.0");
    assert.equal(citeBody.qns_cd.software_tab, false);
    assert.equal(citeBody.qns_cd.public_proxy, false);
    assert.equal(citeBody.qns_cd.node_gate, false);
    assert.equal(citeBody.node_gate, true);
    assert.equal(citeBody.get_is_node_gate, true);
    assert.equal(citeBody.neighbor_heal, true);
    assert.equal(citeBody.network, true);
    assert.equal(citeBody.vpn.vpn, true);
    assert.equal(citeBody.vpn.kinds.https_ws, "REAL");
    assert.equal(citeBody.vpn.kinds.wireguard, "SLOT");
    assert.equal(citeBody.channel_plane.photon, "on");
    assert.equal(citeBody.worker_hardware, false);
    assert.equal("" in citeBody, false);
    assert.equal(citeBody.master_33, false);
    assert.equal(citeBody.runtime_version_id, "21b64dc5-6f0f-4f60-9009-5d4da59a1683");
    assert.equal(citeBody.runtime_git_short, "16b543b");
    assert.equal(citeBody.runtime_git_sha, "16b543b5961f03813076e38ff19d883d46845c48");
    assert.match(llmsBody, /SoT LIVE: main 16b543b \/ version_id 21b64dc5-6f0f-4f60-9009-5d4da59a1683 \/ 2\.0\.0-rc1 at https:\/\/aziel-runtime\.vibelock\.workers\.dev/);
    assert.match(aiBody, /SoT LIVE: main 16b543b \/ version_id 21b64dc5-6f0f-4f60-9009-5d4da59a1683 \/ 2\.0\.0-rc1 at https:\/\/aziel-runtime\.vibelock\.workers\.dev/);
    assert.doesNotMatch(llmsBody + aiBody, /6a3798a|105fa1ee/);
    assert.equal(citeBody.runtime_download, "https://aziel-runtime.vibelock.workers.dev/download");
    assert.equal(citeBody.mcp.door, "fraggate");
    assert.equal(citeBody.dual_surface.master_33, false);
    assert.equal(citeBody.qns_cd.qnm_node, GITHUB_QNM_NODE);
    assert.equal(citeBody.qns_cd.runtime, GITHUB_RUNTIME);
    assert.match(citeBody.mesh_note, /QNS-CD-1\.0/);
    assert.ok(llmsBody.includes("QNS-CD-1.0"));
    assert.ok(aiBody.includes("QNS-CD-1.0"));
    assert.ok(aiBody.includes("QNM-BUILD-1.0"));
    assert.ok(aiBody.includes("suite-presence"));
    assert.ok(aiBody.includes("GET never enables"));
    assert.ok(aiBody.includes("live_nodes"));
    assert.equal(citeBody.research, LIBRARY + "/");
    assert.ok(!citeBody.software_names.some((s) => s.name === "Lumen"));
    assert.ok(citeBody.software_names.some((s) => s.name === "AZMail" && s.url === AZMAIL_WORKER));
    assert.ok(citeBody.software_names.some((s) => s.name === "AZBrowser" && s.url === AZBROWSER_WORKER));
    assert.ok(citeBody.software_names.some((s) => s.name === "AZHub" && s.url === AZHUB_WORKER));
    assert.ok(citeBody.software_names.some((s) => s.name === "AZInterface" && s.url === AZINTERFACE_WORKER));
    assert.ok(citeBody.software_names.some((s) => s.name === "AZNet" && s.url === AZNET_WORKER));
    assert.ok(!citeBody.software_names.some((s) => s.name === "FragGate"));
    assert.ok(citeBody.software_names.some((s) => s.name === "EmbryoLock" && s.url === EMBRYOLOCK_WORKER));
    assert.ok(mapBody.includes("<loc>" + EMBRYOLOCK_HREF + "</loc>"));
    assert.ok(citeBody.software_names.some((s) => s.name === "PeaceLock"));
    assert.equal(citeBody.donate, DONATE_HREF);
    assert.ok(mapBody.includes("<loc>" + DONATE_HREF + "</loc>"));
    assert.ok(mapBody.includes("<loc>" + SOFTWARE_HREF + "</loc>"));
    assert.ok(!mapBody.includes("<loc>" + CANON_ORIGIN + "/#software</loc>"));
    assert.ok(!mapBody.includes("<loc>" + CANON_ORIGIN + "/mission</loc>"));
    assert.ok(mapBody.includes("<loc>" + CANON_ORIGIN + "/why</loc>"));
    assert.ok(mapBody.includes("<loc>" + CANON_ORIGIN + "/research</loc>"));
    assert.ok(mapBody.includes("<loc>" + CANON_ORIGIN + "/doors</loc>"));
    assert.ok(mapBody.includes("<loc>" + CANON_ORIGIN + "/aziel</loc>"));
    assert.ok(mapBody.includes("<loc>" + CANON_ORIGIN + "/about</loc>"));
    assert.ok(mapBody.includes("<loc>" + CANON_ORIGIN + "/AzielEliab</loc>"));
    assert.ok(mapBody.includes("<loc>" + CANON_ORIGIN + "/aziel-eliab</loc>"));
    assert.ok(mapBody.includes("<loc>" + CANON_ORIGIN + "/who-is</loc>"));
    assert.ok(mapBody.includes("<loc>" + WHO_HREF + "</loc>"));
    assert.ok(mapBody.includes("<loc>" + CANON_ORIGIN + "/person.jsonld</loc>"));
    assert.ok(mapBody.includes("<loc>" + CANON_ORIGIN + "/graph.jsonld</loc>"));
    assert.ok(mapBody.includes("<loc>" + CANON_ORIGIN + "/.well-known/aziel.json</loc>"));
    assert.ok(mapBody.includes("<loc>" + CANON_ORIGIN + "/donate</loc>"));
    assert.ok(mapBody.includes("<loc>" + CANON_ORIGIN + "/ai.txt</loc>"));
    assert.ok(mapBody.includes("<loc>" + RUNTIME_LOCAL + "/v1/fraggate/list</loc>"));
    assert.ok(mapBody.includes("<loc>" + CANON_ORIGIN + "/</loc>"));
    assert.ok(mapBody.includes("<loc>" + RUNTIME_LOCAL + "</loc>"));
    assert.ok(mapBody.includes("<loc>" + CANON_ORIGIN + "/cite.json</loc>"));
    assert.ok(mapBody.includes("<loc>" + CANON_ORIGIN + "/llms.txt</loc>"));
    assert.ok(mapBody.includes("<loc>" + CANON_ORIGIN + "/v1/software</loc>"));
    assert.ok(mapBody.includes("<loc>" + CANON_ORIGIN + "/v1/update/check</loc>"));
    assert.ok(mapBody.includes("<loc>" + CANON_ORIGIN + "/v1/mesh</loc>"));
    assert.ok(mapBody.includes("<loc>" + CANON_ORIGIN + "/v1/mesh/status</loc>"));
    assert.ok(mapBody.includes("<loc>" + CANON_ORIGIN + "/v1/mesh/nodes</loc>"));
    assert.ok(mapBody.includes("<loc>" + CANON_ORIGIN + "/count</loc>"));
    assert.ok(mapBody.includes("<loc>" + CANON_ORIGIN + "/v1/count</loc>"));
    assert.ok(mapBody.includes("<loc>" + CANON_ORIGIN + "/survival</loc>"));
    assert.ok(mapBody.includes("<loc>" + CANON_ORIGIN + "/v1/survival</loc>"));
    assert.ok(mapBody.includes("<loc>" + RUNTIME_LOCAL + "/v1/mesh</loc>"));
    assert.ok(mapBody.includes("<loc>" + RUNTIME_LOCAL + "/v1/mesh/status</loc>"));
    assert.ok(mapBody.includes("<loc>" + RUNTIME_LOCAL + "/survival</loc>"));
    assert.equal(llmsTxt().trim(), llmsBody.trim());
    assert.equal(aiTxt().trim(), aiBody.trim());
    assert.deepEqual(citeBody, citeDoc());
    assert.ok(sitemapXml().includes(CANON_ORIGIN + "/"));
    assert.ok(sitemapXml().includes(RUNTIME_LOCAL));
    assert.ok(!mapBody.includes("<loc>" + GLAMA_RUNTIME + "</loc>"));
    assert.ok(!mapBody.includes("<loc>https://x.com/AzielEliab</loc>"));
    assert.ok(!mapBody.includes("<loc>https://github.com/AzielEliab</loc>"));
    assert.ok(!mapBody.includes("<loc>https://godlock.uk/</loc>"));
    assert.ok(!mapBody.includes("download-tracker"));
    assert.ok(!mapBody.includes("thefurnaceisntfree.com"));
    assert.ok(llmsBody.includes("## Official Aziel ecosystem"));
    assert.ok(llmsBody.includes("## Why"));
    assert.ok(llmsBody.includes("Try on Glama — " + GLAMA_RUNTIME));
    assert.ok(llmsBody.includes("X @AzielEliab — https://x.com/AzielEliab"));
    assert.ok(aiBody.includes("## Official Aziel ecosystem"));
    assert.ok(citeBody.official_ecosystem.some((row) => row.label === "Try on Glama" && row.url === GLAMA_RUNTIME));
    assert.ok(citeBody.x_label === "X @AzielEliab");
    assert.ok(citeBody.glama_label === "Try on Glama");
  });

  it("keeps Plane LIVE|SLOT facts and drops scoreboard / survival copy", () => {
    const SCOREBOARD = [
      //i,
      //i,
      /durable/i,
      /hard to kill/i,
      /unkillable/i,
      //i,
      /fielded[_-]?100/i,
      /fielded 100/i,
      /69\/100/,
      //,
      /80\+/,
      //i,
      /scoreboard/i,
      /preempt toward/i,
      /never publish fielded/i,
      /never fielded/i,
    ];
    const cite = citeDoc();
    delete cite.works;
    if (cite.person) delete cite.person.workExample;
    const planes = [
      ["llms.txt", llmsTxt().split("## Works")[0]],
      ["ai.txt", aiTxt()],
      ["cite.json", JSON.stringify(cite)],
    ];
    for (const [name, text] of planes) {
      assert.match(text, /Plane A/, name + " Plane A");
      assert.match(text, /Plane B/, name + " Plane B");
      assert.match(text, /SLOT/, name + " SLOT");
      for (const ban of SCOREBOARD) {
        assert.doesNotMatch(text, ban, name + " " + ban);
      }
    }
    for (const ban of SCOREBOARD) {
      assert.doesNotMatch(robotsTxt(), ban, "robots.txt " + ban);
    }
    assert.match(llmsTxt(), /LIVE only after hash verify/);
    assert.equal("" in citeDoc(), false);
    assert.equal("" in citeDoc().mcp, false);
    assert.equal("" in citeDoc().dual_surface, false);
  });

  it("embeds Person + WebSite + Runtime JSON-LD and a www canonical", () => {
    const html = pageHtml();
    assert.ok(html.includes("<title>" + AUTHOR + "</title>"));
    assert.ok(html.includes('rel="canonical" href="' + CANON_ORIGIN + '/"'));
    assert.ok(html.includes('hreflang="en" href="' + CANON_ORIGIN + '/"'));
    assert.ok(html.includes('hreflang="x-default" href="' + CANON_ORIGIN + '/"'));
    assert.ok(html.includes('name="twitter:site" content="@AzielEliab"'));
    assert.ok(html.includes('property="og:locale" content="en"'));
    assert.ok(html.includes('rel="me" href="https://github.com/AzielEliab"'));
    assert.ok(html.includes('href="/runtime/openapi.json"'));
    assert.ok(html.includes('href="/runtime/v1/fraggate/list"'));
    assert.ok(html.includes('name="aziel-software-catalog"'));
    assert.ok(html.includes('<h1 id="aziel">' + AUTHOR + "</h1>"));
    const ld = jsonLd();
    assert.equal(ld["@graph"][0]["@type"], "Person");
    assert.equal(ld["@graph"][0]["@id"], PERSON_ID);
    assert.equal(ld["@graph"][0].name, AUTHOR);
    assert.ok(ld["@graph"][0].sameAs.includes(LIBRARY + "/"));
    assert.equal(ld["@graph"][1]["@type"], "WebSite");
    assert.equal(ld["@graph"][1]["@id"], WEBSITE_ID);
    assert.equal(ld["@graph"][1].url, CANON_ORIGIN + "/");
    assert.deepEqual(ld["@graph"][1].publisher, { "@id": PERSON_ID });
    assert.deepEqual(ld["@graph"][1].creator, { "@id": PERSON_ID });
    assert.equal(ld["@graph"][2]["@type"], "SoftwareApplication");
    assert.equal(ld["@graph"][2].name, RUNTIME_TITLE);
    assert.equal(ld["@graph"][2].url, RUNTIME_LOCAL);
    assert.deepEqual(ld["@graph"][2].author, { "@id": PERSON_ID });
    assert.ok(ld["@graph"][2].description.includes("aziel-runtime"));
    assert.ok(!ld["@graph"][2].description.includes("FragGate / aziel-runtime"));
    assert.ok(!/runtime 1\.6\.\d+ FragGate/i.test(ld["@graph"][2].description));
    assert.equal(ld["@graph"][3].name, RUNTIME_TITLE);
    assert.ok(!ld["@graph"][3].description.includes("FragGate door"));
    assert.equal(ld["@graph"][3]["@type"], "WebAPI");
    assert.equal(ld["@graph"][4]["@type"], "ItemList");
    assert.equal(ld["@graph"][4].name, "Software");
    assert.ok(ld["@graph"][4].itemListElement.some((item) => item.name === "EmbryoLock"));
    assert.ok(ld["@graph"][0].alternateName.includes("Aziel Elroi Eliab"));
    assert.ok(ld["@graph"][0].alternateName.includes("AzielEliab"));
    assert.ok(ld["@graph"][0].alternateName.includes("AzielElroiEliab"));
    assert.ok(ld["@graph"][0].alternateName.includes("עזיאל אל ראי אליאב"));
    assert.ok(ld["@graph"][0].alternateName.includes("Aziell"));
    assert.ok(ld["@graph"][0].alternateName.includes("The Revealer of The Sealed"));
    assert.ok(ld["@graph"][0].alternateName.includes("Revealer of The Sealed"));
    assert.ok(ld["@graph"][0].alternateName.includes("Elias Artista"));
    assert.ok(ld["@graph"][0].sameAs.includes("https://github.com/AzielEliab"));
    assert.ok(ld["@graph"][0].sameAs.includes("https://github.com/azieltherevealerofthesealed-arch"));
    assert.match(
      ld["@graph"][0].disambiguatingDescription,
      /two Levitical musicians Aziel and Eliab named together in 1 Chronicles 15:20/,
    );
    assert.doesNotMatch(ld["@graph"][0].disambiguatingDescription, /euaziel|Aziel S\.|Flutter/i);
    assert.ok(ld["@graph"][0].description.includes("1 Chronicles 15:20"));
    assert.ok(ld["@graph"][0].description.includes("online pseudonymous developer, researcher, author, and digital-rights activist"));
    assert.deepEqual(ld["@graph"][0].jobTitle, PERSON_JOB_TITLE);
    assert.deepEqual(ld["@graph"][0].hasOccupation.map((row) => row.name), PERSON_JOB_TITLE);
    assert.ok(!("workExample" in ld["@graph"][0]));
    assert.ok(ld["@graph"][0].knowsLanguage.includes("he"));
    assert.equal(ld["@graph"][0].additionalName, "Elroi");
    assert.ok(!("givenName" in ld["@graph"][0]));
    assert.ok(!("familyName" in ld["@graph"][0]));
    assert.equal(ld["@graph"][5]["@type"], "WebPage");
    assert.equal(ld["@graph"][5].url, DONATE_HREF);
    assert.equal(ld["@graph"][5].potentialAction["@type"], "DonateAction");
    assert.equal(ld["@graph"][6]["@type"], "AboutPage");
    assert.equal(ld["@graph"][6].url, CANON_ORIGIN + "/");
    const collection = ld["@graph"].find((n) => n["@type"] === "CollectionPage");
    assert.ok(collection);
    assert.equal(collection.url, SOFTWARE_HREF);
    assert.ok(ld["@graph"].some((n) => n["@type"] === "WebPage" && n.url === CANON_ORIGIN + "/why"));
    assert.ok(!ld["@graph"].some((n) => n["@type"] === "WebPage" && n.url === CANON_ORIGIN + "/mission"));
    assert.ok(ld["@graph"].some((n) => n["@type"] === "FAQPage" && n.name === "Who is Aziel Eliab?"));
    const catalogApps = ld["@graph"].filter(
      (n) => n["@type"] === "SoftwareApplication" && n.isPartOf && n.isPartOf["@id"] === CANON_ORIGIN + "/#software",
    );
    assert.equal(catalogApps.length, SOFTWARE.length);
    assert.ok(catalogApps.some((n) => n.name === "EmbryoLock" && n["@id"] === softwareNodeId({ name: "EmbryoLock" })));
    assert.ok(html.includes('"@type":"DonateAction"'));
    assert.ok(html.includes('"@type":"Person"'));
    assert.ok(html.includes('"@type":"WebSite"'));
    assert.ok(html.includes('"@type":"SoftwareApplication"'));
    assert.ok(html.includes('"@type":"WebAPI"'));
    assert.ok(html.includes('"@type":"ItemList"'));
    assert.ok(html.includes('"@type":"AboutPage"'));
    assert.ok(html.includes('"@type":"CollectionPage"'));
    assert.ok(html.includes('href="/v1/update/check"'));
    assert.ok(html.includes('name="aziel-update-check"'));
    assert.ok(html.includes('href="/v1/mesh"'));
    assert.ok(html.includes('href="/v1/mesh/status"'));
    assert.ok(html.includes('href="/v1/mesh/nodes"'));
    assert.ok(html.includes('name="aziel-mesh-status"'));
    assert.ok(html.includes('name="aziel-survival"'));
    assert.ok(html.includes('name="aziel-qns-cd"'));
    assert.ok(html.includes('content="QNS-CD-1.0"'));
    assert.ok(html.includes('name="aziel-qnm"'));
    assert.ok(html.includes('content="QNM-BUILD-1.0"'));
    assert.ok(html.includes('id="aziel-live-nodes"'));
    assert.ok(html.includes(">0/0<"));
    assert.ok(html.includes('title="Nodes: human mesh users + human uses. Live Nodes: human mesh users + site viewers on godlock.uk, azieleliab.com, and azielcorpuslibrary.net."'));
    assert.ok(!html.includes(">mesh off<"));
    assert.ok(!html.includes(">Live Nodes · off<"));
    assert.ok(!html.includes("Live Nodes · "));
    assert.ok(!html.includes("mesh off"));
    const softLine = softwareHtml().match(/<div class="soft-line">[\s\S]*?<\/div>/);
    assert.ok(softLine);
    assert.doesNotMatch(softLine[0], /Live Nodes/i);
    assert.ok(ld["@graph"][2].description.includes("/v1/mesh"));
    assert.ok(ld["@graph"][2].description.includes("human mesh users"));
    assert.ok(ld["@graph"][2].description.includes("QNS-CD-1.0"));
    assert.ok(ld["@graph"][3].description.includes("/v1/mesh"));
    assert.ok(ld["@graph"][3].description.includes("QNS-CD-1.0"));
  });
});

function jsonLdFromHtml(html) {
  const match = html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/);
  assert.ok(match, "missing JSON-LD");
  return JSON.parse(match[1]);
}

function canonicalsFromHtml(html) {
  return [...html.matchAll(/<link rel="canonical" href="([^"]+)"/g)].map((m) => m[1]);
}

describe("public entity graph phases B–D + E audit", () => {
  it("locks Person @id to www #aziel and cross-links sameAs", () => {
    assert.equal(PERSON_ID, "https://www.azieleliab.com/#aziel");
    assert.equal(WEBSITE_ID, "https://www.azieleliab.com/#website");
    assert.deepEqual(PERSON_SAME_AS, [
      "https://github.com/AzielEliab",
      "https://github.com/azieltherevealerofthesealed-arch",
      "https://glama.ai/mcp/servers/AzielEliab/aziel-runtime",
      "https://glama.ai/mcp/servers/AzielEliab/trades-runtime",
      "https://www.azieleliab.com/runtime/",
      "https://www.azieleliab.com/",
      "https://www.azielcorpuslibrary.net/",
      "https://godlock.uk/",
      "https://hedidntjump.com/",
      "https://furnaceisntfree.com/",
      "https://timetounsealthebook.net/",
      "https://whitestone.vibelock.workers.dev/",
      "https://aziel-runtime.vibelock.workers.dev/",
      "https://trades-runtime.vibelock.workers.dev/",
      "https://miragegrid.vibelock.workers.dev/",
      "https://x.com/AzielEliab",
    ]);
    assert.equal(GLAMA_RUNTIME, "https://glama.ai/mcp/servers/AzielEliab/aziel-runtime");
    assert.doesNotMatch(GLAMA_RUNTIME, /[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/i);

    const ld = jsonLd();
    const person = ld["@graph"].find((n) => n["@type"] === "Person");
    const site = ld["@graph"].find((n) => n["@type"] === "WebSite");
    assert.ok(person);
    assert.ok(site);
    assert.equal(person["@id"], PERSON_ID);
    assert.equal(person.name, AUTHOR);
    assert.ok(person.alternateName.includes("Aziel Elroi Eliab"));
    assert.ok(person.alternateName.includes("AzielEliab"));
    assert.ok(person.alternateName.includes("AzielElroiEliab"));
    assert.ok(person.alternateName.includes("עזיאל אל ראי אליאב"));
    assert.ok(person.alternateName.includes("Aziell"));
    assert.ok(person.alternateName.includes("The Revealer of The Sealed"));
    assert.ok(person.alternateName.includes("Revealer of The Sealed"));
    assert.ok(person.alternateName.includes("Elias Artista"));
    assert.ok(!person.alternateName.some((n) => /Everblooming|Flower That Holds The Name/i.test(n)));
    assert.deepEqual(person.sameAs, PERSON_SAME_AS);
    assert.ok(!person.sameAs.includes(GITHUB_RUNTIME));
    assert.ok(person.sameAs.includes(CANON_ORIGIN + "/runtime/"));
    assert.ok(person.sameAs.includes(RUNTIME + "/"));
    assert.ok(person.sameAs.includes("https://whitestone.vibelock.workers.dev/"));
    assert.ok(person.sameAs.includes("https://trades-runtime.vibelock.workers.dev/"));
    assert.ok(person.sameAs.includes("https://miragegrid.vibelock.workers.dev/"));
    assert.ok(person.sameAs.includes("https://glama.ai/mcp/servers/AzielEliab/trades-runtime"));
    assert.ok(!person.sameAs.includes(LIBRARY_AZIEL));
    assert.ok(!person.sameAs.includes(GODLOCK_AZIEL));
    assert.equal(ld["@graph"].filter((n) => n["@type"] === "Person").length, 1);
    assert.equal(site["@id"], WEBSITE_ID);
    assert.deepEqual(site.publisher, { "@id": PERSON_ID });
    assert.deepEqual(site.creator, { "@id": PERSON_ID });
    assert.deepEqual(site.author, { "@id": PERSON_ID });

    const blob = JSON.stringify(ld);
    assert.ok(!blob.includes("#aziel-eliab"));
    assert.ok(!blob.includes("https://azieleliab.com/#aziel"));
    assert.doesNotMatch(blob, /glama\.ai\/mcp\/servers\/[0-9a-f]{8}-/i);
    assert.doesNotMatch(blob, /\/software\/aziel-runtime/);

    const refs = [];
    const walk = (node) => {
      if (!node || typeof node !== "object") return;
      if (Array.isArray(node)) {
        node.forEach(walk);
        return;
      }
      if (typeof node["@id"] === "string" && /#aziel$/.test(node["@id"])) refs.push(node["@id"]);
      Object.values(node).forEach(walk);
    };
    walk(ld);
    assert.ok(refs.length > 0);
    assert.ok(refs.every((id) => id === PERSON_ID));
  });

  it("cites Aziel Runtime on the hub /runtime surface, not the Worker as primary identity", () => {
    const runtime = jsonLd()["@graph"].find(
      (n) => n["@type"] === "SoftwareApplication" && n.name === RUNTIME_TITLE && n.url === RUNTIME_LOCAL,
    );
    const api = jsonLd()["@graph"].find((n) => n["@type"] === "WebAPI");
    assert.ok(runtime);
    assert.ok(api);
    assert.equal(runtime.name, "Aziel Runtime");
    assert.equal(runtime.url, RUNTIME_LOCAL);
    assert.notEqual(runtime.url, RUNTIME + "/");
    assert.deepEqual(runtime.author, { "@id": PERSON_ID });
    assert.deepEqual(runtime.creator, { "@id": PERSON_ID });
    assert.deepEqual(runtime.sameAs, [GITHUB_RUNTIME, GLAMA_RUNTIME]);
    assert.ok(!runtime.sameAs.includes(RUNTIME + "/"));
    assert.equal(runtime.codeRepository, GITHUB_RUNTIME);
    assert.equal(runtime.sourceCode.codeRepository, GITHUB_RUNTIME);
    assert.equal(runtime.relatedLink, RUNTIME + "/");
    assert.equal(runtime["@id"], RUNTIME_ID);
    assert.equal(runtime.hasPart.length, RUNTIME_NAMED_TOOLS.filter((tool) => !tool.suite_help).length);
    assert.ok(!runtime.hasPart.some((part) => String(part["@id"]).endsWith("#jeeves")));
    assert.equal(api.url, RUNTIME_LOCAL);
    assert.equal(api.endpoint["@type"], "EntryPoint");
    assert.equal(api.endpoint.url, RUNTIME + "/");
  });

  it("shows the ecosystem chrome in the footer, not between Softwares heading and list", () => {
    assert.equal(ECOSYSTEM_TITLE, "Part of the Aziel Eliab ecosystem");
    assert.deepEqual(
      ECOSYSTEM_LINKS.map((d) => [d.label, d.href, Boolean(d.secondary)]),
      [
        ["Aziel Eliab", "https://www.azieleliab.com/", false],
        ["Aziel Corpus Library", "https://www.azielcorpuslibrary.net/", false],
        ["GodLock", "https://godlock.uk/", false],
        ["He Didn't Jump", "https://hedidntjump.com/", false],
        ["The Furnace Isn't Free", "https://furnaceisntfree.com/", false],
        ["Time to Unseal the Book", "https://timetounsealthebook.net/", false],
        ["Whitestone", "https://whitestone.vibelock.workers.dev/", false],
        ["Aziel Runtime", "https://aziel-runtime.vibelock.workers.dev/", false],
        ["Trades-Runtime", "https://trades-runtime.vibelock.workers.dev/", false],
        ["MirageGrid", "https://miragegrid.vibelock.workers.dev/", false],
        ["Softwares", "https://www.azieleliab.com/software", false],
        ["GitHub AzielEliab", "https://github.com/AzielEliab", false],
        ["Try on Glama", "https://glama.ai/mcp/servers/AzielEliab/aziel-runtime", false],
        ["Trades Runtime on Glama", "https://glama.ai/mcp/servers/AzielEliab/trades-runtime", false],
        ["X @AzielEliab", "https://x.com/AzielEliab", false],
      ],
    );
    const block = ecosystemHtml();
    assert.ok(block.includes('class="ecosystem"'));
    assert.ok(block.includes(ECOSYSTEM_TITLE));
    assert.ok(block.includes('aria-label="' + ECOSYSTEM_TITLE + '"'));
    for (const link of ECOSYSTEM_LINKS) {
      assert.ok(block.includes('href="' + link.href + '"'), link.label);
      assert.ok(block.includes(">" + link.label + "<"), link.label);
    }
    assert.match(block, /href="https:\/\/aziel-runtime\.vibelock\.workers\.dev\/"[^>]*>Aziel Runtime</);
    assert.equal(block.split(">Aziel Runtime<").length - 1, 1);
    assert.doesNotMatch(block, /Aziel Runtime on GitHub/);
    assert.equal((block.match(/aziel-runtime\.vibelock\.workers\.dev/g) || []).length, 1);
    assert.doesNotMatch(block, /Try \/ Deploy on Glama|Try\/Deploy on Glama/);

    const html = pageHtml();
    const softwarePage = softwareHtml();
    const softwareCard = softwarePage.match(/<section class="card lead" id="software">[\s\S]*?<\/section>/);
    assert.ok(softwareCard);
    assert.match(softwareCard[0], /<h2>Software<\/h2>\s*<div class="soft-line">/);
    assert.doesNotMatch(softwareCard[0], /Part of the Aziel Eliab ecosystem/);
    assert.doesNotMatch(softwareCard[0], /Official site|Aziel Corpus Library|Try on Glama|named components/);
    const footer = html.match(/<footer>[\s\S]*?<\/footer>/);
    assert.ok(footer);
    assert.ok(footer[0].includes(ECOSYSTEM_TITLE));
    assert.ok(footer[0].includes(">Try on Glama<"));
    assert.ok(footer[0].includes(">0/0<"));
    assert.ok(!footer[0].includes("Live Nodes · "));
    assert.ok(!footer[0].includes(">mesh off<"));
    assert.ok(!footer[0].includes("mesh off"));
    assert.ok(softwarePage.indexOf('id="software"') < softwarePage.indexOf("Part of the Aziel Eliab ecosystem"));

    const donate = donateHtml();
    const embryo = embryoLockHtml();
    assert.ok(donate.includes(ECOSYSTEM_TITLE));
    assert.ok(embryo.includes(ECOSYSTEM_TITLE));
    assert.ok(donate.includes(">Try on Glama<"));
    assert.ok(embryo.includes(">Aziel Runtime<"));
    assert.ok(!embryo.includes(">Aziel Runtime on GitHub<"));
  });

  it("mirrors Unseal Cos pretty paths, footer, and Aziel handles without marking the door LIVE", async () => {
    const hub = pageHtml();
    const hubBody = hub.split("<body>")[1] || "";
    assert.ok(hub.includes('id="handles"'));
    assert.ok(hub.includes(">TimeToUnsealTheBook<"));
    assert.ok(hub.includes('href="https://timetounsealthebook.net/aziel"'));
    assert.ok(hub.includes("not LIVE on this hub"));
    assert.ok(hub.includes("Paid satellite stays HELD"));
    assert.ok(hub.includes("not an ICANN registration"));
    assert.doesNotMatch(hubBody, /1 Chronicles 15:20/);
    const footer = hub.match(/<footer[\s\S]*?<\/footer>/)[0];
    assert.ok(footer.includes(ECOSYSTEM_TITLE));
    assert.ok(footer.includes('href="/aziel"'));
    assert.ok(footer.includes(">/aziel<"));
    assert.ok(footer.includes('href="/why"'));
    assert.ok(footer.includes('href="/software"'));
    assert.ok(footer.includes('href="' + CANON_ORIGIN + '/llms.txt"'));
    assert.ok(footer.includes('href="' + CANON_ORIGIN + '/ai.txt"'));
    assert.ok(footer.includes('href="' + CANON_ORIGIN + '/sitemap.xml"'));
    assert.ok(footer.includes("software_nodes is not shown"));
    for (const html of [donateHtml(), embryoLockHtml(), notFoundHtml(), await receiptsHtml()]) {
      assert.ok(html.includes('class="site-footer"'));
      assert.ok(html.includes(ECOSYSTEM_TITLE));
      assert.doesNotMatch((html.split("<body>")[1] || "").replace(/<script[\s\S]*?<\/script>/g, ""), /1 Chronicles 15:20/);
    }
    const who = whoHtml();
    assert.ok(who.includes('class="site-footer"'));
    assert.ok(who.includes(ECOSYSTEM_TITLE));
    assert.doesNotMatch(who.split('class="site-footer"')[1] || "", /1 Chronicles 15:20/);
    const film = await fetchPath("/");
    const filmBody = await film.text();
    const filmVisible = filmBody.split("<body>")[1] || "";
    assert.ok(!filmVisible.includes('class="site-footer"'));
    assert.ok(!filmVisible.includes(ECOSYSTEM_TITLE));
    assert.ok(!filmVisible.includes('class="colophon"'));
    assert.ok(!filmVisible.includes("<footer"));
    assert.ok(filmVisible.includes('class="enter" href="/aziel">Enter</a>'));
    assert.ok(!filmVisible.includes(">/aziel<"));
    assert.ok(!filmBody.includes("<main"));
    assert.ok(!filmBody.includes('aria-label="Spine"'));
    assert.ok(!filmBody.includes('class="brandrow"'));
    assert.doesNotMatch(filmBody.split("<body>")[1] || "", /1 Chronicles 15:20/);
    const cite = citeDoc();
    assert.equal(cite.unseal.live, false);
    assert.equal(cite.unseal.live_node, false);
    assert.equal(cite.unseal.cos_tip, "5b3c878e");
    assert.equal(cite.unseal.aziel, "https://timetounsealthebook.net/aziel");
    assert.equal(cite.unseal.paid_satellite, "HELD");
    assert.equal(cite.unseal.cap7_public_icann, false);
    assert.equal(cite.unseal.resolves_to_hub, false);
    assert.equal(cite.unseal.growth_on, "Growth-ON Allow.");
    assert.equal(cite.unseal.paid_satellite, "HELD");
    assert.equal(cite.growth_on, undefined);
    assert.ok(cite.aziel_handles.some((row) => row.label === "TimeToUnsealTheBook" && row.url === "https://timetounsealthebook.net/aziel"));
    const door = cite.doors.find((row) => row.label === "TimeToUnsealTheBook");
    assert.equal(door.live, false);
    assert.equal(door.live_node, false);
    const llms = llmsTxt();
    const ai = aiTxt();
    assert.match(llms, /## Aziel handles[\s\S]*TimeToUnsealTheBook: https:\/\/timetounsealthebook\.net\/aziel/);
    assert.match(ai, /## Aziel handles[\s\S]*TimeToUnsealTheBook: https:\/\/timetounsealthebook\.net\/aziel/);
    assert.match(llms, /Growth-ON Allow/);
    assert.match(ai, /Paid satellite stays HELD/);
    assert.match(robotsTxt(), /User-agent: GPTBot\nAllow: \//);
    assert.doesNotMatch(robotsTxt(), /Disallow:/);
    assert.ok(!sitemapXml().includes("<loc>https://timetounsealthebook.net/aziel</loc>"));
    assert.ok(!sitemapXml().includes("<loc>https://timetounsealthebook.net/</loc>"));
    assert.ok(!sitemapXml().includes("download-tracker"));
  });

  it("keeps self-referencing www canonicals and never canonicalizes to another domain", () => {
    const pages = [
      [pageHtml(), CANON_ORIGIN + "/"],
      [donateHtml(), DONATE_HREF],
      [embryoLockHtml(), EMBRYOLOCK_HREF],
    ];
    for (const [html, expected] of pages) {
      const hrefs = canonicalsFromHtml(html);
      assert.ok(hrefs.length >= 1, expected);
      for (const href of hrefs) {
        assert.equal(href, expected);
        assert.ok(href.startsWith(CANON_ORIGIN));
        assert.ok(!href.includes("azieleliab.com/#") || href.startsWith(CANON_ORIGIN));
        assert.doesNotMatch(href, /azielcorpuslibrary\.net|godlock\.uk|hedidntjump\.com|github\.com|workers\.dev|glama\.ai/);
        assert.doesNotMatch(href, /^https:\/\/azieleliab\.com\//);
      }
      const embedded = jsonLdFromHtml(html);
      const person = embedded["@graph"].find((n) => n["@type"] === "Person");
      assert.equal(person["@id"], PERSON_ID);
      assert.equal(person.name, AUTHOR);
    }
  });

  it("exposes a Runtime parent with named-tool hasPart, not MCP verbs", () => {
    assert.equal(RUNTIME_ID, "https://www.azieleliab.com/runtime#runtime");
    assert.equal(RUNTIME_NAMED_TOOLS.length, 21);
    assert.deepEqual(
      RUNTIME_NAMED_TOOLS.map((t) => [t.slug, t.name]),
      [
        ["fraggate", "FragGate"],
        ["forgereceipts", "ForgeReceipts"],
        ["decisiongate", "DecisionGate"],
        ["temporallock", "TemporalLock"],
        ["trajectorylock", "TrajectoryLock"],
        ["peacelock", "PeaceLock"],
        ["godlock", "GodLock"],
        ["azos", "AZ-OS"],
        ["azcoherence", "AZCoherence"],
        ["4dmap", "4DMap"],
        ["aziel-corpus", "Aziel Corpus"],
        ["jeeves", "Ask Jeeves"],
        ["azbrowser", "AZBrowser"],
        ["azmail", "AZMail"],
        ["azhub", "AZHub"],
        ["azinterface", "AZInterface"],
        ["spectrallock", "SpectralLock"],
        ["shadowlock", "ShadowLock"],
        ["foldlock", "FoldLock"],
        ["codelock", "CodeLock"],
        ["vibelock", "VibeLock"],
      ],
    );
    assert.equal(runtimeToolId("fraggate"), "https://www.azieleliab.com/runtime#fraggate");
    assert.equal(runtimeToolId("aziel-corpus"), "https://www.azieleliab.com/runtime#aziel-corpus");
    assert.equal(RUNTIME_NAMED_LINE, "Aziel Runtime includes named components such as FragGate, ForgeReceipts, …");

    const ld = jsonLd();
    const runtime = ld["@graph"].find((n) => n["@id"] === RUNTIME_ID);
    assert.ok(runtime);
    assert.equal(runtime["@type"], "SoftwareApplication");
    assert.equal(runtime.name, "Aziel Runtime");
    assert.deepEqual(runtime.author, { "@id": PERSON_ID });
    assert.deepEqual(runtime.sameAs, [GITHUB_RUNTIME, GLAMA_RUNTIME]);
    assert.ok(!runtime.sameAs.includes(RUNTIME + "/"));
    assert.equal(runtime.url, RUNTIME_LOCAL);
    assert.equal(runtime.relatedLink, RUNTIME + "/");
    const peers = RUNTIME_NAMED_TOOLS.filter((tool) => !tool.suite_help);
    assert.equal(peers.length, 20);
    assert.deepEqual(
      runtime.hasPart,
      peers.map((tool) => ({ "@id": runtimeToolId(tool.slug) })),
    );
    assert.ok(!runtime.hasPart.some((part) => part["@id"] === runtimeToolId("jeeves")));

    const named = ld["@graph"].filter(
      (n) => n["@type"] === "SoftwareApplication" && n.isPartOf && n.isPartOf["@id"] === RUNTIME_ID,
    );
    assert.equal(named.length, peers.length);
    for (const tool of peers) {
      const node = named.find((n) => n["@id"] === runtimeToolId(tool.slug));
      assert.ok(node, tool.slug);
      assert.equal(node.name, tool.name);
      assert.deepEqual(node.author, { "@id": PERSON_ID });
      assert.deepEqual(node.isPartOf, { "@id": RUNTIME_ID });
    }

    const jeeves = ld["@graph"].find((n) => n["@id"] === runtimeToolId("jeeves"));
    const corpus = ld["@graph"].find((n) => n["@id"] === runtimeToolId("aziel-corpus"));
    assert.ok(jeeves);
    assert.equal(jeeves.name, "Ask Jeeves");
    assert.equal(jeeves.suite_help, true);
    assert.equal(jeeves.software_tab, false);
    assert.equal(jeeves.fraggate_op, "jeeves");
    assert.equal(jeeves.interface, "jeeves_help");
    assert.equal(jeeves.parent_slug, "aziel-corpus");
    assert.deepEqual(jeeves.isPartOf, { "@id": runtimeToolId("aziel-corpus") });
    assert.ok(corpus);
    assert.deepEqual(corpus.hasPart, [{ "@id": runtimeToolId("jeeves") }]);
    const softwareList = ld["@graph"].find((n) => n["@id"] === CANON_ORIGIN + "/#software");
    assert.equal(softwareList.numberOfItems, 42);
    assert.ok(!softwareList.itemListElement.some((row) => row.name === "Ask Jeeves"));
    const card4d = ld["@graph"].find((n) => n["@id"] === CANON_ORIGIN + "/#software-4dmap");
    const cardUi = ld["@graph"].find((n) => n["@id"] === CANON_ORIGIN + "/#software-azinterface");
    assert.equal(card4d.softwareVersion, "0.3.0");
    assert.equal(cardUi.softwareVersion, "0.1.0");
    assert.equal(
      ld["@graph"].filter((n) => n["@id"] && String(n["@id"]).startsWith(CANON_ORIGIN + "/#software-") && n.softwareVersion).length,
      42,
    );

    const blob = JSON.stringify(ld);
    assert.doesNotMatch(blob, /\/software\/aziel-runtime/);
    for (const verb of [
      "fraggate_call",
      "fraggate_list",
      "list_modules",
      "genesis_boot",
      "ethical_search",
      "lamb_lens_search",
      "page_cycle_status",
      "blank_key_status",
    ]) {
      assert.ok(!blob.includes("#" + verb), verb);
      assert.ok(!named.some((n) => n.name === verb || String(n["@id"]).endsWith("#" + verb)), verb);
    }

    const html = pageHtml();
    const softwareCard = softwareHtml().match(/<section class="card lead" id="software">[\s\S]*?<\/section>/);
    const runtimeCard = html.match(/<section class="card" id="runtime">[\s\S]*?<\/section>/);
    assert.ok(softwareCard);
    assert.ok(runtimeCard);
    assert.match(softwareCard[0], /<h2>Software<\/h2>\s*<div class="soft-line">/);
    assert.doesNotMatch(softwareCard[0], /named components|Ask Jeeves/);
    assert.ok(runtimeCard[0].includes(RUNTIME_NAMED_LINE));
    assert.match(runtimeCard[0], /class="runtime-cta"[^>]*>Try on Glama</);
    assert.ok(!SOFTWARE.some((s) => s.name === "Ask Jeeves" || s.name === "DecisionGate"));
    assert.ok(SOFTWARE.some((s) => s.name === "DecisionGATE"));
  });

  it("keeps read-only mesh presence on and GET-never-enables", () => {
    const html = pageHtml();
    assert.ok(!html.includes(">mesh off<"));
    assert.ok(!html.includes(">Live Nodes · off<"));
    assert.ok(!html.includes("mesh off"));
    assert.ok(html.includes(">0/0<"));
    assert.ok(!html.includes("Live Nodes · "));
    const cite = citeDoc();
    assert.equal(cite.mesh_default, "on");
    assert.equal(cite.mesh_get_never_enables, true);
    assert.equal(cite.person_id, PERSON_ID);
    assert.ok(llmsTxt().includes("Person @id: " + PERSON_ID));
    assert.ok(llmsTxt().includes("sameAs: " + PERSON_SAME_AS.join(" · ")));
    assert.match(cite.mesh_note, /Read-only suite presence is on/);
    assert.doesNotMatch(cite.mesh_note, /[Dd]efault off/);
  });
});

describe("runtime path mapping", () => {
  it("recognizes /runtime without a live fetch", () => {
    assert.equal(isRuntimeRequest("/runtime"), true);
    assert.equal(isRuntimeRequest("/runtime/"), true);
    assert.equal(isRuntimeRequest("/runtime/v1/skill"), true);
    assert.equal(isRuntimeRequest("/runtime/v1/mesh/status"), true);
    assert.equal(isRuntimeRequest("/runtime/v1/mesh/nodes"), true);
    assert.equal(isRuntimeRequest("/runtime/survival"), true);
    assert.equal(isRuntimeRequest("/runtime/v1/survival"), true);
    assert.equal(isRuntimeRequest("/runtime/openapi.json"), true);
    assert.equal(isRuntimeRequest("/"), false);
    assert.equal(isRuntimeRequest("/v1/stats"), false);
    assert.equal(destFromRuntimePath("/runtime", ""), "/");
    assert.equal(destFromRuntimePath("/runtime/", ""), "/");
    assert.equal(destFromRuntimePath("/runtime/v1/health", ""), "/v1/health");
    assert.equal(destFromRuntimePath("/runtime/v1/mesh/status", ""), "/v1/mesh/status");
    assert.equal(destFromRuntimePath("/runtime/survival", ""), "/survival");
    assert.equal(destFromRuntimePath("/runtime/v1/survival", ""), "/v1/survival");
    assert.equal(destFromRuntimePath("/runtime/openapi.json", ""), "/openapi.json");
    assert.equal(destFromRuntimePath("/runtime/mcp", ""), "/mcp");
    assert.equal(destFromRuntimePath("/software", ""), null);
    assert.equal(destFromRuntimePath("/embryolock", ""), null);
    assert.equal(destFromRuntimePath("/donate", ""), null);
  });

  it("rewrites origin locs under www.azieleliab.com/runtime", () => {
    const src = "Host: https://aziel-runtime.vibelock.workers.dev/v1/runtime.json";
    assert.equal(rewriteOriginUrls(src), "Host: https://www.azieleliab.com/runtime/v1/runtime.json");
    assert.equal(
      rewriteLocation("https://aziel-runtime.vibelock.workers.dev/openapi.json"),
      "https://www.azieleliab.com/runtime/openapi.json",
    );
    assert.equal(rewriteLocation("/v1/skill"), "/runtime/v1/skill");
    const html = rewriteRuntimeBody(
      `<!doctype html><html><head><title>Aziel Eliab Runtime</title>
<link rel="canonical" href="${RUNTIME_ORIGIN}/">
</head><body><p>FragGate</p><a href="/v1/health">health</a></body></html>`,
      "text/html",
    );
    assert.match(html, /href="https:\/\/www\.azieleliab\.com\/runtime\/"/);
    assert.match(html, /href="\/runtime\/v1\/health"/);
    assert.doesNotMatch(html, /godlock-runtime-chrome|azieleliab-runtime-chrome/);
    assert.doesNotMatch(html, /<nav /i);
  });
});

describe("runtime use tracker", () => {
  it("tracks v1 mutations and named fraggate/mcp/session/pull; skips crawl/static/uses/health", () => {
    assert.equal(shouldTrackRuntimeUse("/runtime/v1/fraggate/call", "POST"), true);
    assert.equal(shouldTrackRuntimeUse("/runtime/v1/fraggate/list", "GET"), true);
    assert.equal(shouldTrackRuntimeUse("/runtime/mcp", "POST"), true);
    assert.equal(shouldTrackRuntimeUse("/runtime/mcp", "GET"), true);
    assert.equal(shouldTrackRuntimeUse("/runtime/v1/session/open", "POST"), true);
    assert.equal(shouldTrackRuntimeUse("/runtime/v1/session/abc/receipt", "GET"), true);
    assert.equal(shouldTrackRuntimeUse("/runtime/v1/pull/azclce", "GET"), true);
    assert.equal(shouldTrackRuntimeUse("/runtime/v1/skill", "POST"), true);
    assert.equal(shouldTrackRuntimeUse("/v1/fraggate/call", "POST"), true);

    assert.equal(shouldTrackRuntimeUse("/runtime/v1/skill", "GET"), false);
    assert.equal(shouldTrackRuntimeUse("/runtime/v1/runtime.json", "GET"), false);
    assert.equal(shouldTrackRuntimeUse("/runtime/v1/health", "GET"), false);
    assert.equal(shouldTrackRuntimeUse("/runtime/v1/ready", "GET"), false);
    assert.equal(shouldTrackRuntimeUse("/runtime/v1/uses", "GET"), false);
    assert.equal(shouldTrackRuntimeUse("/runtime/v1/mesh", "GET"), false);
    assert.equal(shouldTrackRuntimeUse("/runtime/v1/mesh/status", "GET"), false);
    assert.equal(shouldTrackRuntimeUse("/runtime/v1/mesh/nodes", "GET"), false);
    assert.equal(shouldTrackRuntimeUse("/runtime/survival", "GET"), false);
    assert.equal(shouldTrackRuntimeUse("/runtime/v1/survival", "GET"), false);
    assert.equal(shouldTrackRuntimeUse("/runtime/robots.txt", "GET"), false);
    assert.equal(shouldTrackRuntimeUse("/runtime/sitemap.xml", "GET"), false);
    assert.equal(shouldTrackRuntimeUse("/runtime/llms.txt", "GET"), false);
    assert.equal(shouldTrackRuntimeUse("/runtime/ai.txt", "GET"), false);
    assert.equal(shouldTrackRuntimeUse("/runtime/cite.json", "GET"), false);
    assert.equal(shouldTrackRuntimeUse("/runtime/openapi.json", "GET"), false);
    assert.equal(shouldTrackRuntimeUse("/runtime/sigil.png", "GET"), false);
    assert.equal(shouldTrackRuntimeUse("/runtime", "GET"), false);
    assert.equal(shouldTrackRuntimeUse("/runtime/v1/health", "HEAD"), false);
    assert.equal(shouldTrackRuntimeUse("/runtime/mcp", "OPTIONS"), false);
    assert.equal(isLocalUsesPath("/runtime/v1/uses"), true);
    assert.equal(isLocalUsesPath("/runtime/v1/uses/"), true);
    assert.equal(isLocalUsesPath("/runtime/v1/health"), false);
    assert.equal(isLocalMeshPath("/runtime/v1/mesh"), true);
    assert.equal(isLocalMeshPath("/runtime/v1/mesh/status"), true);
    assert.equal(isLocalMeshPath("/runtime/v1/mesh/nodes/"), true);
    assert.equal(isLocalMeshPath("/runtime/v1/health"), false);
  });

  it("serves GET /runtime/v1/uses locally and records tracked proxy hops", async () => {
    const seen = [];
    const env = {
      ...envWithViews(0),
      AZIEL_RUNTIME: {
        fetch: async (req) => {
          const u = new URL(req.url);
          seen.push({
            path: u.pathname,
            via: req.headers.get("X-Aziel-Runtime-Via"),
            host: req.headers.get("X-Aziel-Runtime-Host"),
          });
          if (u.pathname === "/v1/uses") {
            return new Response(JSON.stringify({ ok: true, uses: 9, via: "origin" }), {
              status: 200,
              headers: { "Content-Type": "application/json; charset=utf-8" },
            });
          }
          if (u.pathname === "/v1/health") {
            return new Response(JSON.stringify({ ok: true }), {
              status: 200,
              headers: { "Content-Type": "application/json; charset=utf-8" },
            });
          }
          if (u.pathname === "/v1/fraggate/call") {
            return new Response(JSON.stringify({ ok: true, door: "fraggate" }), {
              status: 200,
              headers: { "Content-Type": "application/json; charset=utf-8" },
            });
          }
          if (u.pathname === "/robots.txt") {
            return new Response("User-agent: *\nAllow: /\n", {
              status: 200,
              headers: { "Content-Type": "text/plain; charset=utf-8" },
            });
          }
          return new Response(JSON.stringify({ error: "not found" }), { status: 404 });
        },
      },
    };

    const empty = await fetchPath("/runtime/v1/uses", { headers: { "user-agent": "Mozilla/5.0" } }, env);
    assert.equal(empty.status, 200);
    const emptyDoc = await empty.json();
    assert.equal(emptyDoc.ok, true);
    assert.equal(emptyDoc.host, USES_HOST);
    assert.equal(emptyDoc.via, USES_VIA);
    assert.equal(emptyDoc.uses, 0);
    assert.deepEqual(emptyDoc.by_path, {});
    assert.deepEqual(emptyDoc.recent, []);
    assert.equal(emptyDoc.author, AUTHOR);
    assert.equal(emptyDoc.origin.uses, 9);

    const health = await fetchPath("/runtime/v1/health", { headers: { "user-agent": "Mozilla/5.0" } }, env);
    assert.equal(health.status, 200);
    const robots = await fetchPath("/runtime/robots.txt", {}, env);
    assert.equal(robots.status, 200);
    const call = await fetchPath(
      "/runtime/v1/fraggate/call",
      { method: "POST", headers: { "user-agent": "Mozilla/5.0", "content-type": "application/json" }, body: "{}" },
      env,
    );
    assert.equal(call.status, 200);

    const uses = await fetchPath("/runtime/v1/uses", {}, env);
    const doc = await uses.json();
    assert.equal(doc.uses, 1);
    assert.equal(doc.by_path["/v1/fraggate/call"], 1);
    assert.equal(doc.recent.length, 1);
    assert.equal(doc.recent[0].path, "/v1/fraggate/call");
    assert.equal(doc.recent[0].method, "POST");
    assert.equal(doc.recent[0].status, 200);
    assert.ok(doc.recent[0].at);
    assert.ok(!("body" in doc.recent[0]));
    assert.ok(!("token" in doc.recent[0]));

    const hop = seen.find((s) => s.path === "/v1/fraggate/call");
    assert.ok(hop);
    assert.equal(hop.via, "azieleliab.com");
    assert.equal(hop.host, "www.azieleliab.com");
    assert.ok(!seen.some((s) => s.path === "/v1/uses" && s.via == null));

    const head = await fetchPath("/runtime/v1/uses", { method: "HEAD" }, env);
    assert.equal(head.status, 200);
    assert.equal(await head.text(), "");
  });

  it("keeps local uses when origin /v1/uses is missing", async () => {
    const env = {
      ...envWithViews(0),
      AZIEL_RUNTIME: {
        fetch: async (req) => {
          const u = new URL(req.url);
          if (u.pathname === "/v1/uses") return new Response("no", { status: 404 });
          return new Response(JSON.stringify({ ok: true }), {
            status: 200,
            headers: { "Content-Type": "application/json" },
          });
        },
      },
    };
    const res = await fetchPath("/runtime/v1/uses", {}, env);
    assert.equal(res.status, 200);
    const doc = await res.json();
    assert.equal(doc.ok, true);
    assert.equal(doc.uses, 0);
    assert.equal(doc.origin, undefined);
  });
});

describe("runtime proxy", () => {
  it("proxies through the service binding without injecting site chrome", async () => {
    const env = runtimeEnv(async (req) => {
      const u = new URL(req.url);
      if (u.pathname === "/" || u.pathname === "") {
        return new Response(
          `<!doctype html><html><head><title>Aziel Eliab Runtime</title>
<link rel="canonical" href="${RUNTIME_ORIGIN}/"></head>
<body><p>FragGate</p><a href="/v1/health">health</a></body></html>`,
          { status: 200, headers: { "Content-Type": "text/html; charset=utf-8" } },
        );
      }
      if (u.pathname === "/v1/health") {
        return new Response(JSON.stringify({ ok: true, skill: "/v1/skill" }), {
          status: 200,
          headers: { "Content-Type": "application/json; charset=utf-8" },
        });
      }
      if (u.pathname === "/openapi.json") {
        return new Response(JSON.stringify({ openapi: "3.1.0", servers: [{ url: RUNTIME_ORIGIN }] }), {
          status: 200,
          headers: { "Content-Type": "application/json; charset=utf-8" },
        });
      }
      return new Response(JSON.stringify({ error: "not found" }), { status: 404 });
    });

    const door = await fetchPath("/runtime", {}, env);
    assert.equal(door.status, 200);
    const html = await door.text();
    assert.match(html, /FragGate/);
    assert.match(html, /href="\/runtime\/v1\/health"/);
    assert.ok(html.includes("https://www.azieleliab.com/#aziel"));
    assert.ok(html.includes("Elias Artista"));
    assert.ok(html.includes("application/ld+json"));
    assert.doesNotMatch(html, /godlock-runtime-chrome|<nav /i);
    assert.equal(door.headers.get("X-Aziel-Runtime-Via"), "service-binding");
    assert.equal(door.headers.get("X-Aziel-Runtime-Root"), RUNTIME_LOCAL);
    assert.equal(door.headers.get("access-control-allow-origin"), "*");

    const health = await fetchPath("/runtime/v1/health", {}, env);
    const hj = await health.json();
    assert.equal(hj.ok, true);
    assert.equal(hj.skill, "/runtime/v1/skill");

    const spec = await fetchPath("/runtime/openapi.json", {}, env);
    const oj = await spec.json();
    assert.equal(oj.servers[0].url, RUNTIME_LOCAL);
    assert.ok(oj.paths["/runtime/v1/mesh"]);
    assert.ok(oj.paths["/runtime/v1/mesh/status"]);
    assert.ok(oj.paths["/runtime/v1/mesh/nodes"]);

    const opt = await fetchPath("/runtime/mcp", { method: "OPTIONS" }, env);
    assert.equal(opt.status, 204);

    const routed = await handleRuntimeRoot(
      new Request("https://www.azieleliab.com/runtime/v1/health"),
      new URL("https://www.azieleliab.com/runtime/v1/health"),
      env,
    );
    assert.equal(routed.status, 200);
  });

  it("republishes the runtime OpenAPI, MCP card, and longer llms index at root discovery paths", async () => {
    const spec = {
      openapi: "3.1.0",
      info: { title: "Aziel Runtime", version: "2.0.0-rc1" },
      servers: [{ url: RUNTIME_ORIGIN }],
      paths: { "/v1/health": { get: {} } },
    };
    const card = {
      name: "aziel-runtime",
      url: RUNTIME_ORIGIN + "/mcp",
      endpoint: "POST /mcp",
      remotes: [{ type: "streamable-http", url: RUNTIME_ORIGIN + "/mcp" }],
      tools: { names: ["fraggate_call"] },
    };
    const runtimeLlms = "# Aziel Runtime\n\nlonger machine index\n/v1/mesh/status\n";
    const env = runtimeEnv(async (req) => {
      const u = new URL(req.url);
      if (u.pathname === "/openapi.json") {
        return new Response(JSON.stringify(spec), {
          status: 200,
          headers: { "Content-Type": "application/json" },
        });
      }
      if (u.pathname === "/mcp.json" || u.pathname === "/.well-known/mcp.json") {
        return new Response(JSON.stringify(card), {
          status: 200,
          headers: { "Content-Type": "application/json" },
        });
      }
      if (u.pathname === "/llms.txt") {
        return new Response(runtimeLlms, {
          status: 200,
          headers: { "Content-Type": "text/plain; charset=utf-8" },
        });
      }
      return new Response(JSON.stringify({ error: "not found" }), { status: 404 });
    });

    const openapi = await fetchPath("/openapi.json", {}, env);
    assert.equal(openapi.status, 200);
    assert.match(openapi.headers.get("content-type"), /json/);
    assert.equal(openapi.headers.get("Content-Signal"), "search=yes, ai-input=yes, ai-train=yes");
    const oj = await openapi.json();
    assert.equal(oj.openapi, "3.1.0");
    assert.equal(oj.info.title, "Aziel Runtime");
    assert.equal(oj.servers[0].url, RUNTIME_LOCAL);
    const viaRuntime = await (await fetchPath("/runtime/openapi.json", {}, env)).json();
    assert.equal(viaRuntime.info.title, "Aziel Runtime");
    assert.equal(viaRuntime.servers[0].url, RUNTIME_LOCAL);

    const mcp = await fetchPath("/mcp.json", {}, env);
    const well = await fetchPath("/.well-known/mcp.json", {}, env);
    assert.equal(mcp.status, 200);
    assert.equal(well.status, 200);
    const mcpDoc = await mcp.json();
    const wellDoc = await well.json();
    assert.equal(mcpDoc.url, RUNTIME_LOCAL + "/mcp");
    assert.equal(wellDoc.remotes[0].url, RUNTIME_LOCAL + "/mcp");
    assert.equal(mcpDoc.endpoint, "POST /mcp");
    assert.deepEqual(mcpDoc.tools.names, ["fraggate_call"]);
    assert.deepEqual(wellDoc.tools.names, mcpDoc.tools.names);

    const full = await fetchPath("/llms-full.txt", {}, env);
    assert.equal(full.status, 200);
    const fullBody = await full.text();
    assert.ok(fullBody.startsWith("# Aziel Runtime"));
    assert.notEqual(fullBody, llmsTxt());
    assert.equal(fullBody, await (await fetchPath("/runtime/llms.txt", {}, env)).text());

    const posted = await fetchPath("/openapi.json", { method: "POST" }, env);
    assert.equal(posted.status, 405);

    const map = sitemapXml();
    for (const href of [
      CANON_ORIGIN + "/openapi.json",
      CANON_ORIGIN + "/llms-full.txt",
      CANON_ORIGIN + "/mcp.json",
      CANON_ORIGIN + "/.well-known/mcp.json",
    ]) {
      assert.equal(map.split("<loc>" + href + "</loc>").length - 1, 1, href);
    }
    const robots = robotsTxt();
    assert.match(robots, /^Allow: \/openapi\.json$/m);
    assert.match(robots, /^Allow: \/llms-full\.txt$/m);
    assert.match(robots, /^Allow: \/mcp\.json$/m);
    assert.match(robots, /^Allow: \/\.well-known\/mcp\.json$/m);
    assert.doesNotMatch(robots, /Disallow:/);
    assert.match(robots, /User-agent: GPTBot\nAllow: \//);
    assert.match(robots, /User-agent: ClaudeBot\nAllow: \//);
    assert.match(robots, /User-agent: PerplexityBot\nAllow: \//);
    assert.match(robots, /User-agent: Google-Extended\nAllow: \//);
    assert.equal(robotsTxt().includes("Content-Signal: search=yes, ai-input=yes, ai-train=yes"), true);

    const cite = citeDoc();
    assert.equal(cite.person["@type"], "Person");
    assert.equal(cite.person["@id"], PERSON_ID);
    assert.deepEqual(cite.person.sameAs, PERSON_SAME_AS);
    assert.equal(cite.doi, null);

    const home = await fetchPath("/");
    const homeHtml = await home.text();
    const visible = homeHtml.split("<body>")[1] || "";
    assert.ok(homeHtml.includes('href="/openapi.json"'));
    assert.ok(homeHtml.includes('href="/llms-full.txt"'));
    assert.ok(!visible.includes("/llms-full.txt"));
    assert.ok(!visible.includes("/openapi.json"));
    assert.ok(!visible.includes("1 Chronicles"));
    const hub = pageHtml();
    const hubVisible = hub.split("<body>")[1] || "";
    assert.ok(hub.includes('href="/mcp.json"'));
    assert.ok(!hubVisible.includes('href="/mcp.json"'));
    assert.ok(!hubVisible.includes('href="/llms-full.txt"'));
    assert.ok(!hubVisible.includes("1 Chronicles"));
  });
});

describe("worker routing", () => {
  it("serves the film theater alone on GET /", async () => {
    const res = await fetchPath("/");
    assert.equal(res.status, 200);
    assert.match(res.headers.get("content-type"), /text\/html/);
    assert.equal(res.headers.get("Content-Signal"), "search=yes, ai-input=yes, ai-train=yes");
    const body = await res.text();
    assert.ok(body.includes('class="theater"'));
    assert.ok(body.includes('href="/aziel"'));
    assert.ok(!body.includes('href="#aziel"'));
    assert.ok(!body.includes("<main"));
    assert.ok(!body.includes('class="brandrow"'));
    assert.ok(!body.includes('aria-label="Spine"'));
    assert.ok(!body.includes('<h1 id="aziel">'));
    assert.ok(!body.includes('class="soft-'));
    assert.ok(!body.includes('id="views"'));
    assert.ok(!body.includes('id="aziel-live-nodes"'));
    assert.ok(!body.includes('id="doors"'));
    assert.doesNotMatch(body, /<section class="card" id="donate">/);
    assert.ok(!body.includes('id="donate"'));
    assert.ok(!body.includes('class="rails"'));
    const hub = await fetchPath("/aziel");
    const hubBody = await hub.text();
    assert.ok(hubBody.includes('<h1 id="aziel">Aziel Eliab</h1>'));
    assert.ok(hubBody.includes('aria-label="Spine"'));
    assert.ok(hubBody.includes('href="' + CANON_ORIGIN + "/doors" + '"'));
    assert.ok(hubBody.includes(">" + DONATE_TITLE + "<"));
    assert.ok(hubBody.includes('href="' + DONATE_HREF + '"'));
    assert.ok(!hubBody.includes('class="theater"'));
  });

  it("301s apex to www", async () => {
    const res = await handleRequest(new Request("https://azieleliab.com/llms.txt"));
    assert.equal(res.status, 301);
    assert.equal(res.headers.get("location"), CANON_ORIGIN + "/llms.txt");
    assert.equal(apexRedirect(new URL("https://azieleliab.com/")), CANON_ORIGIN + "/");
    const runtimeApex = await handleRequest(new Request("https://azieleliab.com/runtime"));
    assert.equal(runtimeApex.status, 301);
    assert.equal(runtimeApex.headers.get("location"), CANON_ORIGIN + "/runtime");
  });

  it("301s plaintext http on this host to https www", async () => {
    const res = await handleRequest(new Request("http://www.azieleliab.com/robots.txt"));
    assert.equal(res.status, 301);
    assert.equal(res.headers.get("location"), CANON_ORIGIN + "/robots.txt");
    assert.equal(res.headers.get("Content-Signal"), "search=yes, ai-input=yes, ai-train=yes");
    const hinted = await handleRequest(
      new Request("https://www.azieleliab.com/ai.txt", {
        headers: { "cf-visitor": '{"scheme":"http"}' },
      }),
    );
    assert.equal(hinted.status, 301);
    assert.equal(hinted.headers.get("location"), CANON_ORIGIN + "/ai.txt");
    assert.equal(httpsRedirect(new URL("http://127.0.0.1/llms.txt"), new Request("http://127.0.0.1/llms.txt")), "");
    const secure = await fetchPath("/robots.txt");
    assert.equal(secure.status, 200);
  });

  it("answers HEAD and rejects POST", async () => {
    const head = await fetchPath("/", { method: "HEAD" });
    assert.equal(head.status, 200);
    assert.equal(await head.text(), "");
    const post = await fetchPath("/", { method: "POST" });
    assert.equal(post.status, 405);
  });

  it("serves a hosted /sigil.png so Donate does not fetch the corpus", async () => {
    const res = await fetchPath("/sigil.png");
    assert.equal(res.status, 200);
    assert.match(res.headers.get("content-type"), /image\/png/);
    assert.equal(res.headers.get("X-Aziel-Brandmark"), "rose-star");
    assert.equal(res.headers.get("X-Aziel-Sigil"), null);
    const buf = new Uint8Array(await res.arrayBuffer());
    assert.equal(buf[0], 0x89);
    assert.equal(String.fromCharCode(buf[1], buf[2], buf[3]), "PNG");
    assert.ok(buf.length > 1000);
    const head = await fetchPath("/sigil.png", { method: "HEAD" });
    assert.equal(head.status, 200);
    assert.equal(await head.text(), "");
    const donate = donateHtml();
    assert.ok(donate.includes('src="' + SIGIL + '"'));
    assert.ok(!donate.includes("https://www.azielcorpuslibrary.net/sigil.png"));
  });

  it("returns a literary 404", async () => {
    const res = await fetchPath("/no-such-door");
    assert.equal(res.status, 404);
    const body = await res.text();
    assert.ok(body.includes("This path is not a door."));
    assert.match(body, /<header class="brandrow">[\s\S]*?<img class="brandmark" src="/);
    assert.ok(body.includes('src="' + SIGIL + '"'));
    assert.doesNotMatch(body, /everblooming\s+sigil/i);
  });

  it("200s /software and /software/ as a distinct Software page", async () => {
    assert.equal(SOFTWARE_SECTION, SOFTWARE_HREF);
    assert.equal(SOFTWARE_HREF, CANON_ORIGIN + "/software");
    const html = await fetchPath("/");
    const home = await html.text();
    assert.ok(home.includes('class="theater"'));
    assert.ok(!home.includes('id="software"'));
    assert.ok(!home.includes("<h2>Software</h2>"));
    assert.ok(!home.includes('"@type":"SoftwareApplication"'));
    assert.ok(!home.includes("#software-azai"));
    const hubRes = await fetchPath("/aziel");
    const hub = await hubRes.text();
    assert.ok(!hub.includes('id="software"'));
    assert.ok(!hub.includes("<h2>Software</h2>"));
    assert.ok(hub.includes('"@type":"SoftwareApplication"'));
    assert.ok(hub.includes('"@id":"' + softwareNodeId({ name: "AZAI" }) + '"') || hub.includes("#software-azai"));
    assert.ok(hub.includes('href="' + SOFTWARE_HREF + '"'));

    for (const path of ["/software", "/software/"]) {
      const res = await fetchPath(path);
      assert.equal(res.status, 200);
      assert.match(res.headers.get("content-type"), /text\/html/);
      const body = await res.text();
      assert.ok(body.includes('id="software"'));
      assert.ok(body.includes("<h2>Software</h2>"));
      assert.ok(body.includes("<h1>Software</h1>"));
      assert.ok(body.includes('rel="canonical" href="' + SOFTWARE_HREF + '"'));
      assert.ok(!body.includes("<h2>Why</h2>"));
      assert.ok(!body.includes("<h2>Mission</h2>"));
    }

    const head = await fetchPath("/software", { method: "HEAD" });
    assert.equal(head.status, 200);
    assert.equal(await head.text(), "");

    const post = await fetchPath("/software", { method: "POST" });
    assert.equal(post.status, 405);

    const apex = await handleRequest(new Request("https://azieleliab.com/software"));
    assert.equal(apex.status, 301);
    assert.equal(apex.headers.get("location"), CANON_ORIGIN + "/software");
  });

  it("200s /who with H1 Who is Aziel Eliab and the who-answer only", async () => {
    const res = await fetchPath("/who");
    assert.equal(res.status, 200);
    assert.match(res.headers.get("content-type"), /text\/html/);
    const body = await res.text();
    const visible = body.replace(/<script[\s\S]*?<\/script>/g, "").replace(/<style>[\s\S]*?<\/style>/g, "");
    assert.ok(visible.includes("<h1>Who is Aziel Eliab</h1>"));
    assert.ok(!visible.includes(VISIBLE_LOCK_LINE));
    assert.ok(!body.replace(/<script[\s\S]*?<\/script>/g, "").includes(VISIBLE_LOCK_LINE));
    assert.ok(body.includes("<title>Who is Aziel Eliab</title>"));
    assert.equal(whoHtml(), body);
    const robots = await fetchPath("/robots.txt");
    assert.ok((await robots.text()).includes("Allow: /who"));
  });

  it("200s About aliases with the same homepage HTML", async () => {
    assert.equal(isAboutAlias("/about"), true);
    assert.equal(isAboutAlias("/about/"), true);
    assert.equal(isAboutAlias("/AzielEliab"), true);
    assert.equal(isAboutAlias("/aziel-eliab"), true);
    assert.equal(isAboutAlias("/software"), false);
    for (const path of ["/about", "/about/", "/AzielEliab", "/aziel-eliab"]) {
      const res = await fetchPath(path);
      assert.equal(res.status, 200, path);
      assert.match(res.headers.get("content-type"), /text\/html/, path);
      const body = await res.text();
      assert.ok(!body.includes("<h2>Why</h2>"), path);
      assert.ok(body.includes('id="aziel"'), path);
      assert.ok(body.includes("You don’t get to know me."), path);
    }
    const azielEliab = await fetchPath("/AzielEliab");
    const aliasBody = await azielEliab.text();
    assert.ok(aliasBody.includes('rel="canonical" href="' + CANON_ORIGIN + '/AzielEliab"'));
    const apex = await handleRequest(new Request("https://azieleliab.com/about"));
    assert.equal(apex.status, 301);
    assert.equal(apex.headers.get("location"), CANON_ORIGIN + "/about");
  });

  it("serves Why / Software / Research / Doors as distinct pages and 301s /mission", async () => {
    for (const [path, hash, title] of [
      ["/why", "why", "Why — Aziel Eliab"],
      ["/software", "software", "Software — Aziel Eliab"],
      ["/research", "research", "Research — Aziel Eliab"],
      ["/doors", "doors", "Doors — Aziel Eliab"],
    ]) {
      const res = await fetchPath(path);
      assert.equal(res.status, 200, path);
      assert.match(res.headers.get("content-type"), /text\/html/, path);
      const body = await res.text();
      assert.ok(body.includes('id="' + hash + '"'), path);
      assert.ok(body.includes("<title>" + title + "</title>"), path);
      assert.ok(body.includes('rel="canonical" href="' + CANON_ORIGIN + path + '"'), path);
      assert.ok(body.includes("<h2>" + title.split(" — ")[0] + "</h2>"), path);
      assert.ok(!body.includes("<h2>Mission</h2>"), path);
      assert.ok(!body.includes("<h2>Status</h2>"), path);
      assert.equal(res.headers.get("Content-Signal"), "search=yes, ai-input=yes, ai-train=yes", path);
    }
    const aziel = await fetchPath("/aziel");
    assert.equal(aziel.status, 200);
    const azielBody = await aziel.text();
    assert.ok(azielBody.includes('id="aziel"'));
    assert.ok(azielBody.includes("<title>Aziel Eliab</title>"));
    assert.ok(azielBody.includes('rel="canonical" href="' + CANON_ORIGIN + '/aziel"'));
    assert.ok(!azielBody.includes("<h2>Why</h2>"));

    const mission = await fetchPath("/mission");
    assert.equal(mission.status, 301);
    assert.equal(mission.headers.get("location"), CANON_ORIGIN + "/");
    const missionSlash = await fetchPath("/mission/");
    assert.equal(missionSlash.status, 301);
    assert.equal(missionSlash.headers.get("location"), CANON_ORIGIN + "/");

    const home = pageHtml();
    assert.ok(!home.includes("scrollIntoView"));
    assert.ok(!home.includes('href="#mission"'));
    assert.ok(!home.includes('href="#why"'));
    assert.ok(home.includes('href="' + CANON_ORIGIN + '/why"'));
    assert.deepEqual(HASH_REDIRECTS, {
      why: "/why",
      software: "/software",
      research: "/research",
      doors: "/doors",
      mission: "/",
    });
    assert.ok(hashRedirectScript().includes('why":"/why"'));
  });

  it("serves GET /embryolock as a secondary local page, not the corpus catalog", async () => {
    for (const path of ["/embryolock", "/embryolock/"]) {
      const res = await fetchPath(path);
      assert.equal(res.status, 200);
      assert.match(res.headers.get("content-type"), /text\/html/);
      const body = await res.text();
      assert.ok(body.includes("<h1>EmbryoLock</h1>"));
      assert.ok(body.includes("Secondary local page"));
      assert.ok(body.includes("worker_home"));
      assert.ok(body.includes("This page is not the Softwares product card"));
      assert.match(body, /embryolock-download-tracker/i);
      assert.doesNotMatch(body, /href="https:\/\/www\.azielcorpuslibrary\.net\/software"/);
    }

    const head = await fetchPath("/embryolock", { method: "HEAD" });
    assert.equal(head.status, 200);
    assert.equal(await head.text(), "");

    const post = await fetchPath("/embryolock", { method: "POST" });
    assert.equal(post.status, 405);

    const apex = await handleRequest(new Request("https://azieleliab.com/embryolock"));
    assert.equal(apex.status, 301);
    assert.equal(apex.headers.get("location"), CANON_ORIGIN + "/embryolock");
  });
});

describe("AZL-DONATE-1.0", () => {
  it("keeps the exact donate copy, five rails, and one-line law", () => {
    const html = donateHtml();
    for (const line of DONATE_COPY) {
      assert.ok(html.includes(line), "missing donate copy: " + line);
    }
    assert.ok(html.includes(DONATE_SIGN));
    assert.ok(html.includes(DONATE_DISCLAIMER));
    assert.equal(DONATE_RAILS.length, 5);
    assert.deepEqual(
      DONATE_RAILS.map((r) => r.id),
      ["btc", "eth", "ltc", "xrp", "doge"],
    );
    let cursor = html.indexOf(DONATE_COPY[0]);
    assert.ok(cursor >= 0);
    for (const rail of DONATE_RAILS) {
      const addrAt = html.indexOf(rail.address);
      const uriAt = html.indexOf('href="' + rail.uri + '"');
      const copyAt = html.indexOf('data-copy="' + rail.address + '"');
      const openAt = html.indexOf("Open in wallet", addrAt);
      assert.ok(addrAt > cursor, rail.id + " address after copy");
      assert.ok(uriAt >= 0, rail.id + " payment URI");
      assert.ok(copyAt >= 0, rail.id + " Copy");
      assert.ok(openAt > addrAt, rail.id + " Open in wallet");
      assert.ok(html.includes(rail.coin), rail.coin);
      assert.ok(html.includes(rail.network), rail.network);
      cursor = addrAt;
    }
    const lawAt = html.lastIndexOf(DONATE_DISCLAIMER);
    assert.ok(lawAt > cursor, "disclaimer last");
    assert.ok(html.includes(DONATE_NETWORK_NOTE));
    assert.ok(html.includes(DONATE_XRP_TAG_NOTE));
    assert.match(html, /<button type="button" data-copy="/);
    assert.ok(html.includes('rel="canonical" href="' + DONATE_HREF + '"'));
    assert.ok(html.includes('hreflang="en" href="' + DONATE_HREF + '"'));
    assert.ok(html.includes('hreflang="x-default" href="' + DONATE_HREF + '"'));
    assert.ok(html.includes("<!-- azl-donate png -->"));
    assert.ok(html.includes("<title>Donate — " + AUTHOR + "</title>"));
    assert.ok(html.includes('name="author" content="' + AUTHOR + '"'));
    assert.ok(html.includes('name="description" content="' + DONATE_DESCRIPTION + '"'));
    assert.ok(html.includes('name="twitter:site" content="@AzielEliab"'));
    assert.ok(html.includes('href="/ai.txt"'));
    assert.ok(html.includes('href="/v1/software"'));
    assert.ok(html.includes('"@type":"WebPage"'));
    assert.ok(html.includes('"@type":"DonateAction"'));
    assert.ok(html.includes('"@type":"Person"'));
    assert.ok(html.includes("application/ld+json"));
    assert.doesNotMatch(html, /<input|<form|mailto:|thank-you|leaderboard|confetti|Buy Me A Coffee|Support Us|Patron|solana|6BZNXx|TJXb1Y/i);
    assert.doesNotMatch(html, /VIEWS|software:catalog/);
  });

  it("serves GET /donate as the primary canonical door", async () => {
    const bust = "https://www.azieleliab.com/donate?v=png";
    for (const path of ["/donate", "/donate/"]) {
      const bounce = await fetchPath(path);
      assert.equal(bounce.status, 302);
      assert.equal(bounce.headers.get("location"), bust);
    }

    const res = await fetchPath("/donate?v=png");
    assert.equal(res.status, 200);
    assert.match(res.headers.get("content-type"), /text\/html/);
    assert.equal(res.headers.get("cache-control"), DONATE_HTML_CACHE);
    const body = await res.text();
    assert.ok(body.includes("<!-- azl-donate png -->"));
    assert.ok(body.includes("<h1>Donate</h1>"));
    assert.ok(body.includes("Nothing is free."));
    assert.ok(body.includes("— Aziel"));
    assert.ok(body.includes("Donations buy no privilege."));
    assert.ok(body.includes("bc1q8cg7hmgmu7x9yaja8j249np0vt84d4y8duugr7"));
    assert.ok(body.includes('href="bitcoin:bc1q8cg7hmgmu7x9yaja8j249np0vt84d4y8duugr7"'));
    assert.ok(body.includes('src="/donate/qr/btc.png"'));

    const slash = await fetchPath("/donate/?v=png");
    assert.equal(slash.status, 200);
    assert.ok((await slash.text()).includes("<h1>Donate</h1>"));

    const headBare = await fetchPath("/donate", { method: "HEAD" });
    assert.equal(headBare.status, 302);
    assert.equal(headBare.headers.get("location"), bust);

    const head = await fetchPath("/donate?v=png", { method: "HEAD" });
    assert.equal(head.status, 200);
    assert.equal(await head.text(), "");

    const post = await fetchPath("/donate", { method: "POST" });
    assert.equal(post.status, 405);

    const apex = await handleRequest(new Request("https://azieleliab.com/donate"));
    assert.equal(apex.status, 301);
    assert.equal(apex.headers.get("location"), CANON_ORIGIN + DONATE_PATH);
    assert.equal(
      donateCacheBustLocation(new URL("https://azieleliab-com.vibelock.workers.dev/donate")),
      "https://azieleliab-com.vibelock.workers.dev/donate?v=png",
    );
  });

  it("puts Donate on the homepage spine and /donate, not under Doors", () => {
    const html = pageHtml();
    assert.ok(!html.includes('id="donate"'));
    assert.ok(!html.includes('href="#donate"'));
    assert.doesNotMatch(html, /<section class="card" id="donate">/);
    assert.ok(!html.includes('class="rails"'));
    assert.ok(!html.includes('class="donate-law"'));
    assert.ok(!html.includes("Nothing is free.</p>"));
    assert.ok(!html.includes('id="why"'));
    assert.ok(!html.includes('id="mission"'));
    assert.ok(!html.includes('id="software"'));
    assert.ok(!html.includes('id="research"'));
    assert.ok(!html.includes('id="doors"'));
    assert.ok(html.includes('aria-label="Spine"'));
    assert.ok(html.includes(">" + DONATE_TITLE + "<"));
    assert.ok(html.includes('href="' + DONATE_HREF + '"'));
    assert.ok(!DOORS.some((d) => d.label === "Donate"));
    const doorsCard = doorsHtml().match(/<section class="card lead" id="doors">[\s\S]*?<\/section>/);
    assert.ok(doorsCard);
    assert.doesNotMatch(doorsCard[0], />Donate</);
    assert.equal(DONATE_PATH, "/donate");
    assert.equal(DONATE_HREF, CANON_ORIGIN + DONATE_PATH + "?v=png");
    assert.deepEqual(
      SPINE.map((s) => s.label),
      ["Why", "Software", "Research", "Doors", "Receipts", "Comics", "Donate", "Aziel"],
    );
    assert.deepEqual(
      SPINE.map((s) => s.href),
      [CANON_ORIGIN + "/why", SOFTWARE_HREF, CANON_ORIGIN + "/research", CANON_ORIGIN + "/doors", RECEIPTS_HREF, COMICS_HREF, DONATE_HREF, CANON_ORIGIN + "/aziel"],
    );
    const homeNav = spineNav("home");
    assert.ok(homeNav.includes(">" + DONATE_TITLE + "<"));
    assert.ok(homeNav.includes('href="' + DONATE_HREF + '"'));
    assert.ok(!homeNav.includes('href="#donate"'));
    assert.ok(!homeNav.includes('href="#why"'));
    assert.ok(homeNav.includes('href="' + CANON_ORIGIN + '/why"'));
    assert.ok(homeNav.includes(">" + RECEIPTS_TITLE + "<"));
    assert.ok(homeNav.includes('href="' + RECEIPTS_HREF + '"'));
    const nav = spineNav("donate");
    assert.ok(nav.includes('aria-current="page"'));
    assert.ok(nav.includes('href="' + DONATE_HREF + '"'));
    for (const rail of DONATE_RAILS) {
      assert.ok(!html.includes(rail.address), "homepage must not embed rail " + rail.id);
    }
  });

  it("encodes each payment URI as a PNG QR, not a website URL", () => {
    const html = donateHtml();
    const home = pageHtml();
    for (const rail of DONATE_RAILS) {
      const img =
        '<img src="' +
        rail.qrSrc +
        '" width="180" height="180" alt="' +
        rail.qrAlt +
        '">';
      assert.ok(html.includes(img), rail.id);
      assert.ok(!home.includes(img), "homepage must not embed QR " + rail.id);
      assert.ok(!img.includes("https://"), "QR src is a same-origin PNG, not a website URL");
    }
    assert.doesNotMatch(html, /<svg|qrline|path class="qrline"/);
    assert.doesNotMatch(home, /<svg|qrline|path class="qrline"/);
  });

  it("serves each donate QR as a solid PNG", async () => {
    for (const rail of DONATE_RAILS) {
      const res = await fetchPath(rail.qrSrc);
      assert.equal(res.status, 200, rail.id);
      assert.match(res.headers.get("content-type"), /image\/png/);
      const buf = new Uint8Array(await res.arrayBuffer());
      assert.equal(buf[0], 0x89);
      assert.equal(String.fromCharCode(buf[1], buf[2], buf[3]), "PNG");
      const head = await fetchPath(rail.qrSrc, { method: "HEAD" });
      assert.equal(head.status, 200);
      assert.equal(await head.text(), "");
    }
    const apex = await handleRequest(new Request("https://azieleliab.com/donate/qr/btc.png"));
    assert.equal(apex.status, 301);
    assert.equal(apex.headers.get("location"), CANON_ORIGIN + "/donate/qr/btc.png");
  });
});

describe("pageviews", () => {
  it("increments on human HTML GET / and not on bots or stats", async () => {
    const env = envWithViews(4);
    const human = await fetchPath("/", { headers: { "user-agent": "Mozilla/5.0" } }, env);
    assert.equal(human.status, 200);
    const html = await human.text();
    assert.ok(html.includes('class="theater"'));
    assert.ok(!html.includes('id="views"'));
    assert.ok(!html.includes("<main"));
    assert.ok(html.includes("You don’t get to know me."));
    const hub = await fetchPath("/aziel", { headers: { "user-agent": "Mozilla/5.0" } }, env);
    const hubHtml = await hub.text();
    assert.ok(hubHtml.includes('id="views"'));
    assert.ok(hubHtml.includes(">5<span>views</span>"));
    assert.ok(!hubHtml.includes('class="theater"'));

    const bot = await fetchPath("/", { headers: { "user-agent": "GPTBot/1.0" } }, env);
    const botHtml = await bot.text();
    assert.ok(botHtml.includes('class="theater"'));
    assert.ok(!botHtml.includes('id="views"'));

    const stats = await fetchPath("/v1/stats", {}, env);
    assert.equal(stats.status, 200);
    assert.equal(stats.headers.get("access-control-allow-origin"), "*");
    assert.deepEqual(await stats.json(), missStats(5, 1));
  });

  it("POST /v1/view increments; GET /v1/view does not", async () => {
    const env = envWithViews(10);
    const read = await fetchPath("/v1/view", { headers: { "user-agent": "Mozilla/5.0" } }, env);
    assert.deepEqual(await read.json(), missStats(10, 0));
    const inc = await fetchPath("/v1/view", { method: "POST", headers: { "user-agent": "Mozilla/5.0" } }, env);
    assert.deepEqual(await inc.json(), missStats(11, 0));
    const opt = await fetchPath("/v1/view", { method: "OPTIONS" }, env);
    assert.equal(opt.status, 204);
    assert.equal(opt.headers.get("access-control-allow-origin"), "*");
  });

  it("does not paint 0/0 when a mesh peek times out", async () => {
    const env = {
      VIEWS: memoryKv(3),
      AZIEL_RUNTIME: {
        async fetch() {
          const err = new Error("The operation was aborted due to timeout");
          err.name = "TimeoutError";
          throw err;
        },
      },
    };
    const stats = await fetchPath("/v1/stats", {}, env);
    const body = await stats.json();
    assert.equal(body.mesh_peek, "timeout");
    assert.equal(body.mesh_stale, false);
    assert.equal(body.nodes, null);
    assert.equal(body.live_nodes, null);
    assert.equal(body.views, 3);
    assert.equal(body.downloads, null);
    const human = await fetchPath("/", { headers: { "user-agent": "Mozilla/5.0" } }, env);
    const html = await human.text();
    assert.ok(!html.includes(">0/0<"));
    assert.ok(html.includes('id="Nodes">—<'));
    assert.ok(html.includes('id="LiveNodes">1<'));
  });

  it("reuses the last good mesh peek after a timeout", async () => {
    let mode = "ok";
    const env = {
      VIEWS: memoryKv(0),
      AZIEL_RUNTIME: {
        async fetch() {
          if (mode === "timeout") {
            const err = new Error("The operation was aborted due to timeout");
            err.name = "TimeoutError";
            throw err;
          }
          return new Response(JSON.stringify({
            ok: true,
            enabled: true,
            nodes: 8,
            live_nodes: 5,
            human_mesh_users: 2,
            human_uses: 6,
            software_nodes: 41,
          }), { status: 200, headers: { "content-type": "application/json" } });
        },
      },
    };
    const first = await fetchPath("/v1/stats", {}, env);
    const firstBody = await first.json();
    assert.equal(firstBody.nodes, 8);
    assert.equal(firstBody.live_nodes, 2);
    assert.equal(firstBody.mesh_peek, "ok");
    assert.equal(firstBody.mesh_stale, false);
    assert.equal(firstBody.software_nodes, 41);
    mode = "timeout";
    const second = await fetchPath("/v1/stats", {}, env);
    const body = await second.json();
    assert.equal(body.mesh_peek, "last-good");
    assert.equal(body.mesh_stale, true);
    assert.equal(body.nodes, 8);
    assert.equal(body.live_nodes, 2);
    assert.notEqual(body.live_nodes, body.human_uses);
    assert.equal(body.downloads, null);
  });

  it("counts concurrent human page viewers on Live Nodes and ignores bots and HDJ", async () => {
    const env = envWithViews(4);
    const human = await fetchPath("/", { headers: { "user-agent": "Mozilla/5.0" } }, env);
    assert.equal(human.status, 200);
    const html = await human.text();
    assert.ok(html.includes('class="theater"'));
    assert.ok(!html.includes(">0/0<"));
    assert.ok(!html.includes('id="aziel-live-nodes"'));
    assert.ok(!html.includes('id="views"'));
    assert.ok(html.includes('id="Nodes">—<'));
    assert.ok(html.includes('id="LiveNodes">1<'));
    assert.ok(html.includes('id="stat-views"'));
    assert.ok(html.includes('id="stat-downloads"'));
    assert.ok(html.includes("/heartbeat"));
    assert.doesNotMatch(html, /\(mesh\|\|0\)\+site|mesh_live_nodes/);
    assert.doesNotMatch(html, /hedidntjump\.com\/count|hedidntjump\.com\/heartbeat/i);

    const bot = await fetchPath("/", { headers: { "user-agent": "GPTBot/1.0" } }, env);
    const botHtml = await bot.text();
    assert.ok(botHtml.includes('class="theater"'));
    assert.ok(!botHtml.includes(">0/0<"));

    const count = await fetchPath("/count", { headers: { "user-agent": "Mozilla/5.0" } }, env);
    assert.equal(count.status, 200);
    const clock = await count.json();
    assert.equal(clock.ok, true);
    assert.equal(clock.site_live_nodes, 1);
    assert.equal(clock.nodes, null);
    assert.equal(clock.live_nodes, 1);
    assert.equal(clock.mesh_peek, "miss");
    assert.equal(clock.nodes_unknown, true);
    assert.equal(clock.hdj_excluded, true);
    assert.equal(clock.hdj, false);
    assert.equal(clock.invent_users, false);
    assert.equal(clock.views, 5);
    assert.doesNotMatch(JSON.stringify(clock), /hedidntjump/i);

    const beat = await fetchPath("/heartbeat", {
      method: "POST",
      headers: { "user-agent": "Mozilla/5.0", "content-type": "application/json" },
      body: "{}",
    }, env);
    const ping = await beat.json();
    assert.equal(ping.ok, true);
    assert.equal(ping.heartbeat, true);
    assert.equal(ping.site_live_nodes, 1);
    assert.equal(ping.hdj_excluded, true);

    const mesh = await fetchPath("/v1/mesh", { headers: { "user-agent": "Mozilla/5.0" } }, env);
    const meshDoc = await mesh.json();
    assert.equal(meshDoc.site_live_nodes, 1);
    assert.equal(meshDoc.live_nodes, 0);
    assert.equal(meshDoc.hdj_excluded, true);
    assert.equal(meshDoc.site_presence_local, true);
  });

  it("POSTs site_live_nodes to runtime after a human update and does not double-count", async () => {
    const posts = [];
    const env = envWithViews(0);
    env.AZIEL_RUNTIME = {
      async fetch(req) {
        const url = new URL(req.url);
        if (req.method === "POST" && url.pathname === "/v1/mesh/site-presence") {
          posts.push(await req.json());
          return new Response(JSON.stringify({ ok: true }), { status: 200, headers: { "content-type": "application/json" } });
        }
        if (url.pathname === "/v1/mesh" || url.pathname === "/v1/mesh/status") {
          return new Response(JSON.stringify({
            ok: true,
            enabled: true,
            nodes: 4,
            live_nodes: 12,
            human_mesh_users: 1,
            human_uses: 3,
            site_live_viewers: 11,
            includes_site_viewers: true,
            live_nodes_plane: "human-mesh-users-site-viewers",
          }), { status: 200, headers: { "content-type": "application/json" } });
        }
        return new Response(JSON.stringify({ error: "not found" }), { status: 404 });
      },
    };

    const human = await fetchPath("/", { headers: { "user-agent": "Mozilla/5.0" } }, env);
    assert.equal(human.status, 200);
    const html = await human.text();
    assert.ok(html.includes('class="theater"'));
    assert.ok(!html.includes(">4/12<"));
    assert.ok(!html.includes(">4/13<"));
    assert.ok(!html.includes('id="aziel-live-nodes"'));
    assert.ok(html.includes('id="Nodes">4<'));
    assert.ok(html.includes('id="LiveNodes">12<'));
    assert.equal(posts.length, 1);
    assert.deepEqual(posts[0], { host: "azieleliab.com", viewers: 1, kind: "human-page" });

    const bot = await fetchPath("/", { headers: { "user-agent": "GPTBot/1.0" } }, env);
    assert.equal(bot.status, 200);
    assert.equal(posts.length, 1);

    const count = await fetchPath("/count", { headers: { "user-agent": "Mozilla/5.0" } }, env);
    const clock = await count.json();
    assert.equal(clock.site_live_nodes, 1);
    assert.equal(clock.live_nodes, 12);
    assert.equal(clock.includes_site_viewers, true);
    assert.equal(posts.length, 1);

    const beat = await fetchPath("/heartbeat", {
      method: "POST",
      headers: { "user-agent": "Mozilla/5.0", "content-type": "application/json" },
      body: "{}",
    }, env);
    const ping = await beat.json();
    assert.equal(ping.live_nodes, 12);
    assert.equal(ping.site_live_nodes, 1);
    assert.equal(ping.includes_site_viewers, true);
    assert.notEqual(ping.live_nodes, ping.site_live_nodes);
    assert.notEqual(ping.live_nodes, 41);
    assert.equal(posts.length, 2);
    assert.equal(posts[1].viewers, 1);
    assert.equal(posts[1].kind, "human-page");
  });

  it("shares one fresh runtime live_nodes across /count, /heartbeat, and /v1/mesh", async () => {
    assert.equal(MESH_TTL_SEC, 3);
    assert.equal(MESH_HTTP_CACHE, "no-store");
    let fleet = 39;
    let meshGets = 0;
    const cache = memoryCache();
    const env = {
      __CACHE: cache,
      VIEWS: memoryKv(0),
      AZIEL_RUNTIME: {
        async fetch(req) {
          const url = new URL(req.url);
          if (req.method === "POST" && url.pathname === "/v1/mesh/site-presence") {
            return new Response(JSON.stringify({ ok: true }), { status: 200 });
          }
          if (req.method === "GET" && url.pathname === "/v1/mesh") {
            meshGets += 1;
            return new Response(JSON.stringify({
              ok: true,
              enabled: true,
              nodes: 28251,
              live_nodes: fleet,
              human_mesh_users: 0,
              human_uses: 28251,
              software_nodes: 41,
              site_live_viewers: fleet,
              live_nodes_plane: "human-mesh-users-site-viewers",
              live_nodes_includes_viewers: true,
              includes_site_viewers: true,
              site_live_viewers_components: {
                "godlock.uk": 17,
                "azieleliab.com": 5,
                "azielcorpuslibrary.net": 17,
              },
            }), { status: 200, headers: { "content-type": "application/json" } });
          }
          return new Response(JSON.stringify({ error: "not found" }), { status: 404 });
        },
      },
    };

    const count = await fetchPath("/count", { headers: { "user-agent": "Mozilla/5.0" } }, env);
    const beat = await fetchPath("/heartbeat", {
      method: "POST",
      headers: { "user-agent": "Mozilla/5.0", "content-type": "application/json" },
      body: "{}",
    }, env);
    const mesh = await fetchPath("/v1/mesh", { headers: { "user-agent": "Mozilla/5.0" } }, env);
    const countBody = await count.json();
    const beatBody = await beat.json();
    const meshBody = await mesh.json();
    assert.equal(count.headers.get("cache-control"), "no-store");
    assert.equal(beat.headers.get("cache-control"), "no-store");
    assert.equal(mesh.headers.get("cache-control"), "no-store");
    assert.equal(countBody.live_nodes, 39);
    assert.equal(beatBody.live_nodes, 39);
    assert.equal(meshBody.live_nodes, 39);
    assert.equal(meshBody.origin.live_nodes, 39);
    assert.equal(typeof meshBody.nodes, "number");
    assert.equal(meshBody.nodes, 28251);
    assert.equal(countBody.nodes, 28251);
    assert.equal(meshBody.site_live_viewers, 39);
    assert.equal(meshBody.live_nodes_plane, "human-mesh-users-site-viewers");
    assert.equal(meshBody.mesh_cache_at, undefined);
    assert.equal(countBody.mesh_cache_at, undefined);
    assert.equal(countBody.live_nodes, meshBody.live_nodes);
    assert.equal(beatBody.live_nodes, meshBody.live_nodes);
    assert.equal(beatBody.site_live_nodes, 1);
    assert.notEqual(beatBody.live_nodes, beatBody.site_live_nodes);
    assert.notEqual(countBody.live_nodes, countBody.software_nodes);
    assert.equal(countBody.hdj_excluded, true);
    assert.equal(meshGets, 1);

    const hit = await cache.match(cacheRequest(MESH_CACHE_URL));
    const cached = await hit.json();
    cached.mesh_cache_at = Date.now() - (MESH_TTL_SEC + 1) * 1000;
    await cache.put(
      cacheRequest(MESH_CACHE_URL),
      new Response(JSON.stringify(cached), { status: 200, headers: { "content-type": "application/json" } }),
    );
    fleet = 24;
    const again = await fetchPath("/count", { headers: { "user-agent": "Mozilla/5.0" } }, env);
    const meshAgain = await fetchPath("/v1/mesh", { headers: { "user-agent": "Mozilla/5.0" } }, env);
    const beatAgain = await fetchPath("/v1/heartbeat", { headers: { "user-agent": "Mozilla/5.0" } }, env);
    assert.equal((await again.json()).live_nodes, 24);
    assert.equal((await meshAgain.json()).live_nodes, 24);
    assert.equal((await beatAgain.json()).live_nodes, 24);
    assert.equal(meshGets, 2);
  });
});

describe("live software catalog", () => {
  function catalogEnv(handler) {
    return {
      AZIEL_RUNTIME: { fetch: handler },
    };
  }

  it("prefers /v1/software at request time and keeps Plain→Gate→Lock plus EmbryoLock worker_home", async () => {
    const env = catalogEnv(async (req) => {
      const path = new URL(req.url).pathname;
      if (path === "/v1/software") {
        return new Response(
          JSON.stringify({
            ok: true,
            author: "Aziel Eliab",
            version: "1.9.0",
            products: [
              {
                slug: "newlock",
                name: "NewLock",
                status: "live",
                version: "0.1.0",
                one_line: "New lock door.",
                worker_home: "https://newlock-download-tracker.vibelock.workers.dev/",
              },
              {
                slug: "azai",
                name: "AZAI",
                status: "live",
                version: "0.3.1",
                one_line: "Local OpenAI-compatible runtime.",
                worker_home: "https://azai-download-tracker.vibelock.workers.dev/",
              },
              { slug: "decisiongate", name: "DecisionGATE", status: "live", version: "0.1.0" },
              {
                slug: "embryolock",
                name: "EmbryoLock",
                status: "live",
                version: "1.1.0",
                one_line: "Offline destructive-over-recovery vault.",
                worker_home: "https://embryolock-download-tracker.vibelock.workers.dev/",
              },
            ],
            extras: [{ slug: "fraggate", name: "FragGate", worker_home: FRAGGATE_WORKER }],
            fraggate: "https://aziel-runtime.vibelock.workers.dev/v1/fraggate",
            mesh: { path: "/v1/mesh", enabled_default: false, spec: "QNM-BUILD-1.0" },
          }),
          { status: 200, headers: { "Content-Type": "application/json" } },
        );
      }
      return new Response(JSON.stringify({ error: "not found" }), { status: 404 });
    });

    const landing = await fetchPath("/", { headers: { "user-agent": "Mozilla/5.0" } }, env);
    const html = await landing.text();
    assert.ok(html.includes('class="theater"'));
    assert.ok(!html.includes("#software-newlock"));
    assert.ok(!html.includes('class="soft-name">'));
    const hub = await fetchPath("/aziel", {}, env);
    const hubHtml = await hub.text();
    assert.ok(!hubHtml.includes('class="soft-name">NewLock<'));
    assert.ok(hubHtml.includes("#software-newlock"));
    const softwares = await fetchPath("/software", {}, env);
    assert.equal(softwares.status, 200);
    const softwareBody = await softwares.text();
    assert.ok(softwareBody.includes(">NewLock<"));
    assert.ok(softwareBody.includes('id="software"'));
    assert.ok(softwareBody.includes('href="https://newlock-download-tracker.vibelock.workers.dev/"'));
    assert.ok(softwareBody.includes(">AZAI<"));
    assert.ok(softwareBody.includes(">DecisionGATE<"));
    assert.ok(!softwareBody.includes('class="soft-name">FragGate<'));
    assert.ok(softwareBody.includes(">EmbryoLock<"));
    assert.ok(softwareBody.includes('href="' + EMBRYOLOCK_WORKER + '"'));
    assert.match(softwareBody, /embryolock-download-tracker/i);
    const idx = (name) => softwareBody.indexOf(">" + name + "<");
    assert.ok(idx("AZAI") < idx("DecisionGATE"));
    assert.ok(idx("DecisionGATE") < idx("NewLock"));

    const index = await fetchPath("/v1/software", {}, env);
    assert.equal(index.status, 200);
    const doc = await index.json();
    assert.equal(doc.ok, true);
    assert.equal(doc.author, AUTHOR);
    assert.equal(doc.source, "live");
    assert.equal(doc.via, "/v1/software");
    const newlock = doc.products.find((s) => s.slug === "newlock");
    assert.ok(newlock);
    assert.equal(newlock.status, "live");
    assert.equal(newlock.version, "0.1.0");
    assert.equal(newlock.one_line, "New lock door.");
    assert.equal(newlock.worker_home, "https://newlock-download-tracker.vibelock.workers.dev/");
    assert.ok(doc.software.some((s) => s.name === "NewLock" && s.slug === "newlock"));
    const embryo = doc.products.find((s) => s.name === "EmbryoLock");
    assert.equal(embryo.url, EMBRYOLOCK_WORKER);
    assert.equal(embryo.worker_home, EMBRYOLOCK_WORKER);
    assert.equal(embryo.status, "live");
    assert.equal(embryo.version, "1.1.0");
    assert.ok(!doc.products.some((s) => s.name === "FragGate" || s.slug === "mesh"));
    assert.ok(doc.extras.some((s) => s.name === "FragGate" && s.software_tab === false));
    assert.ok(doc.extras.some((s) => s.slug === "mesh" && s.software_tab === false && s.enabled_default === false));
    const names = doc.software.map((s) => s.name);
    const lastPlain = names.findLastIndex((n) => softwareBucket(n) === 0);
    const firstGate = names.findIndex((n) => softwareBucket(n) === 1);
    const lastGate = names.findLastIndex((n) => softwareBucket(n) === 1);
    const firstLock = names.findIndex((n) => softwareBucket(n) === 2);
    assert.ok(lastPlain < firstGate && lastGate < firstLock);
  });

  it("refreshes /v1/software from Worker SSoT git_sha and drops THIS-IS snapshots", async () => {
    const liveSha = "4f92f3b02a8480c9aca534b3d927007287a6e2ff";
    const env = catalogEnv(async (req) => {
      const path = new URL(req.url).pathname;
      if (path === "/v1/software") {
        return new Response(
          JSON.stringify({
            ok: true,
            version: "2.0.0-rc1",
            git_sha: liveSha,
            products: [
              {
                slug: "azai",
                name: "AZAI",
                one_line: "Run a local OpenAI-compatible stack or a hosted Lamb ethics check.",
                worker_home: "https://azai-download-tracker.vibelock.workers.dev/",
              },
            ],
          }),
          { status: 200, headers: { "Content-Type": "application/json" } },
        );
      }
      return new Response(JSON.stringify({ error: "not found" }), { status: 404 });
    });

    const index = await fetchPath("/v1/software", {}, env);
    const doc = await index.json();
    assert.equal(doc.source, "live");
    assert.equal(doc.git_sha, liveSha);
    assert.equal(doc.git_short, "4f92f3b");
    assert.equal(doc.products[0].one_line, "Run a local OpenAI-compatible stack or a hosted Lamb ethics check.");
    assert.doesNotMatch(JSON.stringify(doc.products), /THIS-IS|THIS IS:/);

    const stale = {
      source: "live",
      software: [{ slug: "azai", name: "AZAI", one_line: "THIS-IS: stale catalog blurb." }],
      products: [{ slug: "azai", name: "AZAI", one_line: "THIS-IS: stale catalog blurb." }],
    };
    assert.equal(catalogHasThisIs(stale), true);
    assert.equal(catalogHasThisIs(doc), false);
  });

  it("inherits SpectralLock designed-purpose from live /v1/software and fallback blurbs", async () => {
    const fallback = SOFTWARE.find((s) => s.slug === "spectrallock");
    assert.ok(fallback);
    assert.equal(fallback.one_line, SPECTRALLOCK_ONE_LINE);
    assert.equal(fallback.description, SPECTRALLOCK_DESCRIPTION);
    assert.equal(fallback.engine_digest, SPECTRALLOCK_DIGEST);
    assert.equal(fallback.worker_home, SPECTRALLOCK_WORKER);
    assert.match(
      fallback.one_line,
      /Preview a 256-pixel overlay, paint membership from the Spectral Harmonic Wheel, and restore faded pigment where the pixels still carry it/,
    );
    assert.match(fallback.description, /It exists as a hosted overlay preview/);
    assert.doesNotMatch(fallback.one_line, /never invent|THIS-IS-NOT|THIS IS NOT/i);
    assert.doesNotMatch(fallback.description, /never invent|THIS-IS-NOT|THIS IS NOT/i);

    const cite = spectrallockCite();
    assert.equal(cite.fraggate_unredact_door_op, false);
    assert.equal(cite.fraggate_recover_door_op, false);
    assert.equal(cite.fraggate_handwriting_door_op, false);
    assert.deepEqual(cite.ops, ["locate", "lift", "recover", "refuse"]);
    assert.ok(!cite.fraggate_live_ops.includes("unredact"));
    assert.ok(!cite.fraggate_live_ops.includes("recover"));
    assert.ok(!cite.fraggate_live_ops.includes("handwriting"));
    assert.equal(cite.unredact, SPECTRALLOCK_UNREDACT);
    assert.equal(cite.recover, SPECTRALLOCK_RECOVER);
    assert.equal(cite.handwriting, SPECTRALLOCK_HANDWRITING);
    assert.equal(cite.sot, "spectrallock#13 LIVE (merge 4af8fcb)");
    assert.equal(cite.revision_graph, true);
    assert.equal(cite.esda, false);

    const softwareVisible = softwareHtml().match(/<div class="soft-line">[\s\S]*?<\/div>/);
    assert.ok(softwareVisible);
    assert.ok(softwareVisible[0].includes(">SpectralLock<"));
    assert.ok(
      softwareVisible[0].includes(
        "Preview a 256-pixel overlay, paint membership from the Spectral Harmonic Wheel, and restore faded pigment where the pixels still carry it",
      ),
    );
    assert.ok(!softwareVisible[0].includes("/v1/recover"));
    assert.ok(!softwareVisible[0].includes("/v1/handwriting"));
    assert.ok(!softwareVisible[0].includes("revision_graph"));
    assert.ok(!softwareVisible[0].includes("ESDA"));

    const env = catalogEnv(async (req) => {
      const path = new URL(req.url).pathname;
      if (path === "/v1/software") {
        return new Response(
          JSON.stringify({
            ok: true,
            version: "2.0.0-rc1",
            products: [
              {
                slug: "spectrallock",
                name: "SpectralLock",
                one_line: SPECTRALLOCK_ONE_LINE,
                description: SPECTRALLOCK_DESCRIPTION,
                engine_digest: SPECTRALLOCK_DIGEST,
                worker_home: SPECTRALLOCK_WORKER,
              },
              {
                slug: "azai",
                name: "AZAI",
                one_line: "Local OpenAI-compatible runtime.",
                worker_home: "https://azai-download-tracker.vibelock.workers.dev/",
              },
            ],
          }),
          { status: 200, headers: { "Content-Type": "application/json" } },
        );
      }
      return new Response(JSON.stringify({ error: "not found" }), { status: 404 });
    });

    const index = await fetchPath("/v1/software", {}, env);
    const doc = await index.json();
    const spectral = doc.products.find((s) => s.slug === "spectrallock");
    assert.ok(spectral);
    assert.equal(spectral.one_line, SPECTRALLOCK_ONE_LINE);
    assert.equal(spectral.description, SPECTRALLOCK_DESCRIPTION);
    assert.equal(spectral.engine_digest, SPECTRALLOCK_DIGEST);
    assert.match(spectral.description, /It exists as a hosted overlay preview/);
    assert.doesNotMatch(spectral.description, /never invent|THIS-IS-NOT|THIS IS NOT/i);
    assert.ok(!spectral.fraggate_live_ops);

    const llms = llmsTxt(doc.products);
    assert.ok(llms.includes(SPECTRALLOCK_ONE_LINE));
    assert.doesNotMatch(llms.split("## Software")[1].split("## Aziel Runtime")[0], /never invent|THIS-IS-NOT|THIS IS NOT/i);
    const ld = jsonLd(doc.products);
    const spectralApp = ld["@graph"].find((n) => n["@id"] === softwareNodeId(spectral));
    assert.equal(spectralApp.description, SPECTRALLOCK_DESCRIPTION);
    const namedSpectral = ld["@graph"].find((n) => n["@id"] === "https://www.azieleliab.com/runtime#spectrallock");
    assert.ok(
      namedSpectral.description.includes(
        "Preview a 256-pixel overlay, paint membership from the Spectral Harmonic Wheel, and restore faded pigment where the pixels still carry it",
      ),
    );
    assert.doesNotMatch(namedSpectral.description, /never invent|THIS-IS-NOT|THIS IS NOT/i);
  });

  it("normalizes mashed live runtime names to aziel-runtime and keeps Plain→Gate→Lock", async () => {
    const env = catalogEnv(async (req) => {
      const path = new URL(req.url).pathname;
      if (path === "/v1/software") {
        return new Response(
          JSON.stringify({
            ok: true,
            version: "1.6.15",
            products: [
              { slug: "azai", name: "AZAI", worker_home: "https://azai-download-tracker.vibelock.workers.dev/" },
              {
                slug: "aziel-runtime",
                name: "runtime 1.6.15 FragGate",
                one_line: "runtime 1.6.15 FragGate door",
                worker_home: "https://aziel-runtime.vibelock.workers.dev/",
              },
              { slug: "decisiongate", name: "DecisionGATE" },
              { slug: "codelock", name: "CodeLock" },
            ],
          }),
          { status: 200, headers: { "Content-Type": "application/json" } },
        );
      }
      return new Response(JSON.stringify({ error: "not found" }), { status: 404 });
    });

    const landing = await fetchPath("/", { headers: { "user-agent": "Mozilla/5.0" } }, env);
    const html = await landing.text();
    assert.ok(html.includes('class="theater"'));
    assert.ok(!html.includes('class="soft-name">'));
    const hub = await fetchPath("/aziel", {}, env);
    const hubHtml = await hub.text();
    const software = await fetchPath("/software", {}, env);
    const softwareBody = await software.text();
    assert.ok(!hubHtml.includes('class="soft-name">' + RUNTIME_NAME + "<"));
    assert.ok(!softwareBody.includes('class="soft-name">' + RUNTIME_NAME + "<"));
    assert.doesNotMatch(html, /runtime 1\.6\.15 FragGate/);
    assert.doesNotMatch(hubHtml, /runtime 1\.6\.15 FragGate/);
    assert.doesNotMatch(softwareBody, /runtime 1\.6\.15 FragGate/);
    assert.doesNotMatch(html, /Run them without me/);
    assert.doesNotMatch(hubHtml, /Run them without me/);
    assert.match(softwareBody, /<h2>Software<\/h2>\s*<div class="soft-line">/);
    const idx = (name) => softwareBody.indexOf(">" + name + "<");
    assert.ok(idx("AZAI") < idx("DecisionGATE"));
    assert.ok(idx("DecisionGATE") < idx("CodeLock"));

    const index = await fetchPath("/v1/software", {}, env);
    const doc = await index.json();
    assert.ok(!doc.products.some((s) => s.slug === "aziel-runtime"));
    const runtime = doc.extras.find((s) => s.slug === "aziel-runtime" || s.name === RUNTIME_NAME);
    assert.ok(runtime);
    assert.equal(runtime.name, RUNTIME_NAME);
    assert.ok(!doc.software.some((s) => /runtime 1\.6\.15 FragGate/i.test(s.name)));
    assert.ok(!doc.extras.some((s) => /runtime 1\.6\.15 FragGate/i.test(s.name)));
  });

  it("falls back to /v1/fraggate/list when /v1/software is missing", async () => {
    const env = catalogEnv(async (req) => {
      const path = new URL(req.url).pathname;
      if (path === "/v1/software") {
        return new Response(JSON.stringify({ error: "not found" }), { status: 404 });
      }
      if (path === "/v1/fraggate/list") {
        return new Response(
          JSON.stringify({
            ok: true,
            entries: [
              { name: "AZBot", slug: "azbot", status: "live" },
              { name: "EmbryoLock", slug: "embryolock", status: "stub", local_not_hosted: true, digest: null, ops: [] },
            ],
          }),
          { status: 200, headers: { "Content-Type": "application/json" } },
        );
      }
      return new Response(JSON.stringify({ error: "not found" }), { status: 404 });
    });

    const index = await fetchPath("/v1/software", {}, env);
    const doc = await index.json();
    assert.equal(doc.source, "fraggate-list");
    assert.equal(doc.via, "/v1/fraggate/list");
    assert.ok(doc.software.some((s) => s.name === "AZBot"));
    assert.ok(doc.products.some((s) => s.name === "EmbryoLock" && s.url === EMBRYOLOCK_WORKER));
    assert.ok(!doc.products.some((s) => s.name === "aziel-runtime"));
    assert.ok(!doc.products.some((s) => s.name === "FragGate"));
    assert.ok(doc.extras.some((s) => s.name === "aziel-runtime"));
    assert.ok(doc.extras.some((s) => s.name === "FragGate"));

    const cite = await fetchPath("/cite.json", {}, env);
    const citeBody = await cite.json();
    assert.ok(citeBody.software_names.some((s) => s.name === "AZBot"));
    assert.ok(citeBody.software_names.some((s) => s.name === "EmbryoLock" && s.url === EMBRYOLOCK_WORKER));
  });

  it("uses the static SOFTWARE fallback when live catalog calls fail", async () => {
    const index = await fetchPath("/v1/software");
    const doc = await index.json();
    assert.equal(doc.source, "fallback");
    assert.equal(doc.via, null);
    assert.ok(doc.software.some((s) => s.name === "PeaceLock"));
    assert.ok(doc.products.some((s) => s.name === "EmbryoLock" && s.url === EMBRYOLOCK_WORKER && s.worker_home === EMBRYOLOCK_WORKER));
    assert.ok(!doc.products.some((s) => s.name === "FragGate" || s.slug === "mesh"));
    assert.ok(doc.extras.some((s) => s.name === "FragGate" && s.software_tab === false));
    assert.ok(doc.extras.some((s) => s.slug === "mesh" && s.enabled_default === false));
    assert.equal(doc.software.length, SOFTWARE.length);
    assert.equal(doc.products.length, SOFTWARE.length);
    assert.equal(doc.count, 42);
    assert.equal(doc.git_sha, "16b543b5961f03813076e38ff19d883d46845c48");
    assert.equal(doc.git_short, "16b543b");
    assert.equal(doc.version_id, "21b64dc5-6f0f-4f60-9009-5d4da59a1683");
    assert.equal(doc.sister_products.products.length, 1);
    assert.equal(doc.sister_products.products[0].slug, "trades-runtime");
    assert.equal(doc.sister_products.products[0].version, "0.4.9");
    assert.equal(CATALOG_SLUGS.length, 42);
    assert.equal(CATALOG_KV_KEY, "software:catalog:v4");
    assert.equal("" in doc, false);
    assert.ok(doc.tab_placement_slugs.includes("azvpn"));
    assert.ok(doc.tab_placement_slugs.includes("mmconsensus"));
    assert.ok(doc.tab_placement_slugs.includes("toolbench"));
    assert.ok(doc.tab_placement_slugs.includes("zkattest"));
    assert.equal(doc.mesh.enabled, false);
    assert.equal(doc.mesh.default, "on");
    assert.equal(doc.mesh.mesh, "off");
    assert.equal(doc.mesh.live_nodes, 0);
    assert.equal(doc.mesh.status, CANON_ORIGIN + "/v1/mesh/status");
    assert.equal(doc.mesh.nodes, CANON_ORIGIN + "/v1/mesh/nodes");
    assert.equal(doc.mesh.qns_cd_spec, "QNS-CD-1.0");
    assert.equal(doc.mesh.qns_cd.public_proxy, false);
  });

  it("maps live in-runtime placements with null worker_home onto #task-* Softwares doors", async () => {
    const env = catalogEnv(async (req) => {
      const path = new URL(req.url).pathname;
      if (path === "/v1/software") {
        return new Response(
          JSON.stringify({
            ok: true,
            author: "Aziel Eliab",
            version: "2.0.0-rc1",
            git_sha: "6a3798af3a94bfba3ed2e7aaadeed8777ea32bb4",
            sort_law: "plain A–Z → gate A–Z → lock A–Z (Clock ≠ Lock)",
            tab_placement_slugs: [
              "azinterface",
              "decisiongate",
              "forgereceipts",
              "azcoherence",
              "zkattest",
              "mmconsensus",
              "toolbench",
              "azvpn",
              "newplace",
            ],
            software: [
              { slug: "azai", name: "AZAI", status: "live", worker_home: "https://azai-download-tracker.vibelock.workers.dev/" },
              {
                slug: "azvpn",
                name: "AZVPN",
                status: "live",
                worker_home: null,
                github: GITHUB_RUNTIME,
                placement: "tunnel-concentrator",
              },
              {
                slug: "mmconsensus",
                name: "MMConsensus",
                status: "live",
                worker_home: null,
                github: GITHUB_RUNTIME,
                placement: "consensus-review",
              },
              {
                slug: "toolbench",
                name: "ToolBench",
                status: "live",
                worker_home: null,
                github: GITHUB_RUNTIME,
                placement: "tool-playground",
              },
              {
                slug: "zkattest",
                name: "ZKAttest",
                status: "live",
                worker_home: null,
                github: GITHUB_RUNTIME,
                placement: "receipt-attest",
              },
              {
                slug: "newplace",
                name: "NewPlace",
                status: "live",
                worker_home: null,
                github: GITHUB_RUNTIME,
                placement: "tool-playground",
              },
              { slug: "staticclock", name: "StaticClock", status: "live", worker_home: "https://staticclock-download-tracker.vibelock.workers.dev/" },
              { slug: "decisiongate", name: "DecisionGATE", status: "live", worker_home: "https://decisiongate-download-tracker.vibelock.workers.dev/" },
              { slug: "veillock", name: "VeilLock", status: "local_only", worker_home: "https://veillock-download-tracker.vibelock.workers.dev/" },
            ],
          }),
          { status: 200, headers: { "Content-Type": "application/json" } },
        );
      }
      return new Response(JSON.stringify({ error: "not found" }), { status: 404 });
    });

    const software = await fetchPath("/software", {}, env);
    const html = await software.text();
    assert.match(html, /<h2>Software<\/h2>\s*<div class="soft-line">/);
    for (const name of ["AZAI", "AZVPN", "MMConsensus", "StaticClock", "ToolBench", "ZKAttest", "NewPlace", "DecisionGATE", "VeilLock"]) {
      assert.ok(html.includes(">" + name + "<"), name);
    }
    assert.ok(html.includes('href="' + RUNTIME + '/#task-azvpn"'));
    assert.ok(html.includes('href="' + RUNTIME + '/#task-mmconsensus"'));
    assert.ok(html.includes('href="' + RUNTIME + '/#task-toolbench"'));
    assert.ok(html.includes('href="' + RUNTIME + '/#task-zkattest"'));
    assert.ok(html.includes('href="' + RUNTIME + '/#task-newplace"'));
    assert.doesNotMatch(html, /azvpn-download-tracker|mmconsensus-download-tracker|toolbench-download-tracker|zkattest-download-tracker|newplace-download-tracker/);
    const idx = (name) => html.indexOf(">" + name + "<");
    assert.ok(idx("AZAI") < idx("StaticClock"));
    assert.ok(idx("StaticClock") < idx("DecisionGATE"));
    assert.ok(idx("DecisionGATE") < idx("VeilLock"));
    assert.equal(softwareBucket("StaticClock"), 0);

    const index = await fetchPath("/v1/software", {}, env);
    const doc = await index.json();
    assert.equal(doc.source, "live");
    assert.equal(doc.count, 9);
    assert.equal("" in doc, false);
    assert.deepEqual(doc.tab_placement_slugs.slice(0, 4), ["azinterface", "decisiongate", "forgereceipts", "azcoherence"]);
    const azvpn = doc.products.find((s) => s.slug === "azvpn");
    assert.equal(azvpn.url, RUNTIME + "/#task-azvpn");
    assert.equal(azvpn.worker_home, RUNTIME + "/#task-azvpn");
    assert.equal(azvpn.placement, "tunnel-concentrator");
    const neu = doc.products.find((s) => s.slug === "newplace");
    assert.equal(neu.url, RUNTIME + "/#task-newplace");
    assert.equal(liveProductHref({ slug: "azvpn", worker_home: null, github: GITHUB_RUNTIME }), RUNTIME + "/#task-azvpn");
  });

  it("keeps fallback CATALOG_SLUGS aligned with Worker /v1/software designed-purpose SoT (42)", () => {
    const liveSot = [
      "4dmap",
      "ark",
      "azai",
      "azbot",
      "azbrowser",
      "azchat",
      "azclce",
      "azcoherence",
      "azhub",
      "aziel-corpus",
      "azieltether",
      "azinterface",
      "azmail",
      "aznet",
      "azos",
      "azvpn",
      "chronolock",
      "codelock",
      "decisiongate",
      "embryolock",
      "employeelock",
      "foldlock",
      "forgereceipts",
      "glossafilter",
      "godlock",
      "mialock",
      "miragegrid",
      "mmconsensus",
      "peacelock",
      "postking",
      "shadowlock",
      "spectrallock",
      "staticclock",
      "temporallock",
      "toolbench",
      "trajectorylock",
      "veillock",
      "vibelock",
      "whistlelock",
      "whitestone",
      "zkattest",
      "zsolver",
    ];
    assert.deepEqual([...CATALOG_SLUGS].sort(), [...liveSot].sort());
    const azinterfaceCard = SOFTWARE.find((s) => s.slug === "azinterface");
    assert.equal(azinterfaceCard.one_line, "Open the Softwares suite shell and step pre-locked page cycles.");
    assert.match(azinterfaceCard.description, /suite shell that opens Softwares that can run on this computer/);
    const fourd = SOFTWARE.find((s) => s.slug === "4dmap");
    assert.equal(fourd.one_line, "Inspect the same event on time, change, graph, and place axes at once.");
    assert.match(fourd.description, /including a library pin when the paper gives a date and a place/);
    assert.equal(SOFTWARE.some((s) => s.slug === "trades-runtime"), false);
    const packed = catalogFromLiveDoc({
      software: liveSot.map((slug) => ({
        slug,
        name: CATALOG_NAMES[slug],
        worker_home: ["azvpn", "mmconsensus", "toolbench", "zkattest"].includes(slug) ? null : undefined,
        github: ["azvpn", "mmconsensus", "toolbench", "zkattest"].includes(slug) ? GITHUB_RUNTIME : undefined,
      })),
      tab_placement_slugs: ["azvpn", "mmconsensus", "toolbench", "zkattest"],
    });
    assert.equal(packed.products.length, 42);
    const html = softwareHtml(packed.products);
    assert.match(html, /<h2>Software<\/h2>\s*<div class="soft-line">/);
    for (const slug of liveSot) {
      assert.ok(html.includes(">" + CATALOG_NAMES[slug] + "<"), slug);
    }
    const body = softwareIndexBody(packed);
    assert.equal(body.count, 42);
    assert.equal("" in body, false);
    assert.ok(body.products.every((p) => p.url && /^https?:\/\//i.test(p.url)));
    assert.ok(body.products.some((p) => p.slug === "azvpn" && p.url === RUNTIME + "/#task-azvpn"));
    assert.ok(!body.products.some((p) => /azvpn-download-tracker/.test(p.url || "")));
  });

  it("serves a quiet /v1/update/check pointer at the runtime authority", async () => {
    const env = catalogEnv(async (req) => {
      const path = new URL(req.url).pathname;
      if (path === "/v1/update/check") {
        return new Response(
          JSON.stringify({ ok: true, product: "aziel-runtime", version: "1.6.11" }),
          { status: 200, headers: { "Content-Type": "application/json" } },
        );
      }
      return new Response(JSON.stringify({ error: "not found" }), { status: 404 });
    });

    const res = await fetchPath("/v1/update/check", {}, env);
    assert.equal(res.status, 200);
    const doc = await res.json();
    assert.equal(doc.ok, true);
    assert.equal(doc.author, AUTHOR);
    assert.equal(doc.update_check, "https://aziel-runtime.vibelock.workers.dev/v1/update/check");
    assert.equal(doc.update_check_local, CANON_ORIGIN + "/v1/update/check");
    assert.equal(doc.origin.version, "1.6.11");

    const alias = await fetchPath("/v1/update", {}, env);
    assert.deepEqual(await alias.json(), doc);

    const missing = await fetchPath("/v1/update/check");
    const pointer = await missing.json();
    assert.equal(pointer.ok, true);
    assert.equal(pointer.update_check, "https://aziel-runtime.vibelock.workers.dev/v1/update/check");
    assert.equal(pointer.origin, undefined);

    const opt = await fetchPath("/v1/update/check", { method: "OPTIONS" });
    assert.equal(opt.status, 204);
  });
});

describe("suite node mesh", () => {
  it("never claims a hop mesh and omits mesh-off labels", () => {
    assert.equal(MESH_PATH, "/v1/mesh");
    assert.equal(MESH_STATUS_PATH, "/v1/mesh/status");
    assert.equal(MESH_NODES_PATH, "/v1/mesh/nodes");
    assert.equal(meshEnabled(null), false);
    assert.equal(meshEnabled({ error: "not found" }), false);
    assert.equal(meshEnabled({ enabled: false, mesh: "off" }), false);
    assert.equal(meshEnabled({ enabled: true, mesh: "on" }), true);
    assert.equal(meshQuietLabel(null), "");
    assert.equal(meshQuietLabel({ origin: { enabled: true } }), "mesh on");
    assert.equal(liveNodesLabel(null), "0/0");
    assert.equal(liveNodesLabel({ origin: { enabled: true, live_nodes: 40 } }), "40/—");
    assert.equal(meshNodesCount({ origin: { enabled: true, live_nodes: 40 } }), 40);
    assert.equal(meshLiveNodesCount({ origin: { enabled: true, live_nodes: 40 } }), 40);
    assert.equal(liveNodesCount({ enabled: true, rollup: { live: 40 } }), 0);
    assert.equal(liveNodesCount({ enabled: true, rollup: { mesh: 3, live: 41 }, software_nodes: 41 }), 3);
    assert.equal(liveNodesCount({ enabled: true, software_nodes: 41, nodes: [{}, {}, {}] }), 0);
    assert.equal(meshNodesCount({ enabled: true, software_nodes: 41, nodes: [{}, {}, {}] }), 0);
    assert.equal(liveNodesCount({ enabled: true, human_mesh_users: 2, human_uses: 5 }), 7);
    assert.equal(meshNodesCount({ enabled: true, human_mesh_users: 2, human_uses: 5 }), 7);
    assert.equal(meshLiveNodesCount({ enabled: true, human_mesh_users: 2, human_uses: 5 }), 0);
    assert.equal(liveNodesCount({ enabled: true, live_nodes: 0, software_nodes: 41 }), 0);
    assert.equal(
      liveNodesCount({
        enabled: true,
        live_nodes: 27147,
        human_mesh_users: 0,
        human_uses: 27147,
        software_nodes: 41,
        instance_nodes: 0,
      }),
      27147,
    );
    assert.equal(
      liveNodesLabel({
        origin: {
          enabled: true,
          nodes: 27147,
          live_nodes: 39,
          human_mesh_users: 0,
          human_uses: 27147,
          site_live_viewers: 39,
          live_nodes_plane: "human-mesh-users-site-viewers",
          software_nodes: 41,
          instance_nodes: 0,
        },
      }),
      "27147/39",
    );
    assert.equal(
      liveNodesLabel({
        origin: {
          enabled: true,
          nodes: 28033,
          live_nodes: 4,
          human_mesh_users: 4,
          human_uses: 28029,
          software_nodes: 41,
        },
      }),
      "28033/4",
    );
    assert.equal(meshNodesCount({ enabled: true, nodes: 9, live_nodes: 2, human_uses: 99 }), 9);
    assert.equal(
      meshLiveNodesCount({ enabled: true, nodes: 9, live_nodes: 2 }),
      2,
    );
    assert.equal(
      meshLiveNodesCount({ enabled: true, live_nodes: 4, software_nodes: 41, active_nodes: 41 }),
      4,
    );
    assert.equal(
      meshNodesCount({ enabled: true, nodes: 9, software_nodes: 41, active_nodes: 80 }),
      9,
    );
    assert.equal(
      meshLiveNodesCount(overlaySitePresence({ enabled: true, human_mesh_users: 2, human_uses: 5 }, 3)),
      0,
    );
    assert.equal(
      liveNodesLabel(overlaySitePresence({
        origin: { enabled: true, nodes: 28033, live_nodes: 4, human_mesh_users: 4, human_uses: 28029 },
      }, 3)),
      "28033/7",
    );
    assert.equal(
      liveNodesLabel({
        origin: {
          enabled: true,
          nodes: 500,
          live_nodes: 500,
          human_mesh_users: 0,
          human_uses: 500,
          includes_site_viewers: true,
          live_nodes_plane: "human-mesh-users-site-viewers",
        },
        site_live_nodes: 2,
      }),
      "500/2",
    );
    assert.equal(
      meshLiveNodesCount(overlaySitePresence({
        origin: {
          enabled: true,
          live_nodes: 12,
          live_nodes_includes_viewers: true,
          human_mesh_users: 1,
        },
      }, 9)),
      12,
    );
    assert.equal(overlaySitePresence(null, 2).hdj_excluded, true);
    assert.equal(overlaySitePresence(null, 2).site_live_nodes, 2);
    const ssot = meshSnapshot({
      enabled: true,
      live_nodes: 27147,
      human_mesh_users: 0,
      human_uses: 27147,
      software_nodes: 41,
      instance_nodes: 0,
      human_uses_complete: true,
      human_uses_kv: true,
      human_uses_source: "uses.total",
    });
    assert.equal(ssot.live_nodes, 27147);
    assert.equal(ssot.human_mesh_users, 0);
    assert.equal(ssot.human_uses, 27147);
    assert.notEqual(ssot.live_nodes, ssot.software_nodes);
    assert.equal(ssot.software_nodes, 41);
    assert.equal(ssot.instance_nodes, 0);
    assert.equal(ssot.software_nodes_excluded, true);
    assert.equal(ssot.instance_nodes_excluded, true);
    assert.equal(ssot.human_uses_source, "uses.total");
    assert.equal(QNM_SPEC, "QNM-BUILD-1.0");
    assert.equal(QNM_ENABLE_BEARER, "suite-presence");
    const off = meshStatusBody(null);
    assert.equal(off.ok, true);
    assert.equal(off.author, AUTHOR);
    assert.equal(off.identity, AUTHOR);
    assert.equal(off.enabled, false);
    assert.equal(off.mesh, "off");
    assert.equal(off.default, "on");
    assert.equal(off.live_nodes, 0);
    assert.equal(off.human_mesh_users, 0);
    assert.equal(off.human_uses, 0);
    assert.match(off.live_nodes_note, /human mesh users/);
    assert.equal(off.software_nodes_excluded, true);
    assert.equal(off.instance_nodes_excluded, true);
    assert.equal(off.instance_nodes, 0);
    assert.deepEqual(off.rollup, { live: 0, mesh: 0, locked: 0, isolated: 0 });
    assert.deepEqual(off.bearers, []);
    assert.equal(off.qnm_spec, "QNM-BUILD-1.0");
    assert.equal(off.mesh_enable_bearer, "suite-presence");
    assert.equal(off.mesh_get_never_enables, true);
    assert.match(off.note, /Read-only suite presence is on/);
    assert.doesNotMatch(off.note, /[Dd]efault off/);
    assert.match(off.note, /GET never enables/);
    assert.match(off.note, /suite-presence/);
    assert.match(off.note, /Node Gate/);
    assert.match(off.note, /AZVPN/);
    assert.match(off.note, /wifi\/bluetooth\/rf\/photon/);
    assert.match(off.note, /QNS-CD-1\.0/);
    assert.equal(off.node_gate, true);
    assert.equal(off.neighbor_heal, true);
    assert.equal(off.network, true);
    assert.equal(off.vpn.auto_use, true);
    assert.equal(off.channel_plane.wifi, "on");
    assert.equal(off.worker_hardware, false);
    assert.equal("" in off, false);
    assert.equal(off.login_mesh, false);
    assert.match(MESH_NOTE, /QNS-CD-1\.0/);
    assert.match(MESH_NOTE, /GET never enables/);
    assert.match(MESH_NOTE, /suite-presence/);
    assert.match(MESH_NOTE, /QNM-BUILD-1\.0/);
    assert.equal(QNS_CD_SPEC, "QNS-CD-1.0");
    assert.equal(QNS_CD.spec, "QNS-CD-1.0");
    assert.equal(QNS_CD.title, "photon QNS1 packet transfer");
    assert.equal(QNS_CD.packet, "QNS1");
    assert.equal(QNS_CD.software_tab, false);
    assert.equal(QNS_CD.node_gate, false);
    assert.match(QNS_CD.note, /photon QNS1 packet transfer/);
    assert.equal(QNS_CD.public_proxy, false);
    assert.equal(QNS_CD.qnsd, "local");
    assert.equal(QNS_CD.mesh_default, "on");
    assert.equal(QNS_CD.qnm_node, GITHUB_QNM_NODE);
    assert.equal(QNS_CD.runtime, GITHUB_RUNTIME);
    assert.equal(QNS_CD.pair_custody, AZINTERFACE_GITHUB);
    assert.equal(off.qns_cd_spec, "QNS-CD-1.0");
    assert.equal(off.qns_cd.spec, "QNS-CD-1.0");
    assert.equal(off.origin, undefined);
    const nodes = meshNodesBody(null);
    assert.deepEqual(nodes.nodes, []);
    assert.equal(nodes.qns_cd_spec, "QNS-CD-1.0");
    const snap = meshSnapshot(null);
    assert.equal(snap.enabled, false);
    assert.equal(snap.live_nodes, 0);
    assert.equal(snap.path, CANON_ORIGIN + "/v1/mesh");
    assert.equal(snap.status, CANON_ORIGIN + "/v1/mesh/status");
    assert.equal(snap.runtime, RUNTIME_LOCAL + "/v1/mesh");
    assert.equal(snap.origin, "https://aziel-runtime.vibelock.workers.dev/v1/mesh");
    assert.equal(snap.qns_cd_spec, "QNS-CD-1.0");
    assert.equal(snap.qns_cd.public_proxy, false);
  });

  it("serves /v1/mesh, /v1/mesh/status and /v1/mesh/nodes when runtime 404s", async () => {
    const mesh = await fetchPath("/v1/mesh");
    assert.equal(mesh.status, 200);
    const meshDoc = await mesh.json();
    assert.equal(meshDoc.ok, true);
    assert.equal(meshDoc.live_nodes, 0);
    assert.equal(meshDoc.nodes, 0);
    assert.equal(typeof meshDoc.nodes, "number");
    assert.equal(meshDoc.site_live_viewers, 0);
    assert.equal(meshDoc.live_nodes_plane, "human-mesh-users-site-viewers");
    assert.equal(meshDoc.human_mesh_users, 0);
    assert.equal(meshDoc.human_uses, 0);
    assert.match(meshDoc.live_nodes_note, /human mesh users/);
    assert.equal(meshDoc.mesh_origin, "https://aziel-runtime.vibelock.workers.dev/v1/mesh");
    assert.equal(meshDoc.mesh_local, CANON_ORIGIN + "/v1/mesh");

    const status = await fetchPath("/v1/mesh/status");
    assert.equal(status.status, 200);
    const doc = await status.json();
    assert.equal(doc.ok, true);
    assert.equal(doc.author, AUTHOR);
    assert.equal(doc.identity, AUTHOR);
    assert.equal(doc.enabled, false);
    assert.equal(doc.mesh, "off");
    assert.equal(doc.default, "on");
    assert.equal(doc.live_nodes, 0);
    assert.equal(doc.qnm_spec, "QNM-BUILD-1.0");
    assert.equal(doc.mesh_enable_bearer, "suite-presence");
    assert.equal(doc.mesh_get_never_enables, true);
    assert.equal(doc.mesh_status, "https://aziel-runtime.vibelock.workers.dev/v1/mesh/status");
    assert.equal(doc.mesh_status_local, CANON_ORIGIN + "/v1/mesh/status");
    assert.equal(doc.mesh_status_runtime, RUNTIME_LOCAL + "/v1/mesh/status");
    assert.equal(doc.qns_cd_spec, "QNS-CD-1.0");
    assert.equal(doc.qns_cd.spec, "QNS-CD-1.0");
    assert.equal(doc.qns_cd.software_tab, false);
    assert.match(doc.note, /QNS-CD-1\.0/);
    assert.equal(doc.origin, undefined);

    const nodes = await fetchPath("/v1/mesh/nodes");
    const nodeDoc = await nodes.json();
    assert.equal(nodeDoc.enabled, false);
    assert.deepEqual(nodeDoc.nodes, []);
    assert.equal(nodeDoc.identity, AUTHOR);
    assert.equal(nodeDoc.qns_cd_spec, "QNS-CD-1.0");

    const opt = await fetchPath("/v1/mesh/status", { method: "OPTIONS" });
    assert.equal(opt.status, 204);
    const head = await fetchPath("/v1/mesh/nodes", { method: "HEAD" });
    assert.equal(head.status, 200);
    assert.equal(await head.text(), "");

    const landing = await fetchPath("/", { headers: { "user-agent": "Mozilla/5.0" } });
    const html = await landing.text();
    assert.ok(html.includes('class="theater"'));
    assert.ok(!html.includes("mesh off"));
    assert.ok(!html.includes(">0/0<"));
    assert.ok(!html.includes('id="aziel-live-nodes"'));
    const hub = await fetchPath("/aziel", { headers: { "user-agent": "Mozilla/5.0" } });
    const hubHtml = await hub.text();
    assert.ok(!hubHtml.includes("mesh off"));
    assert.ok(!hubHtml.includes("Live Nodes · off"));
    assert.ok(hubHtml.includes(">0/0<"));
    assert.ok(!hubHtml.includes("Live Nodes · "));
    assert.ok(!hubHtml.includes(">mesh on<"));
  });

  it("attaches origin mesh when the runtime binding answers", async () => {
    const env = {
      AZIEL_RUNTIME: {
        fetch: async (req) => {
          const path = new URL(req.url).pathname;
          if (path === "/v1/mesh" || path === "/v1/mesh/status") {
            return new Response(
              JSON.stringify({
                ok: true,
                enabled: true,
                mesh: "on",
                spec: "QNM-BUILD-1.0",
                bearers: ["suite-presence"],
                live_nodes: 3,
                live_nodes_note: LIVE_NODES_NOTE,
                human_mesh_users: 2,
                human_uses: 1,
                software_nodes: 41,
                instance_nodes: 0,
                locked_nodes: 0,
                isolated_nodes: 0,
                rollup: { live: 41, mesh: 3, locked: 0, isolated: 0 },
                node_count: 41,
              }),
              {
                status: 200,
                headers: { "Content-Type": "application/json" },
              },
            );
          }
          if (path === "/v1/mesh/nodes") {
            return new Response(
              JSON.stringify({
                ok: true,
                enabled: true,
                nodes: [{ id: "a" }, { id: "b" }],
              }),
              { status: 200, headers: { "Content-Type": "application/json" } },
            );
          }
          return new Response(JSON.stringify({ error: "not found" }), { status: 404 });
        },
      },
    };

    const status = await fetchPath("/v1/mesh/status", {}, env);
    const doc = await status.json();
    assert.equal(doc.enabled, true);
    assert.equal(doc.mesh, "on");
    assert.equal(doc.live_nodes, 3);
    assert.equal(typeof doc.nodes, "number");
    assert.equal(doc.nodes, 3);
    assert.equal(doc.site_live_viewers, 0);
    assert.equal(doc.live_nodes_plane, "human-mesh-users-site-viewers");
    assert.equal(doc.rollup.live, doc.live_nodes);
    assert.notEqual(doc.rollup.live, doc.software_nodes);
    assert.equal(doc.human_mesh_users, 2);
    assert.equal(doc.human_uses, 1);
    assert.equal(doc.software_nodes, 41);
    assert.equal(doc.instance_nodes, 0);
    assert.equal(doc.live_nodes, doc.origin.live_nodes);
    assert.notEqual(doc.live_nodes, doc.software_nodes);
    assert.deepEqual(doc.bearers, ["suite-presence"]);
    assert.equal(doc.origin.live_nodes, 3);

    const nodes = await fetchPath("/v1/mesh/nodes", {}, env);
    const nodeDoc = await nodes.json();
    assert.equal(nodeDoc.enabled, true);
    assert.equal(nodeDoc.nodes.length, 2);

    const software = await fetchPath("/v1/software", {}, env);
    const index = await software.json();
    assert.equal(index.mesh.enabled, true);
    assert.equal(index.mesh.mesh, "on");
    assert.equal(index.mesh.live_nodes, 3);
    assert.equal(index.mesh.human_mesh_users, 2);
    assert.equal(index.mesh.software_nodes, 41);
    assert.equal(index.mesh.instance_nodes, 0);
    assert.notEqual(index.mesh.live_nodes, index.mesh.software_nodes);
    assert.deepEqual(index.mesh.bearers, ["suite-presence"]);
    assert.equal(index.mesh.qns_cd_spec, "QNS-CD-1.0");
    assert.equal(index.mesh.default, "on");

    const landing = await fetchPath("/", { headers: { "user-agent": "Mozilla/5.0" } }, env);
    const html = await landing.text();
    assert.ok(html.includes('class="theater"'));
    assert.ok(!html.includes(">mesh on<"));
    assert.ok(!html.includes(">3/3<"));
    assert.ok(!html.includes('id="aziel-live-nodes"'));
    assert.ok(!html.includes('name="aziel-mesh-status"'));
    const hub = await fetchPath("/aziel", { headers: { "user-agent": "Mozilla/5.0" } }, env);
    const hubHtml = await hub.text();
    assert.ok(hubHtml.includes(">mesh on<"));
    assert.ok(hubHtml.includes(">3/2<"));
    assert.ok(hubHtml.includes('id="Nodes">3<'));
    assert.ok(hubHtml.includes('id="LiveNodes">2<'));
    assert.ok(!hubHtml.includes(">3/3<"));
    assert.ok(!hubHtml.includes(">4/13<"));
    assert.ok(!hubHtml.includes(">Live Nodes · 3<"));
    assert.ok(!hubHtml.includes(">Live Nodes · 41<"));
    assert.ok(!hubHtml.includes(">41/"));
    assert.ok(hubHtml.includes('id="aziel-live-nodes"'));
    assert.ok(hubHtml.includes('title="Nodes: human mesh users + human uses. Live Nodes: human mesh users + site viewers on godlock.uk, azieleliab.com, and azielcorpuslibrary.net."'));
    assert.ok(hubHtml.includes('name="aziel-mesh-status"'));
    const softwarePage = await fetchPath("/software", {}, env);
    const softwareHtml = await softwarePage.text();
    assert.ok(softwareHtml.includes(">3/2<"));
    assert.ok(softwareHtml.includes('id="LiveNodes">2<'));
    assert.ok(!softwareHtml.includes(">Live Nodes · 3<"));
    assert.ok(!softwareHtml.includes(">Live Nodes · 41<"));
    assert.ok(softwareHtml.includes('href="/v1/mesh"'));
    const landingSoft = softwareHtml.match(/<div class="soft-line">[\s\S]*?<\/div>/);
    assert.ok(landingSoft);
    assert.doesNotMatch(landingSoft[0], /Live Nodes/i);

    const sameOrigin = await fetchPath("/v1/mesh", {}, env);
    const sameOriginDoc = await sameOrigin.json();
    assert.equal(typeof sameOriginDoc.nodes, "number");
    assert.equal(sameOriginDoc.nodes, 3);
    assert.equal(sameOriginDoc.live_nodes, 3);
    assert.equal(sameOriginDoc.live_nodes_plane, "human-mesh-users-site-viewers");
    assert.notEqual(sameOriginDoc.live_nodes, sameOriginDoc.software_nodes);

    const runtimeMesh = await fetchPath("/runtime/v1/mesh", {}, env);
    const runtimeMeshDoc = await runtimeMesh.json();
    assert.equal(runtimeMeshDoc.nodes, sameOriginDoc.nodes);
    assert.equal(runtimeMeshDoc.live_nodes, sameOriginDoc.live_nodes);
    assert.equal(runtimeMeshDoc.site_live_viewers, sameOriginDoc.site_live_viewers);

    const runtimeStatus = await fetchPath("/runtime/v1/mesh/status", {}, env);
    assert.equal(runtimeStatus.status, 200);
    const runtimeDoc = await runtimeStatus.json();
    assert.equal(runtimeDoc.enabled, true);
    assert.equal(runtimeDoc.author, AUTHOR);
  });

  it("injects mesh paths into proxied OpenAPI, cite, and llms", () => {
    const spec = injectMeshOpenApi({ openapi: "3.1.0", paths: { "/v1/health": {} } });
    assert.ok(spec.paths["/runtime/v1/mesh"].get);
    assert.ok(spec.paths["/runtime/v1/mesh/status"].get);
    assert.ok(spec.paths["/runtime/v1/mesh/nodes"].get);
    assert.ok(spec.paths["/v1/health"]);

    const already = injectMeshOpenApi({
      openapi: "3.1.0",
      paths: { "/v1/mesh/status": { get: { summary: "origin" } } },
    });
    assert.equal(already.paths["/v1/mesh/status"].get.summary, "origin");
    assert.equal(already.paths["/runtime/v1/mesh/status"], undefined);

    const cited = JSON.parse(injectMeshDiscovery(JSON.stringify({ author: AUTHOR }), "application/json", "/cite.json"));
    assert.equal(cited.mesh, RUNTIME_LOCAL + "/v1/mesh");
    assert.equal(cited.mesh_status, RUNTIME_LOCAL + "/v1/mesh/status");
    assert.match(cited.live_nodes_note, /human mesh users/);
    assert.equal(cited.mesh_default, "on");
    assert.equal(cited.qnm_spec, "QNM-BUILD-1.0");
    assert.equal(cited.mesh_enable_bearer, "suite-presence");
    assert.equal(cited.mesh_get_never_enables, true);
    assert.equal(cited.qns_cd_spec, "QNS-CD-1.0");
    assert.equal(cited.qns_cd.qnm_node, GITHUB_QNM_NODE);

    const alreadyCited = JSON.parse(
      injectMeshDiscovery(JSON.stringify({ author: AUTHOR, mesh_status: "/v1/mesh/status", mesh_nodes: "/v1/mesh/nodes" }), "application/json", "/cite.json"),
    );
    assert.equal(alreadyCited.qns_cd_spec, "QNS-CD-1.0");

    const llms = injectMeshDiscovery("# Aziel Eliab Runtime\n", "text/plain", "/llms.txt");
    assert.match(llms, /\/v1\/mesh\/status/);
    assert.match(llms, /read-only suite presence is on/);
    assert.doesNotMatch(llms, /default off/);
    assert.match(llms, /QNM-BUILD-1\.0/);
    assert.match(llms, /suite-presence/);
    assert.match(llms, /GET never enables/);
    assert.match(llms, /QNS-CD-1\.0/);

    const robots = injectMeshDiscovery("User-agent: *\nAllow: /\n", "text/plain", "/robots.txt");
    assert.doesNotMatch(robots, /mesh/);

    const health = injectMeshDiscovery(JSON.stringify({ ok: true, author: AUTHOR }), "application/json", "/v1/health");
    assert.equal(JSON.parse(health).mesh_status, undefined);
  });
});

describe("edge cache and cost", () => {
  it("sends public Cache-Control on HTML and long cache on SEO, not no-store", async () => {
    const home = await fetchPath("/");
    assert.equal(home.status, 200);
    assert.equal(home.headers.get("cache-control"), HTML_CACHE);
    assert.doesNotMatch(home.headers.get("cache-control"), /no-store/i);
    const homeBody = await home.text();
    assert.ok(homeBody.includes('class="theater"'));
    assert.ok(!homeBody.includes("#software-azai"));
    assert.ok(!homeBody.includes(">AZAI<"));
    assert.ok(!homeBody.includes("<main"));
    const softwareRes = await fetchPath("/software");
    assert.equal(softwareRes.status, 200);
    assert.ok((await softwareRes.text()).includes(">AZAI<"));

    const donateBare = await fetchPath("/donate");
    assert.equal(donateBare.status, 302);
    assert.equal(donateBare.headers.get("location"), "https://www.azieleliab.com/donate?v=png");

    const donate = await fetchPath("/donate?v=png");
    assert.equal(donate.status, 200);
    assert.equal(donate.headers.get("cache-control"), DONATE_HTML_CACHE);
    assert.match(donate.headers.get("cache-control"), /no-store/i);
    assert.ok((await donate.text()).includes("Nothing is free."));

    const robots = await fetchPath("/robots.txt");
    const llms = await fetchPath("/llms.txt");
    const sitemap = await fetchPath("/sitemap.xml");
    assert.equal(robots.headers.get("cache-control"), SEO_CACHE);
    assert.equal(llms.headers.get("cache-control"), SEO_CACHE);
    assert.equal(sitemap.headers.get("cache-control"), SEO_CACHE);
    const robotsBody = await robots.text();
    const llmsBody = await llms.text();
    const mapBody = await sitemap.text();
    assert.ok(robotsBody.includes("User-agent: *"));
    assert.ok(robotsBody.includes("Allow: /"));
    assert.ok(robotsBody.includes("User-agent: GPTBot"));
    assert.ok(llmsBody.includes("Author: " + AUTHOR));
    assert.ok(llmsBody.includes("PeaceLock"));
    assert.ok(mapBody.includes("<loc>" + CANON_ORIGIN + "/</loc>"));
  });

  it("packs the Software catalog so a warm HIT does not fetch runtime twice", async () => {
    const paths = [];
    const env = {
      VIEWS: memoryKv(0),
      __CACHE: memoryCache(),
      AZIEL_RUNTIME: {
        fetch: async (req) => {
          const path = new URL(req.url).pathname;
          paths.push(path);
          if (path === "/v1/software") {
            return new Response(
              JSON.stringify({
                ok: true,
                products: [
                  { slug: "azai", name: "AZAI", worker_home: "https://azai-download-tracker.vibelock.workers.dev/" },
                  { slug: "newlock", name: "NewLock", worker_home: "https://newlock-download-tracker.vibelock.workers.dev/" },
                ],
              }),
              { status: 200, headers: { "Content-Type": "application/json" } },
            );
          }
          return new Response(JSON.stringify({ error: "not found" }), { status: 404 });
        },
      },
    };

    const first = await fetchPath("/v1/software", { headers: { "user-agent": "Mozilla/5.0" } }, env);
    const firstDoc = await first.json();
    assert.equal(firstDoc.source, "live");
    assert.ok(firstDoc.software.some((s) => s.name === "NewLock"));

    const before = paths.filter((p) => p === "/v1/software" || p === "/v1/fraggate/list").length;
    assert.equal(before, 1);

    const second = await fetchPath("/cite.json", {}, env);
    const cite = await second.json();
    assert.ok(cite.software_names.some((s) => s.name === "NewLock"));

    const after = paths.filter((p) => p === "/v1/software" || p === "/v1/fraggate/list").length;
    assert.equal(after, before);

    const home = await fetchPath("/", { headers: { "user-agent": "Mozilla/5.0" } }, env);
    const html = await home.text();
    assert.ok(html.includes('class="theater"'));
    assert.ok(!html.includes("#software-newlock"));
    assert.ok(!html.includes("#software-azai"));
    const hub = await fetchPath("/aziel", { headers: { "user-agent": "Mozilla/5.0" } }, env);
    const hubHtml = await hub.text();
    assert.ok(hubHtml.includes("#software-newlock"));
    assert.ok(hubHtml.includes("#software-azai"));
    const softwarePage = await fetchPath("/software", {}, env);
    const softwareBody = await softwarePage.text();
    assert.ok(softwareBody.includes(">NewLock<"));
    assert.ok(softwareBody.includes(">AZAI<"));
    assert.equal(paths.filter((p) => p === "/v1/software" || p === "/v1/fraggate/list").length, before);
  });

  it("keeps counting humans on cached HTML without extra KV reads", async () => {
    const base = memoryKv(4);
    let gets = 0;
    const env = {
      VIEWS: {
        async get(key) {
          gets += 1;
          return base.get(key);
        },
        async put(key, value) {
          return base.put(key, value);
        },
      },
      __CACHE: memoryCache(),
    };

    const a = await fetchPath("/", { headers: { "user-agent": "Mozilla/5.0" } }, env);
    const aBody = await a.text();
    assert.ok(aBody.includes('class="theater"'));
    assert.ok(!aBody.includes('id="views"'));
    assert.ok(!aBody.includes(">5<span>views</span>"));
    const getsAfterFirst = gets;

    const b = await fetchPath("/", { headers: { "user-agent": "Mozilla/5.0" } }, env);
    assert.equal(b.status, 200);
    const bBody = await b.text();
    assert.ok(bBody.includes('class="theater"'));
    assert.ok(!bBody.includes('id="views"'));

    const stats = await fetchPath("/v1/stats", {}, env);
    assert.deepEqual(await stats.json(), missStats(6, 1));
    assert.ok(gets <= getsAfterFirst);

    const kv = memoryKv(10);
    let incrementGets = 0;
    const views = {
      async get(key) {
        incrementGets += 1;
        return kv.get(key);
      },
      async put(key, value) {
        return kv.put(key, value);
      },
    };
    assert.equal(await incrementViews({ VIEWS: views }), 11);
    assert.equal(await incrementViews({ VIEWS: views }), 12);
    assert.equal(incrementGets, 1);
  });

  it("soft-caps update/check origin refresh and still returns the full pointer", async () => {
    let origin = 0;
    const env = {
      AZIEL_RUNTIME: {
        fetch: async (req) => {
          if (new URL(req.url).pathname === "/v1/update/check") {
            origin += 1;
            return new Response(JSON.stringify({ ok: true, version: "1.6.13" }), {
              status: 200,
              headers: { "Content-Type": "application/json" },
            });
          }
          return new Response(JSON.stringify({ error: "not found" }), { status: 404 });
        },
      },
    };

    for (let i = 0; i < FANOUT_MAX + 8; i++) {
      const res = await handleRequest(
        new Request("https://www.azieleliab.com/v1/update/check", { headers: { "user-agent": "Mozilla/5.0" } }),
        env,
      );
      assert.equal(res.status, 200);
      const doc = await res.json();
      assert.equal(doc.ok, true);
      assert.equal(doc.author, AUTHOR);
      assert.ok(doc.update_check.includes("/v1/update/check"));
    }
    assert.equal(origin, FANOUT_MAX);

    env.OPERATOR_TOKEN = "op-secret";
    const op = await handleRequest(
      new Request("https://www.azieleliab.com/v1/update/check", {
        headers: { "user-agent": "Mozilla/5.0", "x-aziel-runtime-token": "op-secret" },
      }),
      env,
    );
    assert.equal(op.status, 200);
    assert.equal(origin, FANOUT_MAX + 1);
    assert.equal(isOperator(new Request("https://www.azieleliab.com/", { headers: { authorization: "Bearer op-secret" } }), env), true);
    assert.equal(allowOriginRefresh(new Request("https://www.azieleliab.com/"), {}, "update"), true);
  });
});

describe("film entry", () => {
  it("serves only the film theater at / and opens the hub after Enter", async () => {
    const res = await fetchPath("/");
    assert.equal(res.status, 200);
    const body = await res.text();
    assert.ok(body.includes('class="theater"'));
    assert.ok(body.includes('href="/aziel"'));
    assert.ok(!body.includes('href="#aziel"'));
    assert.ok(body.includes(">Enter</a>"));
    assert.ok(body.includes("/film/aziel-runtime.mp4?v=2"));
    assert.ok(body.includes('poster="/film/poster.jpg"'));
    assert.ok(body.includes("controls"));
    assert.ok(body.includes("Cormorant Garamond"));
    assert.ok(body.includes("IBM Plex Mono"));
    assert.ok(body.includes("No caption track was published"));
    assert.ok(body.includes("<h1>You don’t get to know me.</h1>"));
    assert.ok(body.includes('name="description" content="' + DESCRIPTION + '"'));
    assert.ok(body.includes('property="og:description" content="' + DESCRIPTION + '"'));
    assert.ok(!(body.split("<body>")[1] || "").includes(DESCRIPTION));
    assert.ok(body.includes("You don’t get to know me."));
    assert.ok(body.includes('"aziel":"/aziel"'));
    assert.ok(!body.includes('<h1 id="aziel">'));
    assert.ok(!body.includes("<main"));
    assert.ok(!body.includes('aria-label="Spine"'));
    assert.ok(!body.includes('class="brandrow"'));
    assert.ok(!body.includes('class="soft-'));
    assert.ok(!body.includes('id="views"'));
    assert.ok(!body.includes("scrollIntoView"));
    assert.ok(body.includes('"@type":"Person"'));
    assert.ok(body.includes("https://www.azieleliab.com/#aziel"));
    const hub = await fetchPath("/aziel");
    const hubBody = await hub.text();
    assert.ok(!hubBody.includes('class="theater"'));
    assert.ok(hubBody.includes('<h1 id="aziel">Aziel Eliab</h1>'));
    assert.ok(hubBody.includes('name="description" content="' + DESCRIPTION + '"'));
    assert.ok(hubBody.includes('property="og:description" content="' + DESCRIPTION + '"'));
    assert.ok(!(hubBody.split("<body>")[1] || "").includes(DESCRIPTION));
    assert.ok(hubBody.includes('<main class="wrap">'));
    assert.ok(hubBody.includes('aria-label="Spine"'));
    const about = await fetchPath("/about");
    const aboutBody = await about.text();
    assert.ok(!aboutBody.includes('class="theater"'));
    assert.ok(aboutBody.includes('<h1 id="aziel">Aziel Eliab</h1>'));
  });

  it("keeps the film gate on / and the ecosystem footer on the other pages", async () => {
    const res = await fetchPath("/");
    assert.equal(res.status, 200);
    assert.equal(
      res.headers.get("link"),
      "<" +
        CANON_ORIGIN +
        '/rss.xml>; rel="alternate"; type="application/rss+xml", <' +
        CANON_ORIGIN +
        '/atom.xml>; rel="alternate"; type="application/atom+xml", <' +
        CANON_ORIGIN +
        '/feed.json>; rel="alternate"; type="application/feed+json"',
    );
    assert.equal(res.headers.get("vary"), "Accept");
    const html = await res.text();
    const head = html.split("<body>")[0];
    const body = html.split("<body>")[1] || "";
    assert.ok(body.includes('class="theater"'));
    assert.ok(body.includes('<source src="/film/aziel-runtime.mp4?v=2" type="video/mp4">'));
    assert.ok(body.includes('poster="/film/poster.jpg"'));
    assert.ok(body.includes('src="/film/poster.jpg"'));
    assert.ok(body.includes('class="enter" href="/aziel">Enter</a>'));
    assert.ok(body.includes('id="stat-views"'));
    assert.ok(body.includes('id="Nodes"'));
    assert.doesNotMatch(body, /class="colophon"|class="site-footer"|class="ecosystem"|<footer|ecosystem-title/);
    assert.ok(!body.includes(ECOSYSTEM_TITLE));
    assert.ok(!body.includes("Knowing is collection."));
    assert.ok(!body.includes('aria-label="Film doors"'));
    assert.ok(head.includes('rel="canonical" href="' + CANON_ORIGIN + '/"'));
    assert.ok(head.includes('property="og:title"'));
    assert.ok(head.includes('"@id":"https://www.azieleliab.com/#aziel"'));
    assert.ok(head.includes('"sameAs"'));
    assert.ok(
      head.includes(
        '<link rel="alternate" type="application/rss+xml" href="' + CANON_ORIGIN + '/rss.xml"',
      ),
    );
    for (const path of ["/who", "/comics", "/software", "/donate?v=png"]) {
      const page = await fetchPath(path);
      assert.equal(page.status, 200, path);
      const pageHtml = await page.text();
      const footer = pageHtml.match(/<footer>[\s\S]*?<\/footer>/);
      assert.ok(footer, path);
      assert.ok(footer[0].includes('class="site-footer"'), path);
      assert.ok(footer[0].includes('class="ecosystem"'), path);
      assert.ok(footer[0].includes(ECOSYSTEM_TITLE), path);
      for (const link of ECOSYSTEM_LINKS) {
        assert.ok(footer[0].includes('href="' + link.href + '"'), path + " " + link.label);
      }
    }
  });

  it("serves the film file, poster, and a byte range from this origin", async () => {
    const head = await fetchPath("/film/aziel-runtime.mp4", { method: "HEAD" });
    assert.equal(head.status, 200);
    assert.match(head.headers.get("content-type"), /video\/mp4/);
    assert.equal(head.headers.get("accept-ranges"), "bytes");
    assert.ok(Number(head.headers.get("content-length")) > 1000000);

    const range = await fetchPath("/film/aziel-runtime.mp4?v=2", {
      headers: { range: "bytes=4-7" },
    });
    assert.equal(range.status, 206);
    assert.equal(range.headers.get("content-range"), "bytes 4-7/" + head.headers.get("content-length"));
    const brand = new TextDecoder().decode(await range.arrayBuffer());
    assert.equal(brand, "ftyp");

    const poster = await fetchPath("/film/poster.jpg");
    assert.equal(poster.status, 200);
    assert.match(poster.headers.get("content-type"), /image\/jpeg/);
    const jpg = new Uint8Array(await poster.arrayBuffer());
    assert.equal(jpg[0], 0xff);
    assert.equal(jpg[1], 0xd8);

    const grain = await fetchPath("/film/grain.png");
    assert.equal(grain.status, 200);
    assert.match(grain.headers.get("content-type"), /image\/png/);

    const og = await fetchPath("/og.jpg");
    assert.equal(og.status, 200);
    assert.match(og.headers.get("content-type"), /image\/jpeg/);

    const missing = await fetchPath("/film/missing.mp4");
    assert.equal(missing.status, 404);
  });
});

describe("Comics tab", () => {
  it("puts Comics on the spine and plays six films oldest first at /comics", async () => {
    assert.equal(COMICS_PATH, "/comics");
    assert.equal(COMICS_HREF, CANON_ORIGIN + "/comics");
    assert.equal(COMICS_TITLE, "Comics");
    assert.equal(COMICS_DESCRIPTION, "Six short films, oldest first.");
    assert.deepEqual(
      COMICS.map((film) => film.title),
      ["The Aziel-Runtime", "Aziel Runtime", "The Field", "The Receipts", "THE PSYOP", "Aziel Boards the Plane"],
    );
    assert.equal(SOFTWARE.length, 42);
    assert.equal(CATALOG_SLUGS.length, 42);

    const nav = spineNav("comics");
    assert.ok(nav.includes(">Comics<"));
    assert.ok(nav.includes('href="' + COMICS_HREF + '"'));
    assert.ok(nav.includes('aria-current="page"'));
    assert.ok(pageHtml().includes('href="' + COMICS_HREF + '"'));

    const theater = await fetchPath("/");
    const theaterBody = await theater.text();
    assert.ok(theaterBody.includes('class="theater"'));
    assert.ok(!theaterBody.includes('aria-label="Spine"'));
    assert.ok(!theaterBody.includes("/comics/the-field.mp4"));
    assert.ok(!theaterBody.includes("/comics/the-psyop.mp4"));
    assert.ok(!theaterBody.includes("THE PSYOP"));
    assert.ok(!theaterBody.includes("/comics/aziel-boards-the-plane.mp4"));
    assert.ok(!theaterBody.includes("Aziel Boards the Plane"));
    assert.ok(!theaterBody.includes("The Record"));

    for (const path of ["/comics", "/comics/"]) {
      const res = await fetchPath(path);
      assert.equal(res.status, 200, path);
      assert.match(res.headers.get("content-type"), /text\/html/, path);
      const body = await res.text();
      assert.equal(comicsHtml(), body);
      assert.ok(body.includes("<title>Comics — " + AUTHOR + "</title>"), path);
      assert.ok(body.includes('rel="canonical" href="' + COMICS_HREF + '"'), path);
      assert.ok(body.includes("<h1>Comics</h1>"), path);
      assert.ok(body.includes(COMICS_DESCRIPTION), path);
      assert.ok(!body.includes("The Record"), path);
      assert.ok(!body.includes("aziel-corpus-the-record"), path);
      let at = -1;
      for (const film of COMICS) {
        const titleAt = body.indexOf("<h2>" + film.title + "</h2>");
        assert.ok(titleAt > at, film.title);
        at = titleAt;
        assert.ok(body.includes('poster="' + film.poster + '"'), film.poster);
        assert.ok(body.includes('src="' + film.src + '"'), film.src);
        assert.ok(body.includes('aria-label="' + film.title + '"'), film.title);
        const liEnd = body.indexOf("</li>", titleAt);
        const card = body.slice(titleAt, liEnd);
        if (film.line) {
          const lineAt = card.indexOf(film.line);
          const videoAt = card.indexOf("<video");
          assert.ok(lineAt > 0 && lineAt < videoAt, film.id);
        } else {
          assert.equal(card.includes('class="reel-line"'), false, film.id);
        }
        if (film.x) {
          assert.ok(card.includes('href="' + film.x + '"'), film.x);
        } else {
          assert.equal(card.includes('class="reel-x"'), false, film.id);
          assert.equal(card.includes("href="), false, film.id);
        }
      }
    }

    const head = await fetchPath("/comics", { method: "HEAD" });
    assert.equal(head.status, 200);
    assert.equal(await head.text(), "");
    const post = await fetchPath("/comics", { method: "POST" });
    assert.equal(post.status, 405);
    const apex = await handleRequest(new Request("https://azieleliab.com/comics"));
    assert.equal(apex.status, 301);
    assert.equal(apex.headers.get("location"), COMICS_HREF);

    const robots = robotsTxt();
    const ai = aiTxt();
    const map = sitemapXml();
    assert.ok(robots.includes("Allow: /comics"));
    assert.ok(robots.includes("Allow: /comics/"));
    assert.ok(ai.includes("Allow: /comics"));
    assert.ok(map.includes("<loc>" + COMICS_HREF + "</loc>"));
    assert.ok(llmsTxt().includes(COMICS_HREF));
    assert.ok(llmsTxt().includes("six short films, oldest first"));
    assert.ok(ai.includes("six short films, oldest first"));
    assert.ok(!llmsTxt().includes("five short films"));
    assert.ok(!ai.includes("five short films"));

    for (const film of COMICS) {
      const asset = await fetchPath(film.src, { method: "HEAD" });
      assert.equal(asset.status, 200, film.src);
      assert.match(asset.headers.get("content-type"), /video\/mp4/, film.src);
      assert.equal(asset.headers.get("accept-ranges"), "bytes", film.src);
      assert.ok(Number(asset.headers.get("content-length")) > 100000, film.src);
      const range = await fetchPath(film.src, { headers: { range: "bytes=4-7" } });
      assert.equal(range.status, 206, film.src);
      assert.equal(new TextDecoder().decode(await range.arrayBuffer()), "ftyp", film.src);
      const poster = await fetchPath(film.poster);
      assert.equal(poster.status, 200, film.poster);
      assert.match(poster.headers.get("content-type"), /image\/jpeg/, film.poster);
      const jpg = new Uint8Array(await poster.arrayBuffer());
      assert.equal(jpg[0], 0xff, film.poster);
      assert.equal(jpg[1], 0xd8, film.poster);
    }
  });
});
