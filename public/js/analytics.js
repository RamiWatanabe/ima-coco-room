// GA4での計測。scripts/build.mjs の GA_ID が空のあいだは、どのページからも読み込まれない
// お名前、メールアドレス、ご相談の内容は送らない。フォームは、送信できた回数だけを数える
(function () {
  var id = document.currentScript.dataset.ga;
  // 確認用のURLや手元での操作は数えない
  if (!id || !/^(www\.)?ima-coco-room\.com$/.test(location.hostname)) return;

  var tag = document.createElement("script");
  tag.async = true;
  tag.src = "https://www.googletagmanager.com/gtag/js?id=" + encodeURIComponent(id);
  document.head.appendChild(tag);
  window.dataLayer = window.dataLayer || [];
  function gtag() { window.dataLayer.push(arguments); }
  gtag("js", new Date());
  // 広告の追跡(リマーケティングなど)には使わない
  gtag("config", id, { allow_google_signals: false, allow_ad_personalization_signals: false });

  document.addEventListener("click", function (event) {
    var link = event.target.closest("a[href]");
    if (!link) return;
    var url = new URL(link.href);
    if (url.hostname === "lin.ee") {
      gtag("event", "click_line");
    } else if (url.pathname === "/reserve" || url.hash === "#reservation") {
      gtag("event", "click_reserve", { menu: url.searchParams.get("menu") || "none" });
    } else if (link.closest(".service-grid--first")) {
      // トップページの「初めての方へ」の3つのメニューから、詳しいページへ
      gtag("event", "select_first_menu", { menu: url.pathname.slice(1) });
    }
  });
  // 予約フォームが届いたときの合図(reserve-form.js)
  document.addEventListener("reserve:sent", function () { gtag("event", "generate_lead"); });
})();
