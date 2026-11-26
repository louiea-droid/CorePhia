// Tells Bing (and the other IndexNow engines) that the site's pages changed, so
// they recrawl sooner. ChatGPT search and Copilot answer from Bing's index.
// Run after a deploy: npm run indexnow. It sends every URL in the sitemap;
// the key file public/<KEY>.txt must be live first, or the request is refused.
import { readFileSync } from "node:fs"

const KEY = "cbd944e4259a445391cbfdfbf5a95a6a"
const urlList = [...readFileSync("public/sitemap.xml", "utf8").matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => match[1])

const response = await fetch("https://api.indexnow.org/indexnow", {
  method: "POST",
  headers: { "content-type": "application/json; charset=utf-8" },
  body: JSON.stringify({ host: "corephia.com", key: KEY, keyLocation: `https://corephia.com/${KEY}.txt`, urlList }),
})
// 200 and 202 both mean accepted.
console.log(`IndexNow: ${response.status} for ${urlList.length} URLs`)
if (!response.ok) process.exit(1)
