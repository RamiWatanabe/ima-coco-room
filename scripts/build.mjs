// site/ のテンプレートから public/ のHTMLを組み立てる。使い方: node scripts/build.mjs
// 外部の部品は使わない。書き方は DESIGN_SYSTEM.md を参照。
import { readFileSync, writeFileSync, readdirSync, mkdirSync } from "node:fs";
import { dirname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const SITE = "https://ima-coco-room.com";
// 公式LINEの友だち追加URL。空にすると、LINEのボタンと案内はどのページにも出ない
const LINE_URL = "https://lin.ee/7o1Uyik";
const read = (path) => readFileSync(join(root, path), "utf8");
const images = JSON.parse(read("site/images.json"));

const attributes = (text) =>
  Object.fromEntries([...text.matchAll(/([\w-]+)="([^"]*)"/g)].map((m) => [m[1], m[2]]));

function image({ name, alt, sizes = "100vw", class: className, eager, deferred }) {
  const info = images[name];
  if (!info) throw new Error(`site/images.json にない画像です: ${name}`);
  if (alt === undefined) throw new Error(`alt がありません: ${name}`);
  const src = (width) => `/img/r/${name}-${width}.webp`;
  const largest = info.widths.at(-1);
  return [
    // deferred は、写真スライダーの2枚目以降。表示の直前に site.js が読み込む
    deferred ? "<img" : `<img src="${src(largest)}"`,
    `${deferred ? "data-srcset" : "srcset"}="${info.widths.map((w) => `${src(w)} ${w}w`).join(", ")}"`,
    `sizes="${sizes}" width="${info.width}" height="${info.height}" alt="${alt}"`,
    className ? `class="${className}"` : "",
    eager ? 'fetchpriority="high"' : deferred ? 'aria-hidden="true"' : 'loading="lazy" decoding="async"',
  ].filter(Boolean).join(" ") + ">";
}

function render(template, vars) {
  return template
    // {{#if 名前}}…{{else}}…{{/if}}(入れ子は使わない)
    .replace(/\{\{#if ([\w-]+)\}\}([\s\S]*?)(?:\{\{else\}\}([\s\S]*?))?\{\{\/if\}\}/g,
      (_, key, yes, no = "") => (vars[key] ? yes : no))
    // {{項目}}
    .replace(/\{\{([\w-]+)\}\}/g, (_, key) => {
      if (vars[key] === undefined) throw new Error(`値がありません: ${key} (${vars.url})`);
      return vars[key];
    })
    // {{img name="…" alt="…"}}
    .replace(/\{\{img ([^}]*)\}\}/g, (_, text) => image(attributes(text)))
    // {{> 部品名 項目="値"}}
    .replace(/\{\{> ([\w-]+)([^}]*)\}\}/g, (_, name, text) =>
      render(read(`site/partials/${name}.html`).trimEnd(), { ...vars, ...attributes(text) }));
}

function structuredData(page) {
  const graph = [];
  if (page.url === "/") {
    graph.push({
      "@type": "HealthAndBeautyBusiness",
      "@id": `${SITE}/#salon`,
      name: "ヒーリングサロン imaここるーむ",
      url: `${SITE}/`,
      image: `${SITE}/img/ogp.jpg`,
      address: {
        "@type": "PostalAddress",
        addressCountry: "JP",
        addressRegion: "東京都",
        addressLocality: "港区",
        streetAddress: "南青山",
      },
    });
  } else {
    const trail = [["トップ", "/"]];
    if (page.parent) trail.push([page.parent, page.parentUrl]);
    trail.push([page.crumb, page.url]);
    graph.push({
      "@type": "BreadcrumbList",
      itemListElement: trail.map(([name, url], i) => ({
        "@type": "ListItem", position: i + 1, name, item: SITE + url,
      })),
    });
  }
  if (page.layout === "article") {
    graph.push({
      "@type": "Article",
      headline: page.heading.replace(/<[^>]*>/g, ""),
      description: page.description,
      image: page.ogImageUrl,
      mainEntityOfPage: SITE + page.url,
      author: { "@type": "Organization", name: "imaここるーむ", url: `${SITE}/` },
    });
  }
  return JSON.stringify({ "@context": "https://schema.org", "@graph": graph }).replace(/</g, "\\u003c");
}

const files = readdirSync(join(root, "site/pages"), { recursive: true })
  .filter((file) => file.endsWith(".html"));

for (const file of files) {
  const [, head, body] = read(join("site/pages", file)).match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);
  const page = { layout: "page", ogType: "website" };
  for (const line of head.split("\n")) {
    const at = line.indexOf(":");
    if (at > 0) page[line.slice(0, at).trim()] = line.slice(at + 1).trim();
  }
  for (const key of ["url", "title", "description"]) {
    if (!page[key]) throw new Error(`${file} に ${key} がありません`);
  }
  page.canonical = SITE + page.url;
  page.reserveUrl = page.url === "/" ? "#reservation" : "/reserve";
  page.lineUrl = LINE_URL;
  // 共有されたときの画像。記事ごとに変えるときは、先頭の設定に ogImage: /img/… を書く
  page.ogImageUrl = SITE + (page.ogImage || "/img/ogp.jpg");
  page.jsonld = structuredData(page);
  if (page.layout === "article") page.ogType = "article";

  let content = render(body, page).trim();
  if (page.layout !== "page") {
    content = render(read(`site/layouts/${page.layout}.html`), { ...page, content }).trim();
  }
  const html = render(read("site/layouts/base.html"), { ...page, content });
  const out = join(root, "public", file);
  mkdirSync(dirname(out), { recursive: true });
  writeFileSync(out, html);
  console.log(relative(root, out));
}
