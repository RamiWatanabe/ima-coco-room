// 申し込みフォーム(public/reserve.html)の内容を、サロンのメールに届ける。
// お客様の情報はどこにも保存せず、記録(ログ)にも残さない。
const GENDERS = ["女性", "男性", "答えない"];
const EMAIL = /^[^\s@<>,;"]+@[^\s@<>,;"]+\.[^\s@<>,;"]+$/;
const MAX_BYTES = 20000;

const reply = (status) => Response.json({ ok: status === 200 }, { status });

/** 1行の項目。改行などの制御文字は空白に変え、長すぎる分は切る。 */
const line = (value, max) =>
  typeof value === "string" ? value.replace(/\p{Cc}+/gu, " ").trim().slice(0, max) : "";

export function buildMail(data) {
  const name = line(data.name, 60);
  const email = line(data.email, 200);
  const introducer = line(data.introducer, 60);

  if (!name || !EMAIL.test(email) || !GENDERS.includes(data.gender)) return null;
  const message = typeof data.message === "string" ? data.message.trim().slice(0, 1000) : "";

  return {
    replyTo: email,
    subject: `【申し込み】${name}様`,
    text: [
      "ホームページから申し込みがありました。まだ予約は決まっていません。",
      "このメールに返信すると、お客様に届きます。",
      "",
      `お名前: ${name}`,
      `メール: ${email}`,
      `性別: ${data.gender}`,
      ...(data.gender === "男性" ? [`ご紹介者: ${introducer || "記入なし（初めての方なら、ご紹介者の確認が必要です）"}`] : []),
      "",
      "ご希望の日時・伝えておきたいこと:",
      message || "記入なし",
      "",
      `知ったきっかけ: ${line(data.source, 30) || "未回答"}`,
    ].join("\n"),
  };
}

export async function handleReserve(request, env) {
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

  const mail = buildMail(data);
  if (!mail) return reply(400);

  // メールの設定がまだのときは失敗を返し、画面でメールでの連絡を案内する
  if (!env.EMAIL || !env.RESERVE_FROM || !env.RESERVE_TO) return reply(503);
  try {
    await env.EMAIL.send({ from: env.RESERVE_FROM, to: env.RESERVE_TO, ...mail });
  } catch (error) {
    console.error("reserve: メールを送れませんでした", error?.code ?? "");
    return reply(502);
  }
  return reply(200);
}
