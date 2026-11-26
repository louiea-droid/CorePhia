// Runs after `vite build` and `vite build --ssr`: renders each public page to
// real HTML (dist/<route>.html, served at /<route> by cleanUrls in firebase.json) so crawlers that skip JavaScript see the
// content. Browsers still mount the app with createRoot and replace it.
import assert from "node:assert/strict"
import { mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs"
import { dirname, join } from "node:path"
import { pathToFileURL } from "node:url"
import { guides } from "../src/data/guides.js"
import { programs } from "../src/data/programs.js"

const SITE = "https://corephia.com"
const routes = [
  "/",
  "/about",
  "/contact",
  "/faq",
  "/membership",
  "/privacy",
  "/terms",
  "/privacy-practices",
  ...programs.map(({ slug }) => `/programs/${slug}`),
  ...guides.map(({ slug }) => `/guides/${slug}`),
]

const { render, faqGroups } = await import(pathToFileURL(join("dist-ssr", "entry-server.js")).href)
const template = readFileSync("dist/index.html", "utf8")
// The rewrite target for every other address (admin, portal, intake, 404s): the
// plain app with no page baked in, so none of them shows the home page to crawlers.
writeFileSync("dist/app.html", template.replace("</head>", '    <meta name="robots" content="noindex" />\n  </head>'))

for (const route of routes) {
  const output = render(route)
  // React 19 hoists the page's head tags to the front of the output. They move
  // into <head>, tagged so main.jsx can drop them before React adds its own.
  const [, hoisted, html] = /^((?:<(?:title|meta|link)\b[^>]*>(?:[^<]*<\/title>)?)*)([\s\S]*)$/.exec(output)
  const head = hoisted.replace(/<(title|meta|link)\b/g, "<$1 data-prerender")
  const title = /<title[^>]*>([^<]*)<\/title>/.exec(hoisted)?.[1]
  const description = /name="description" content="([^"]*)"/.exec(hoisted)?.[1]

  // Function replacers only: in a replacement string "$1", "$&" and "$'" are
  // patterns, so page text like "$199" broke the Membership preview (2026-10-21 audit).
  let page = template
    .replace(/<title>[\s\S]*?<\/title>/, "")
    .replace("</head>", () => `    ${head}\n  </head>`)
    .replace('<div id="root"></div>', () => `<div id="root">${html}</div>`)
  // Link-preview scrapers read these instead of the page's own tags.
  const setContent = (pattern, value) => {
    page = page.replace(pattern, (_, start) => `${start}${value}`)
  }
  setContent(/(property="og:url" content=")[^"]*/, `${SITE}${route}`)
  setContent(/(property="og:title" content=")[^"]*/, title)
  setContent(/(name="twitter:title" content=")[^"]*/, title)
  if (description) {
    setContent(/(property="og:description"\s+content=")[^"]*/, description)
    setContent(/(name="twitter:description"\s+content=")[^"]*/, description)
  }

  // The check: every page needs its own title, canonical, and one <h1> in the body.
  assert.match(page, /<title[^>]*>[^<]+<\/title>/, `${route}: no title`)
  assert.ok(page.includes(`<link data-prerender rel="canonical" href="${SITE}${route}"`), `${route}: wrong canonical`)
  assert.equal((html.match(/<h1[\s>]/g) ?? []).length, 1, `${route}: needs exactly one <h1>`)
  // Link previews say what the page says.
  const tag = (pattern) => pattern.exec(page)?.[1]
  assert.equal(tag(/property="og:title" content="([^"]*)"/), title, `${route}: og:title differs from the title`)
  assert.equal(tag(/name="twitter:title" content="([^"]*)"/), title, `${route}: twitter:title differs from the title`)
  if (description) {
    assert.equal(tag(/property="og:description"\s+content="([^"]*)"/), description, `${route}: og:description differs from the description`)
    assert.equal(tag(/name="twitter:description"\s+content="([^"]*)"/), description, `${route}: twitter:description differs from the description`)
  }
  // A heading inside a hidden Reveal paints only after the script runs (use <Reveal eager>).
  // shortcut: checks the nearest data-reveal before the <h1>, not real nesting; fine while heroes come first.
  const revealBeforeH1 = html.slice(0, html.search(/<h1[\s>]/)).match(/data-reveal="(\w+)"(?![\s\S]*data-reveal=)/)?.[1]
  assert.notEqual(revealBeforeH1, "hidden", `${route}: the <h1> is inside a hidden Reveal`)

  const file = route === "/" ? "dist/index.html" : `dist${route}.html`
  mkdirSync(dirname(file), { recursive: true })
  writeFileSync(file, page)
  console.log(`prerendered ${route}`)
}

// llms-full.txt: every answer the site gives, as plain text for AI crawlers,
// built from the same data as the pages so it can't drift from them. It opens
// with llms.txt (copied into dist by vite).
const asText = (body) => body.map((part) => (Array.isArray(part) ? part.map((item) => `- ${item}`).join("\n") : part)).join("\n\n")
const full = [
  readFileSync("dist/llms.txt", "utf8").trim(),
  "# Frequently asked questions\n\nSource: https://corephia.com/faq",
  ...faqGroups.flatMap((group) => group.items.map(({ q, a }) => `### ${q}\n\n${a}`)),
  "# Programs",
  ...programs.map((program) =>
    [
      `## ${program.name}\n\nSource: ${SITE}/programs/${program.slug}`,
      program.intro,
      asText(program.whatWeDo),
      `What you get:\n${program.whatYouGet.map((item) => `- ${item}`).join("\n")}`,
      ...program.faqs.map(({ q, a }) => `### ${q}\n\n${a}`),
    ].join("\n\n"),
  ),
  "# Guides",
  ...guides.map((guide) =>
    [
      `## ${guide.name}\n\nSource: ${SITE}/guides/${guide.slug}`,
      guide.intro,
      ...guide.sections.map(({ h, body }) => `### ${h}\n\n${asText(body)}`),
    ].join("\n\n"),
  ),
].join("\n\n")
assert.ok(faqGroups.length && !full.includes("undefined"), "llms-full.txt: missing content")
writeFileSync("dist/llms-full.txt", `${full}\n`)
console.log("wrote /llms-full.txt")

rmSync("dist-ssr", { recursive: true, force: true })
