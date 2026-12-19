// AdrrexAI jako poskytovatel přihlášení (Supabase OAuth 2.1 server): stránka se souhlasem.
(function () {
  'use strict';
  var SB_URL = 'https://bhctohcxewromvhvbyyt.supabase.co';
  var SB_KEY = 'sb_publishable_aYLJh2kXkthCdcoCdxgQRQ_r3viizc2';
  var $ = function (id) { return document.getElementById(id); };
  var show = function (v) { ['view-load', 'view-ask', 'view-login', 'view-err'].forEach(function (k) { $(k).hidden = k !== v; }); };
  var fail = function (t) { $('err-text').textContent = t; show('view-err'); };
  var SCOPE = { openid: 'Ověřit, že jsi to ty', email: 'Vidět tvůj e-mail', profile: 'Vidět tvoje jméno a profilový obrázek', phone: 'Vidět tvoje telefonní číslo', offline_access: 'Zůstat přihlášený i později' };

  var id = new URLSearchParams(location.search).get('authorization_id') || '';
  if (!/^[\w-]{8,200}$/.test(id)) { fail('Chybí platný požadavek na přihlášení. Začni znovu v aplikaci, která tě sem poslala.'); return; }
  if (!window.supabase) { fail('Nepodařilo se načíst přihlášení. Zkontroluj připojení k internetu.'); return; }
  var sb = window.supabase.createClient(SB_URL, SB_KEY);

  var go = function (url) {
    // přesměrovat smíme jen na URL, kterou vrátil Supabase (redirect_uri registrovaná u aplikace)
    try { var u = new URL(url); if (u.protocol === 'https:') { location.replace(u.href); return; } } catch (e) {}
    fail('Aplikace vrátila neplatnou adresu pro návrat.');
  };

  sb.auth.getSession().then(function (res) {
    var session = res.data && res.data.session;
    if (!session) {
      try { sessionStorage.setItem('adx_oauth_return', location.href); } catch (e) {}
      show('view-login'); return;
    }
    return sb.auth.oauth.getAuthorizationDetails(id).then(function (r) {
      if (r.error) { fail(/expired|not.?found/i.test(r.error.message) ? 'Požadavek vypršel. Začni přihlášení znovu v aplikaci.' : 'Požadavek nejde načíst: ' + r.error.message); return; }
      var d = r.data || {};
      if (!d.authorization_id && d.redirect_url) { go(d.redirect_url); return; } // souhlas už byl dán dřív
      $('app-name').textContent = (d.client && d.client.name) || 'Aplikace';
      $('who').textContent = (d.user && d.user.email) || session.user.email || '';
      var list = $('scopes'); list.textContent = '';
      String(d.scope || 'openid').split(/\s+/).forEach(function (s) { if (!s) return; var li = document.createElement('li'); li.textContent = SCOPE[s] || s; list.appendChild(li); });
      show('view-ask');
    });
  }).catch(function () { fail('Jsi offline nebo server neodpovídá. Zkus to znovu.'); });

  var decide = function (ok) {
    $('allow').disabled = $('deny').disabled = true;
    var p = ok ? sb.auth.oauth.approveAuthorization(id, { skipBrowserRedirect: true }) : sb.auth.oauth.denyAuthorization(id, { skipBrowserRedirect: true });
    p.then(function (r) {
      if (r.error) { fail('Nepodařilo se dokončit: ' + r.error.message); return; }
      var d = r.data || {}; go(d.redirect_url || '');
    }).catch(function () { $('allow').disabled = $('deny').disabled = false; fail('Jsi offline. Zkus to znovu.'); });
  };
  $('allow').addEventListener('click', function () { decide(true); });
  $('deny').addEventListener('click', function () { decide(false); });
})();
