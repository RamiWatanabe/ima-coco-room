// 感想フォーム(voice.html)の動き
(function () {
    var MAIL = 'imacoco.lovingpresence@gmail.com';
    var QUESTIONS = ['before', 'stay', 'guide', 'advice'];
    var LABEL_HELP = {
        'イニシャル': '例：M様',
        '年代': '例：50代の方',
        'イニシャルと年代': '例：M様（50代）'
    };
    var $ = function (id) { return document.getElementById(id); };
    var form = $('voice-form');
    var error = $('voice-error');
    var send = $('voice-send');

    // 掲載してよい方にだけ、お名前の出し方を聞き、連絡先を必須にする
    function update() {
        var yes = form.publish.value === 'はい';
        var display = form.display.value;
        $('display-fields').hidden = !yes;
        $('display-0').required = yes;
        $('label-field').hidden = !LABEL_HELP[display];
        $('label-help').textContent = LABEL_HELP[display] || '';
        $('voice-name').required = yes;
        $('voice-email').required = yes;
        form.querySelectorAll('[data-contact]').forEach(function (mark) { mark.hidden = !yes; });
        form.querySelectorAll('[data-optional]').forEach(function (mark) { mark.hidden = yes; });
    }
    form.addEventListener('change', update);
    update();

    function showError(text, withMail) {
        error.textContent = text;
        if (withMail) {
            var link = document.createElement('a');
            link.href = 'mailto:' + MAIL;
            link.textContent = MAIL;
            error.appendChild(link);
        }
        error.hidden = false;
    }

    form.addEventListener('submit', function (event) {
        event.preventDefault();
        error.hidden = true;
        var data = {};
        new FormData(form).forEach(function (value, key) { data[key] = value; });
        if (!QUESTIONS.some(function (key) { return data[key].trim(); })) {
            showError('質問のうち、1つだけでもお書きください。');
            $('q-before').focus();
            return;
        }
        if (data.publish !== 'はい') {
            delete data.display;
            delete data.label;
        }
        send.disabled = true;
        send.textContent = '送っています…';
        fetch('/api/voice', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
        }).then(function (response) {
            if (!response.ok) throw new Error(response.status);
            var yes = data.publish === 'はい';
            $('after-yes').hidden = !yes;
            $('after-no').hidden = yes;
            $('before-send').hidden = true;
            var after = $('after-send');
            after.hidden = false;
            form.reset();
            update();
            after.focus({ preventScroll: true });
            window.scrollTo(0, 0);
        }).catch(function () {
            showError('送れませんでした。書いた内容はこの画面に残っています。少し待ってもう一度押すか、こちらにメールでお送りください。 ', true);
        }).then(function () {
            send.disabled = false;
            send.textContent = 'この内容で送る';
        });
    });
})();
