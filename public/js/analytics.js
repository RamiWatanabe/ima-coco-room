// GA4とGoogle広告の計測。scripts/build.mjs の GA_ID と ADS_ID が両方空のあいだは、どのページからも読み込まれない
// お名前、メールアドレス、ご相談の内容は送らない。フォームは、送信できた回数だけを数える
(function () {
  var data = document.currentScript.dataset;
  var ga = data.ga;
  var ads = data.ads;
  // 確認用のURLや手元での操作は数えない
  if (!(ga || ads) || !/^(www\.)?ima-coco-room\.com$/.test(location.hostname)) return;
  // 運営側の端末は数えない(site.js の ?count=off)
  if (window.imacocoNoCount) return;

  var tag = document.createElement("script");
  tag.async = true;
  tag.src = "https://www.googletagmanager.com/gtag/js?id=" + encodeURIComponent(ga || ads);
  document.head.appendChild(tag);
  window.dataLayer = window.dataLayer || [];
  function gtag() { window.dataLayer.push(arguments); }
  gtag("js", new Date());
  // 広告の追跡(リマーケティングなど)には使わない
  gtag("set", { allow_google_signals: false, allow_ad_personalization_signals: false });
  if (ga) gtag("config", ga);
  // 入力されたメールアドレスなどを広告に送る「拡張コンバージョン」は使わない
  if (ads) gtag("config", ads, { allow_enhanced_conversions: false });

  // ボタンが押された回数は、GA4にだけ送る
  function track(name, params) {
    if (!ga) return;
    gtag("event", name, Object.assign({ send_to: ga }, params));
  }

  document.addEventListener("click", function (event) {
    var link = event.target.closest("a[href]");
    if (!link) return;
    var url = new URL(link.href);
    if (url.hostname === "lin.ee") {
      track("click_line");
    } else if (url.pathname === "/reserve" || url.hash === "#reservation") {
      track("click_reserve", { menu: url.searchParams.get("menu") || "none" });
    } else if (link.closest(".service-grid--first")) {
      // トップページの「初めての方へ」の3つのメニューから、詳しいページへ
      track("select_first_menu", { menu: url.pathname.slice(1) });
    }
  });
  // 予約フォームが届いたときの合図(reserve-form.js)
  document.addEventListener("reserve:sent", function () {
    track("generate_lead");
    if (data.adsConversion) gtag("event", "conversion", { send_to: data.adsConversion });
  });
})();
