// 申し込みフォーム(public/reserve.html)の内容を、Slackのチャンネルに届ける。
// 届け先は、Cloudflareのシークレット SLACK_WEBHOOK_URL に入れる(コードには書かない)。
// お客様の情報はどこにも保存せず、記録(ログ)にも残さない。
const GENDERS = ["女性", "男性", "答えない"];
const EMAIL = /^[^\s@<>,;"]+@[^\s@<>,;"]+\.[^\s@<>,;"]+$/;
const MAX_BYTES = 20000;
// Google広告から来た方のしるし(public/js/site.js が入れる)と、Slackに出す名前
const ADS = new Map([
  ["crystal", "クリスタルボウル音浴"],
  ["crystal-session", "クリスタルボウル＋個人セッション"],
  ["self", "自己探求の個人セッション"],
  ["hakomi", "ハコミセラピー"],
  ["counseling", "心理カウンセリング"],
  ["hypno", "ヒプノセラピー"],
  ["bws", "BWSセラピー"],
]);

const reply = (status) => Response.json({ ok: status === 200 }, { status });

/** 1行の項目。改行などの制御文字は空白に変え、長すぎる分は切る。 */
export const line = (value, max) =>
  typeof value === "string" ? value.replace(/\p{Cc}+/gu, " ").trim().slice(0, max) : "";

/** Slackで特別な意味を持つ文字を、ただの文字にする。 */
export const escapeSlack = (text) =>
  text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

export function buildMessage(data) {
  const name = line(data.name, 60);
  const email = line(data.email, 200);
  const introducer = line(data.introducer, 60);

  if (!name || !EMAIL.test(email) || !GENDERS.includes(data.gender)) return null;
  const message = typeof data.message === "string" ? data.message.trim().slice(0, 1000) : "";

  const lines = [
    "ホームページから申し込みがありました。まだ予約は決まっていません。",
    "お返事は、下のメールアドレスに送ってください。",
    "",
    `お名前: ${name}`,
    `メール: ${email}`,
    `性別: ${data.gender}`,
    "",
    `ご希望のメニュー: ${line(data.menu, 40) || "未選択"}`,
    "",
    "ご希望の日時・伝えておきたいこと:",
    message || "記入なし",
    "",
    `知ったきっかけ: ${line(data.source, 30) || "未回答"}`,
  ];
  if (data.ad) lines.push(`広告: Google広告から（${ADS.get(data.ad) ?? "種類は不明"}）`);
  if (data.gender === "男性") {
    const note = "記入なし（初めての方なら、ご紹介者の確認が必要です）";
    lines.splice(6, 0, `ご紹介者: ${introducer || note}`);
  }
  return escapeSlack(lines.join("\n"));
}

export const handleReserve = (request, env) => handleForm(request, env, buildMessage, "reserve");

/** フォームの内容を受け取り、build で作った文をSlackに届ける。感想フォーム(voice.js)と共通。 */
export async function handleForm(request, env, build, label) {
  if (request.method !== "POST") return reply(405);
  if (request.headers.get("Origin") !== new URL(request.url).origin) return reply(403);

  const body = await request.text();
  if (body.length > MAX_BYTES) return reply(413);

  let data;
  try {
    data = JSON.parse(body);
  } catch {
    return reply(400);
  }
  if (!data || typeof data !== "object") return reply(400);
  // 人には見えない欄が埋まっていたら自動の迷惑送信なので、送らずに終える
  if (data.website) return reply(200);

  const text = build(data);
  if (!text) return reply(400);

  // 届け先の設定がまだのときは失敗を返し、画面でメールでの連絡を案内する
  if (!env.SLACK_WEBHOOK_URL) return reply(503);
  try {
    const sent = await fetch(env.SLACK_WEBHOOK_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text, mrkdwn: false }),
    });
    if (!sent.ok) throw new Error(`status ${sent.status}`);
  } catch (error) {
    // エラーの文に届け先のURLが入ることがあるので、種類だけを残す
    console.error(`${label}: Slackに届けられませんでした`, error?.name ?? "");
    return reply(502);
  }
  return reply(200);
}
