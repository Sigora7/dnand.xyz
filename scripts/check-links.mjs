import fs from "node:fs"
import path from "node:path"

const root = "public"
const pages = []

function walk(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, entry.name)
    if (entry.isDirectory()) walk(p)
    else if (entry.name.endsWith(".html")) pages.push(p)
  }
}

walk(root)
const broken = []
const exists = (p) => fs.existsSync(p)

for (const file of pages) {
  const html = fs.readFileSync(file, "utf8")
  for (const match of html.matchAll(/href="([^"]+)"/g)) {
    let href = match[1]
    if (!href || href.startsWith("#") || href.startsWith("mailto:") || href.startsWith("http") || href.startsWith("data:")) continue
    href = href.split("#")[0]
    if (!href) continue
    const target = href.startsWith("/")
      ? path.join(root, href)
      : path.join(path.dirname(file), href)
    const candidates = [
      target,
      target + ".html",
      path.join(target, "index.html"),
    ]
    if (!candidates.some(exists)) {
      broken.push(`${path.relative(root, file)} -> ${href}`)
    }
  }
}

console.log(`checked ${pages.length} pages`)
console.log(broken.length ? broken.slice(0, 80).join("\n") : "no broken internal links")
console.log(
  `sitemap=${exists("public/sitemap.xml")} rss=${exists("public/index.xml")} 404=${exists("public/404.html")}`,
)
