import { handleReserve } from "./reserve.js";
import { handleVoice } from "./voice.js";

// ページと画像は public/ がそのまま表示される。ここに来るのは、それ以外のURLだけ。
export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === "/api/reserve") return handleReserve(request, env);
    if (url.pathname === "/api/voice") return handleVoice(request, env);

    // 存在しないURLには「見つかりません」(404)を返す
    return env.ASSETS.fetch(request);
  },
};
