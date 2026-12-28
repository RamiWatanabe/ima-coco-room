// 感想フォーム(public/voice.html)の内容を、申し込みと同じSlackのチャンネルに届ける。
// お客様の情報はどこにも保存せず、記録(ログ)にも残さない。
import { escapeSlack, handleForm, line } from "./reserve.js";

export function buildVoice(data) {
  const review = typeof data.review === "string" ? data.review.trim().slice(0, 1000) : "";
  // 掲載の同意がないものは受け取らない
  if (!review || data.consent !== "同意する") return null;

  return escapeSlack(
    [
      "お客様の感想が届きました。HPへの掲載に同意をいただいています。",
      "病気、症状、効果のことが書かれていたら、その部分は省いて載せてください。",
      "",
      "ご感想:",
      review,
      "",
      `性別: ${line(data.gender, 10) || "未回答"}`,
      `年代: ${line(data.age, 20) || "未回答"}`,
      `受けたメニュー: ${line(data.menu, 40) || "未回答"}`,
    ].join("\n"),
  );
}

export const handleVoice = (request, env) => handleForm(request, env, buildVoice, "voice");
