// 申し込みフォーム(reserve.html、index.html、sp.html)の動き
(function () {
    var MAIL = 'imacoco.lovingpresence@gmail.com';
    var form = document.getElementById('form');
    var error = document.getElementById('error');
    var send = document.getElementById('send');
    var introducer = document.getElementById('introducer');

    // 男性にだけ、ご紹介者のお名前の欄を出す
    function updateIntroducer() {
        var shown = form.gender.value === '男性';
        document.getElementById('introducer-field').hidden = !shown;
        if (!shown) introducer.value = '';
    }
    form.addEventListener('change', updateIntroducer);
    updateIntroducer();

    // 各ページの予約ボタン(/reserve?menu=…)から来たときは、そのメニューを選んだ状態にする。知らない名前なら何もしない
    // 広告用ページは、設定の menuDefault のメニューを最初に選んでおく
    var key = new URLSearchParams(location.search).get('menu') || form.dataset.default;
    Array.prototype.forEach.call(form.menu.options, function (option) {
        if (key && option.dataset.menu === key) option.selected = true;
    });
    // Google広告から来た方のしるし(js/site.js が残したもの)。なければ空
    function readAd() {
        try {
            var saved = JSON.parse(localStorage.getItem('ad'));
            if (saved && saved.until > Date.now()) return saved.name;
            localStorage.removeItem('ad');
        } catch (e) { /* 読めないときは、しるしなしで送る */ }
        return '';
    }

    function showError() {
        var body = ['お名前: ' + form.name.value, '性別: ' + form.gender.value];
        if (introducer.value) body.push('ご紹介者: ' + introducer.value);
        if (form.menu.value) body.push('ご希望のメニュー: ' + form.menu.value);
        body.push('', 'ご希望の日時・伝えておきたいこと:', form.message.value);
        var link = document.createElement('a');
        link.href = 'mailto:' + MAIL + '?subject=' + encodeURIComponent('予約の申し込み') + '&body=' + encodeURIComponent(body.join('\n'));
        link.textContent = MAIL;
        error.textContent = '送れませんでした。お手数ですが、こちらにメールでお送りください。 ';
        error.appendChild(link);
        error.hidden = false;
    }

    form.addEventListener('submit', function (event) {
        event.preventDefault();
        error.hidden = true;
        send.disabled = true;
        send.textContent = '送っています…';
        var data = {};
        new FormData(form).forEach(function (value, key) { data[key] = value; });
        var ad = readAd();
        if (ad) data.ad = ad;
        fetch('/api/reserve', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
        }).then(function (response) {
            if (!response.ok) throw new Error(response.status);
            document.getElementById('sent-to').textContent = data.email;
            document.getElementById('before').hidden = true;
            var after = document.getElementById('after');
            after.hidden = false;
            form.reset();
            // 計測用の合図。入力された内容は渡さない(js/analytics.js)
            document.dispatchEvent(new Event('reserve:sent'));
            after.focus({ preventScroll: true });
            after.scrollIntoView();
        }).catch(showError).then(function () {
            send.disabled = false;
            send.textContent = 'この内容で送る';
        });
    });
})();
