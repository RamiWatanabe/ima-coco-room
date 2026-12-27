import { handleReserve } from "./reserve.js";
import { handleVoice } from "./voice.js";

// トップページだけ、スマホ・タブレットにはスマホ専用版(sp.html)を返す。
// さくらのレンタルサーバで行っていた振り分けと同じ動き。ほかのページには影響しない。
const TOP_PATHS = new Set(["/", "/index", "/index.html"]);
const MOBILE = /iPhone|iPod|iPad|Android/i;

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === "/api/reserve") return handleReserve(request, env);
    if (url.pathname === "/api/voice") return handleVoice(request, env);

    // 存在しないURLもここに来るので、そのまま「見つかりません」(404)を返す
    if (!TOP_PATHS.has(url.pathname)) return env.ASSETS.fetch(request);

    const isMobile = MOBILE.test(request.headers.get("User-Agent") ?? "");
    url.pathname = isMobile ? "/sp.html" : "/index.html";

    const page = await env.ASSETS.fetch(new Request(url, request));
    const response = new Response(page.body, page);
    response.headers.append("Vary", "User-Agent");
    return response;
  },
};
