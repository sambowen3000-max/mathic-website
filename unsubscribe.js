// TRIAL-EMAIL-1: the Unsubscribe button on /unsubscribe (in its own file for SEC-4's CSP).
// The link in the email is https://mathic.app/unsubscribe?t=<token>. Nothing happens until the
// button is pressed; then the token is posted to the trial-email function, which turns news,
// tips and offers off for that account.
(function () {
  var ENDPOINT = 'https://vpycxybvsnrkmqvtlpok.supabase.co/functions/v1/trial-email/unsubscribe';
  var UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
  var token = new URLSearchParams(location.search).get('t') || '';
  var ask = document.getElementById('ask');
  var done = document.getElementById('done');
  var invalid = document.getElementById('invalid');
  var button = document.getElementById('go');
  var msg = document.getElementById('msg');

  function show(section) {
    ask.hidden = section !== ask;
    done.hidden = section !== done;
    invalid.hidden = section !== invalid;
  }

  if (!UUID.test(token)) { show(invalid); return; }

  button.addEventListener('click', function () {
    button.disabled = true;
    msg.textContent = '';
    // A plain-text body keeps this a simple request (no preflight); the function reads it as JSON.
    fetch(ENDPOINT, { method: 'POST', body: JSON.stringify({ t: token }), credentials: 'omit', referrerPolicy: 'no-referrer' })
      .then(function (res) { return res.json().then(function (data) { return { status: res.status, data: data }; }); })
      .then(function (out) {
        if (out.status === 200 && out.data && out.data.ok === true) show(done);
        else if (out.status === 200 || out.status === 400) show(invalid);
        else throw new Error('status ' + out.status);
      })
      .catch(function () {
        button.disabled = false;
        msg.textContent = 'Something went wrong. Please try again, or switch these emails off in the app: Settings, then Emails.';
      });
  });
})();
