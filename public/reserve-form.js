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

    // メールの宛先、件名、本文。送信前は、フォームに書いた内容を本文に入れる
    function mailLink() {
        if (document.getElementById('before').hidden) {
            return 'mailto:' + MAIL + '?subject=' + encodeURIComponent('予約の申し込みについて');
        }
        var body = ['お名前: ' + form.name.value, '性別: ' + form.gender.value];
        if (introducer.value) body.push('ご紹介者: ' + introducer.value);
        if (form.menu.value) body.push('ご希望のメニュー: ' + form.menu.value);
        body.push('', 'ご希望の日時・伝えておきたいこと:', form.message.value);
        return 'mailto:' + MAIL + '?subject=' + encodeURIComponent('予約の申し込み') + '&body=' + encodeURIComponent(body.join('\r\n'));
    }

    // コピーできたら、押したボタンの色と文字を4秒間だけ変えて知らせる
    // コピーできないブラウザーでは、アドレスを選んだ状態にして、手でコピーしてもらう
    function copyMail(box) {
        var status = box.querySelector('[data-mail-status]');
        var button = box.querySelector('[data-mail-copy]');
        function show(copied) {
            button.textContent = copied ? '✓ コピーしました' : 'アドレスをコピー';
            button.classList.toggle('button--outline', !copied);
        }
        function done() {
            show(true);
            status.textContent = 'アドレスをコピーしました。メールの宛先に貼り付けてください。';
            clearTimeout(button.copyTimer);
            button.copyTimer = setTimeout(show, 4000, false);
        }
        function select() {
            getSelection().selectAllChildren(box.querySelector('.mail-address'));
            status.textContent = 'コピーできませんでした。上のアドレスを長押しするか、選んでコピーしてください。';
        }
        status.textContent = '';
        if (navigator.clipboard) navigator.clipboard.writeText(MAIL).then(done, select);
        else select();
    }

    // メールの案内(site/partials/mail-contact.html)。送れなかったときの案内も、同じ部品を使う
    document.querySelector('.reserve').addEventListener('click', function (event) {
        var box = event.target.closest('.mail-contact');
        if (!box) return;
        var link = event.target.closest('a');
        if (link) link.href = mailLink();
        if (event.target.closest('[data-mail-copy]')) copyMail(box);
    });

    function showError() {
        var text = document.createElement('p');
        text.textContent = '送れませんでした。お手数ですが、メールでお送りください。下のアドレスを押すと、ここに書いた内容が入ったメールが開きます。';
        var box = document.querySelector('#after .mail-contact').cloneNode(true);
        box.querySelector('[data-mail-status]').textContent = '';
        error.replaceChildren(text, box);
        error.hidden = false;
        // 同じ案内が2つ並ばないようにする
        var help = document.getElementById('mail-help');
        if (help) help.hidden = true;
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
