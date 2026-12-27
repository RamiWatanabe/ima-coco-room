// 感想フォーム(public/voice.html)の内容を、申し込みと同じSlackのチャンネルに届ける。
// お客様の情報はどこにも保存せず、記録(ログ)にも残さない。
import { EMAIL, escapeSlack, handleForm, line } from "./reserve.js";

const QUESTIONS = [
  ["before", "来る前に、気になっていたこと・迷っていたこと"],
  ["stay", "お部屋の雰囲気や、過ごした時間"],
  ["guide", "説明や進め方で、分かりやすかったこと・分かりにくかったこと"],
  ["advice", "初めての方に、伝えておきたいこと"],
];
const DISPLAYS = ["匿名", "イニシャル", "年代", "イニシャルと年代"];

const paragraph = (value) => (typeof value === "string" ? value.trim().slice(0, 1000) : "");

export function buildVoice(data) {
  const answers = QUESTIONS.map(([key, title]) => [title, paragraph(data[key])]).filter(([, text]) => text);
  if (!answers.length) return null;

  const name = line(data.name, 60);
  const email = line(data.email, 200);
  if (email && !EMAIL.test(email)) return null;

  const lines = [];
  if (data.publish === "はい") {
    // 掲載の前に文章を確認してもらうので、連絡先と名前の出し方が必ず要る
    if (!name || !email || !DISPLAYS.includes(data.display)) return null;
    lines.push(
      "お客様の感想が届きました。HPへの掲載: 載せてもよい",
      "まだ載せないでください。載せる文章をメールで見てもらい、OKの返事が来てから載せます。",
      "",
      `お名前: ${name}`,
      `メール: ${email}`,
      `お名前の出し方: ${data.display}`,
    );
    if (data.display !== "匿名") lines.push(`載せる表記: ${line(data.label, 30) || "記入なし（メールで確認してください）"}`);
  } else if (data.publish === "いいえ") {
    lines.push(
      "お客様の感想が届きました。HPへの掲載: 載せない",
      "サロンの中だけで読んでください。",
      "",
      `お名前: ${name || "記入なし"}`,
      `メール: ${email || "記入なし"}`,
    );
  } else {
    return null;
  }
  for (const [title, text] of answers) lines.push("", `■ ${title}`, text);
  return escapeSlack(lines.join("\n"));
}

export const handleVoice = (request, env) => handleForm(request, env, buildVoice, "voice");
