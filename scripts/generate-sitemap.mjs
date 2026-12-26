import { existsSync, readFileSync, writeFileSync, mkdirSync } from "node:fs";
import path from "node:path";

const SITE_URL = "https://auctus.id";
const STATIC_ROUTES = [
  { path: "/", changefreq: "weekly", priority: "1.0" },
  { path: "/engines", changefreq: "monthly", priority: "0.9" },
  { path: "/archive", changefreq: "weekly", priority: "0.9" },
  { path: "/journal", changefreq: "weekly", priority: "0.8" },
  { path: "/about", changefreq: "monthly", priority: "0.7" },
  { path: "/contact", changefreq: "monthly", priority: "0.8" },
];

function readEnvLocalCmsUrl() {
  const envPath = path.resolve(process.cwd(), ".env.local");
  if (!existsSync(envPath)) return undefined;
  const content = readFileSync(envPath, "utf8");
  for (const line of content.split(/\r?\n/)) {
    const match = line.match(/^\s*VITE_CMS_URL\s*=\s*(.+?)\s*$/);
    if (match) {
      return match[1].replace(/^["']|["']$/g, "");
    }
  }
  return undefined;
}

function escapeXml(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function formatLastmod(rawDate) {
  if (!rawDate) return undefined;
  const parsed = new Date(rawDate);
  if (Number.isNaN(parsed.getTime())) return undefined;
  return parsed.toISOString().slice(0, 10);
}

function getOutPath() {
  const flagIndex = process.argv.indexOf("--out");
  if (flagIndex !== -1 && process.argv[flagIndex + 1]) {
    return path.resolve(process.cwd(), process.argv[flagIndex + 1]);
  }
  return path.resolve(process.cwd(), "dist/sitemap.xml");
}

async function fetchCmsRoutes(cmsUrl) {
  const endpoint = `${cmsUrl.replace(/\/+$/, "")}/api/site-content`;
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 5000);

  try {
    const response = await fetch(endpoint, {
      headers: { Accept: "application/json" },
      signal: controller.signal,
    });
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }
    const data = await response.json();
    const dynamicRoutes = [];

    if (Array.isArray(data?.cases)) {
      for (const item of data.cases) {
        if (typeof item?.slug === "string" && item.slug.trim()) {
          dynamicRoutes.push({
            path: `/archive/${encodeURIComponent(item.slug.trim())}`,
            changefreq: "monthly",
            priority: "0.7",
          });
        }
      }
    }

    if (Array.isArray(data?.posts)) {
      for (const post of data.posts) {
        if (typeof post?.slug === "string" && post.slug.trim()) {
          dynamicRoutes.push({
            path: `/journal/${encodeURIComponent(post.slug.trim())}`,
            changefreq: "monthly",
            priority: "0.7",
            lastmod: formatLastmod(post.publishedAt),
          });
        }
      }
    }

    console.log(
      `[sitemap] Loaded ${dynamicRoutes.length} dynamic route(s) from ${endpoint}`,
    );
    return dynamicRoutes;
  } catch (err) {
    console.warn(
      `[sitemap] Skipping dynamic CMS routes (${err instanceof Error ? err.message : String(err)})`,
    );
    return [];
  } finally {
    clearTimeout(timeout);
  }
}

function buildSitemapXml(routes) {
  const seen = new Set();
  const entries = [];

  for (const route of routes) {
    const loc = `${SITE_URL}${route.path}`;
    if (seen.has(loc)) continue;
    seen.add(loc);

    const lines = [
      "  <url>",
      `    <loc>${escapeXml(loc)}</loc>`,
      route.lastmod ? `    <lastmod>${escapeXml(route.lastmod)}</lastmod>` : null,
      route.changefreq ? `    <changefreq>${escapeXml(route.changefreq)}</changefreq>` : null,
      route.priority ? `    <priority>${escapeXml(route.priority)}</priority>` : null,
      "  </url>",
    ].filter(Boolean);

    entries.push(lines.join("\n"));
  }

  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...entries,
    "</urlset>",
    "",
  ].join("\n");
}

async function main() {
  const cmsUrl =
    process.env.VITE_CMS_URL || readEnvLocalCmsUrl() || "https://cms.auctus.id";
  const outPath = getOutPath();
  const dynamicRoutes = await fetchCmsRoutes(cmsUrl);
  const xml = buildSitemapXml([...STATIC_ROUTES, ...dynamicRoutes]);

  mkdirSync(path.dirname(outPath), { recursive: true });
  writeFileSync(outPath, xml, "utf8");
  console.log(
    `[sitemap] Wrote ${STATIC_ROUTES.length + dynamicRoutes.length} route(s) to ${path.relative(process.cwd(), outPath)}`,
  );
}

main();
