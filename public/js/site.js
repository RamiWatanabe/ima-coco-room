// 全ページ共通の動き: スマートフォンのメニュー、写真スライダー、固定予約ボタン
(function () {
  var toggle = document.querySelector(".nav-toggle");
  var nav = document.getElementById("site-nav");
  function setMenu(open) {
    toggle.setAttribute("aria-expanded", String(open));
    toggle.querySelector(".nav-toggle-label").textContent = open ? "閉じる" : "メニュー";
    nav.classList.toggle("is-open", open);
  }
  // 広告用ページ(LP)にはメニューがない
  if (toggle) {
    toggle.addEventListener("click", function () {
      setMenu(toggle.getAttribute("aria-expanded") !== "true");
    });
    nav.addEventListener("click", function (event) {
      if (event.target.closest("a")) setMenu(false);
    });
    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && nav.classList.contains("is-open")) {
        setMenu(false);
        toggle.focus();
      }
    });
  }

  // 予約フォームが見えている間は、送信ボタンに重ならないように固定ボタンを隠す
  var cta = document.querySelector(".fixed-cta");
  var form = document.getElementById("reservation");
  if (cta && form && "IntersectionObserver" in window) {
    new IntersectionObserver(function (entries) {
      cta.classList.toggle("is-hidden", entries[0].isIntersecting);
    }).observe(form);
  }

  // 読みもの一覧: カテゴリで記事を絞り込む(JavaScriptが動かないときは、すべての記事が出たままになる)
  var filter = document.querySelector(".category-filter");
  if (filter) {
    filter.hidden = false;
    filter.addEventListener("click", function (event) {
      var button = event.target.closest("[data-filter]");
      if (!button) return;
      filter.querySelectorAll("[data-filter]").forEach(function (item) {
        item.setAttribute("aria-pressed", String(item === button));
      });
      document.querySelectorAll(".article-card[data-category]").forEach(function (card) {
        card.hidden = Boolean(button.dataset.filter) && card.dataset.category !== button.dataset.filter;
      });
    });
  }

  // Google広告から来た方のしるしを、この端末に30日だけ残す。予約フォームを送るときに、一緒に届ける(reserve-form.js)
  // 広告のリンクには ?ad=hypno のように付ける。使える名前は src/reserve.js の ADS。個人が分かる番号は残さない
  var query = new URLSearchParams(location.search);
  if (query.has("ad") || query.has("gclid")) {
    try {
      localStorage.setItem("ad", JSON.stringify({
        name: (query.get("ad") || "other").slice(0, 30),
        until: Date.now() + 30 * 24 * 60 * 60 * 1000
      }));
    } catch (e) { /* 保存できない設定のブラウザーでは、しるしを残さない */ }
  }

  var slider = document.querySelector("[data-slider]");
  if (!slider) return;
  var slides = Array.prototype.slice.call(slider.querySelectorAll("img"));
  var count = slider.querySelector("[data-count]");
  var pause = slider.querySelector("[data-pause]");
  var current = 0;
  var timer = null;

  function load(slide) {
    if (!slide.dataset.srcset) return;
    slide.srcset = slide.dataset.srcset;
    delete slide.dataset.srcset;
  }
  function show(index) {
    current = (index + slides.length) % slides.length;
    load(slides[current]);
    load(slides[(current + 1) % slides.length]);
    slides.forEach(function (slide, i) {
      slide.classList.toggle("is-current", i === current);
      slide.setAttribute("aria-hidden", String(i !== current));
    });
    count.textContent = "0" + (current + 1) + " / 0" + slides.length;
  }
  function setPlaying(playing) {
    clearInterval(timer);
    timer = playing ? setInterval(function () { show(current + 1); }, 6000) : null;
    pause.classList.toggle("is-paused", !playing);
    pause.setAttribute("aria-label", playing ? "スライドショーを一時停止" : "スライドショーを再生");
  }
  function step(by) {
    show(current + by);
    if (timer) setPlaying(true);
  }
  slider.querySelector("[data-prev]").addEventListener("click", function () { step(-1); });
  slider.querySelector("[data-next]").addEventListener("click", function () { step(1); });
  pause.addEventListener("click", function () { setPlaying(!timer); });
  show(0);
  setPlaying(!window.matchMedia("(prefers-reduced-motion: reduce)").matches);
})();
