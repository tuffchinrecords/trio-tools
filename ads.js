/* AdSense wiring for the Trio tools, with a consent gate.
 *
 * To turn ads on (after your site is approved by Google AdSense):
 *   1. Set ADSENSE_PUB_ID below to your publisher ID, e.g. 'ca-pub-1234567890123456'.
 *   2. Optionally set ADSENSE_AD_UNIT to an ad unit ID from your AdSense account,
 *      which renders an ad inside each ".ad-slot" placeholder on the pages.
 *      Leave it '' to rely on Auto Ads (Google places ads for you).
 *   3. Replace the placeholder record in ads.txt with your real one.
 *
 * Until ADSENSE_PUB_ID is set, nothing loads from Google, no consent
 * banner appears, and the slots stay hidden.
 */
var ADSENSE_PUB_ID = '';   // e.g. 'ca-pub-1234567890123456'
var ADSENSE_AD_UNIT = '';  // optional, e.g. '1234567890'

(function () {
  if (!ADSENSE_PUB_ID) return;

  var CONSENT_KEY = 'trio-ads-consent';

  function consented() {
    try { return localStorage.getItem(CONSENT_KEY) === 'yes'; } catch (e) { return false; }
  }

  function loadAds() {
    // Loads the AdSense script (this alone enables Auto Ads).
    var s = document.createElement('script');
    s.async = true;
    s.crossOrigin = 'anonymous';
    s.src = 'https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=' + ADSENSE_PUB_ID;
    document.head.appendChild(s);

    if (!ADSENSE_AD_UNIT) return; // Auto Ads only — no manual slots needed

    // Fill each reserved slot with a responsive ad unit.
    document.querySelectorAll('.ad-slot').forEach(function (el) {
      el.style.display = 'block';
      el.innerHTML =
        '<span style="display:block;font-size:11px;color:#8b949e;text-transform:uppercase;letter-spacing:.04em;margin-bottom:6px">Advertisement</span>' +
        '<ins class="adsbygoogle" style="display:block" data-ad-client="' + ADSENSE_PUB_ID + '"' +
        ' data-ad-slot="' + ADSENSE_AD_UNIT + '" data-ad-format="auto" data-full-width-responsive="true"></ins>';
      try { (window.adsbygoogle = window.adsbygoogle || []).push({}); } catch (e) { /* ad block or offline */ }
    });
  }

  if (consented()) { loadAds(); return; }

  // Consent banner: no ad script loads until the visitor accepts.
  var bar = document.createElement('div');
  bar.style.cssText = 'position:fixed;left:12px;right:12px;bottom:12px;z-index:999;' +
    'background:#161b22;color:#e6edf3;border:1px solid #2a313b;border-radius:12px;' +
    'padding:14px 16px;font:14px/1.5 -apple-system,BlinkMacSystemFont,sans-serif;' +
    'display:flex;gap:12px;align-items:center;flex-wrap:wrap;box-shadow:0 6px 24px rgba(0,0,0,.4)';
  bar.innerHTML =
    '<span style="flex:1;min-width:180px">This site shows ads served by Google. ' +
    'Your files and tool data are never uploaded — see our Privacy Policy.</span>' +
    '<button data-a="ok" style="background:#2f81f7;color:#fff;border:none;border-radius:8px;padding:9px 16px;font-weight:600;cursor:pointer">Accept</button>' +
    '<button data-a="no" style="background:none;color:#8b949e;border:1px solid #2a313b;border-radius:8px;padding:9px 16px;cursor:pointer">Decline</button>';
  document.body.appendChild(bar);

  bar.addEventListener('click', function (e) {
    var a = e.target && e.target.getAttribute && e.target.getAttribute('data-a');
    if (!a) return;
    bar.remove();
    if (a === 'ok') {
      try { localStorage.setItem(CONSENT_KEY, 'yes'); } catch (err) {}
      loadAds();
    }
  });
})();

