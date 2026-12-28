// site/ のテンプレートから public/ のHTMLを組み立てる。使い方: node scripts/build.mjs
// 外部の部品は使わない。書き方は DESIGN_SYSTEM.md を参照。
import { readFileSync, writeFileSync, readdirSync, mkdirSync } from "node:fs";
import { dirname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const SITE = "https://ima-coco-room.com";
// 公式LINEの友だち追加URL。空にすると、LINEのボタンと案内はどのページにも出ない
const LINE_URL = "https://lin.ee/7o1Uyik";
// GA4の測定ID(プロパティ ima-coco-room.com)。空にすると、計測のしくみ(js/analytics.js)はどのページにも入らない
const GA_ID = process.env.GA_ID ?? "G-M8PDH396LS";
// Google広告のタグと、「予約フォームの送信」を数えるコンバージョンの宛先。空にすると、広告の計測は入らない
const ADS_ID = process.env.ADS_ID ?? "AW-18661477093";
const ADS_CONVERSION = ADS_ID && `${ADS_ID}/1zifCO_GxtYdEOWVvsJF`;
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
      ...(page.published && { datePublished: page.published, dateModified: page.updated || page.published }),
    });
  }
  return JSON.stringify({ "@context": "https://schema.org", "@graph": graph }).replace(/</g, "\\u003c");
}

const files = readdirSync(join(root, "site/pages"), { recursive: true })
  .filter((file) => file.endsWith(".html"));

function parse(file) {
  const [, head, body] = read(join("site/pages", file)).match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);
  const page = { layout: "page", ogType: "website" };
  for (const line of head.split("\n")) {
    const at = line.indexOf(":");
    if (at > 0) page[line.slice(0, at).trim()] = line.slice(at + 1).trim();
  }
  return { page, body };
}

// 読みものの記事。site/articles.json の並び順で一覧に出し、tag をカテゴリとして使う
const { categories, articles: slugs } = JSON.parse(read("site/articles.json"));
const articles = new Map(slugs.map((slug) => [slug, parse(`column/${slug}.html`).page]));
for (const file of files) {
  const slug = file.match(/^column[\\/](.+)\.html$/)?.[1];
  if (slug && slug !== "index" && !articles.has(slug)) throw new Error(`site/articles.json にない記事です: ${slug}`);
}

function articleCard(slug, level, vars = {}) {
  const article = articles.get(slug);
  if (!article) throw new Error(`site/articles.json にない記事です: ${slug}`);
  if (!categories.includes(article.tag)) throw new Error(`site/articles.json にないカテゴリです: ${article.tag}`);
  return render(read("site/partials/article-card.html").trimEnd(), {
    level, href: article.url, img: article.photo, alt: article.photoAlt, tag: article.tag, heading: article.heading, ...vars,
  });
}

const dateLabel = (date) => date.replace(/^(\d+)-0?(\d+)-0?(\d+)$/, "$1年$2月$3日");

for (const file of files) {
  const { page, body } = parse(file);
  for (const key of ["url", "title", "description"]) {
    if (!page[key]) throw new Error(`${file} に ${key} がありません`);
  }
  page.canonical = SITE + page.url;
  // menu: を書いたページからは、予約フォームでそのメニューが選ばれた状態にする(選択肢は partials/reserve-form.html の data-menu)
  page.reserveUrl = page.url === "/" || page.lp ? "#reservation" : `/reserve${page.menu ? `?menu=${page.menu}` : ""}`;
  page.heroReserveLabel = page.reserveLabel || "予約・相談する";
  page.lineUrl = LINE_URL;
  // 個別に送る感想フォーム(noindex)では計測しない
  page.measure = !page.noindex && Boolean(GA_ID || ADS_ID);
  page.gaId = page.noindex ? "" : GA_ID;
  page.adsId = page.noindex ? "" : ADS_ID;
  page.adsConversion = page.noindex ? "" : ADS_CONVERSION;
  // 広告用ページ(LP)は検索結果に出さないが、計測はする
  page.robots = page.noindex || page.lp;
  // 共有されたときの画像。記事ごとに変えるときは、先頭の設定に ogImage: /img/… を書く
  page.ogImageUrl = SITE + (page.ogImage || "/img/ogp.jpg");
  page.jsonld = structuredData(page);
  if (page.layout === "article") page.ogType = "article";
  if (page.published) {
    page.updated ||= page.published;
    page.dateText = `公開日 ${dateLabel(page.published)}` + (page.updated === page.published ? "" : `　更新日 ${dateLabel(page.updated)}`);
  }
  if (page.related) page.relatedCards = page.related.split(/,\s*/).map((slug) => articleCard(slug, "h3")).join("\n");
  if (page.url === "/column/") {
    page.articleCards = slugs.map((slug) => {
      const { tag, cardText } = articles.get(slug);
      return articleCard(slug, "h2", { text: cardText, category: tag });
    }).join("\n");
    page.articleFilter = render(read("site/partials/category-filter.html").trimEnd(), {
      buttons: categories.map((name) => `<button class="button button--outline" type="button" data-filter="${name}" aria-pressed="false">${name}</button>`).join("\n"),
    });
  }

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
