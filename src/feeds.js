/** Atom and JSON Feed for the same items as /rss.xml.
 * No per-item publication clock. The Atom updated value is the identity-lock
 * floor shared by the whole feed (sitemap lastmod floor), not a film date.
 * Author: Aziel Eliab.
 */
import { AUTHOR, CANON_ORIGIN, DESCRIPTION, LICENSE, SIGIL, SITE } from "./copy.js";
import { normalizeFeedHosts, rssItems, RSS_HREF } from "./rss.js";

export const ATOM_PATH = "/atom.xml";
export const ATOM_HREF = CANON_ORIGIN + ATOM_PATH;
export const FEED_JSON_PATH = "/feed.json";
export const FEED_JSON_HREF = CANON_ORIGIN + FEED_JSON_PATH;
/** Same day as SITEMAP_LASTMOD_FLOOR. Not a per-item publication date. */
export const FEED_IDENTITY_LOCK = "2026-10-02";
export const FEED_UPDATED = FEED_IDENTITY_LOCK + "T00:00:00Z";

function xmlText(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function xmlAttr(value) {
  return xmlText(value).replace(/"/g, "&quot;");
}

export function atomAlternateLink() {
  return (
    '<link rel="alternate" type="application/atom+xml" href="' +
    ATOM_HREF +
    '" title="' +
    xmlText(SITE) +
    '">'
  );
}

export function jsonFeedAlternateLink() {
  return (
    '<link rel="alternate" type="application/feed+json" href="' +
    FEED_JSON_HREF +
    '" title="' +
    xmlText(SITE) +
    '">'
  );
}

/** HTTP Link header. RSS plus the Atom and JSON mirrors. */
export function feedLinkHeader() {
  return [
    "<" + RSS_HREF + '>; rel="alternate"; type="application/rss+xml"',
    "<" + ATOM_HREF + '>; rel="alternate"; type="application/atom+xml"',
    "<" + FEED_JSON_HREF + '>; rel="alternate"; type="application/feed+json"',
  ].join(", ");
}

function entryXml(item) {
  const lines = [
    "  <entry>",
    "    <title>" + xmlText(item.title) + "</title>",
    '    <link href="' + xmlAttr(item.link) + '" rel="alternate"/>',
    "    <id>" + xmlText(item.guid || item.link) + "</id>",
    "    <updated>" + FEED_UPDATED + "</updated>",
    "    <summary>" + xmlText(item.description) + "</summary>",
  ];
  if (item.category) lines.push('    <category term="' + xmlAttr(item.category) + '"/>');
  lines.push("  </entry>");
  return lines.join("\n");
}

/** Stable bytes. Every updated stamp is the identity-lock floor. */
export function atomXml() {
  const items = rssItems();
  return normalizeFeedHosts(
    [
      '<?xml version="1.0" encoding="UTF-8"?>',
      '<feed xmlns="http://www.w3.org/2005/Atom">',
      "  <title>" + xmlText(SITE) + "</title>",
      '  <link href="' + xmlAttr(CANON_ORIGIN + "/") + '" rel="alternate"/>',
      '  <link href="' + xmlAttr(ATOM_HREF) + '" rel="self" type="application/atom+xml"/>',
      "  <id>" + xmlText(ATOM_HREF) + "</id>",
      "  <!-- updated is the identity-lock floor, not a per-item publication clock. Same items as /rss.xml. -->",
      "  <updated>" + FEED_UPDATED + "</updated>",
      "  <author><name>" + xmlText(AUTHOR) + "</name></author>",
      "  <rights>" + xmlText(LICENSE + ". " + AUTHOR + ".") + "</rights>",
      "  <generator>azieleliab-com</generator>",
      "  <logo>" + xmlText(SIGIL) + "</logo>",
      items.map(entryXml).join("\n"),
      "</feed>",
      "",
    ].join("\n"),
  );
}

/** JSON Feed 1.1. Dates omitted: this site has no per-item publication clock. */
export function feedJson() {
  const items = rssItems().map((item) => {
    const row = {
      id: item.guid || item.link,
      url: item.link,
      title: item.title,
      content_text: item.description,
    };
    if (item.category) row.tags = [item.category];
    return row;
  });
  return {
    version: "https://jsonfeed.org/version/1.1",
    title: SITE,
    home_page_url: CANON_ORIGIN + "/",
    feed_url: FEED_JSON_HREF,
    description: DESCRIPTION,
    icon: SIGIL,
    language: "en",
    authors: [{ name: AUTHOR, url: CANON_ORIGIN + "/" }],
    items,
  };
}
