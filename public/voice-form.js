// 感想フォーム(voice.html)の動き
(function () {
    var MAIL = 'imacoco.lovingpresence@gmail.com';
    var $ = function (id) { return document.getElementById(id); };
    var form = $('voice-form');
    var error = $('voice-error');
    var send = $('voice-send');

    function showError() {
        var link = document.createElement('a');
        link.href = 'mailto:' + MAIL;
        link.textContent = MAIL;
        error.textContent = '送れませんでした。書いた内容はこの画面に残っています。少し待ってもう一度押すか、こちらにメールでお送りください。 ';
        error.appendChild(link);
        error.hidden = false;
    }

    form.addEventListener('submit', function (event) {
        event.preventDefault();
        error.hidden = true;
        var data = {};
        new FormData(form).forEach(function (value, key) { data[key] = value; });
        send.disabled = true;
        send.textContent = '送っています…';
        fetch('/api/voice', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
        }).then(function (response) {
            if (!response.ok) throw new Error(response.status);
            $('before').hidden = true;
            var after = $('after');
            after.hidden = false;
            form.reset();
            after.focus({ preventScroll: true });
            after.scrollIntoView();
        }).catch(showError).then(function () {
            send.disabled = false;
            send.textContent = 'この内容で送る';
        });
    });
})();
