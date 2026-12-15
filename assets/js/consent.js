/*
 * Cookie consent for Google Ads (Google Consent Mode v2, "basic" mode).
 * The Google tag is NOT loaded until the visitor clicks "Đồng ý".
 * A page that uses Google Ads defines window.tphLoadAds() before this script runs;
 * pages without it (e.g. the privacy policy) only record the visitor's choice.
 */
(function () {
  'use strict';

  var STORAGE_KEY = 'tph_cookie_consent'; // 'granted' | 'denied'
  var POLICY_URL = '/chinh-sach-quyen-rieng-tu.html';
  var GRANTED = { ad_storage: 'granted', ad_user_data: 'granted', ad_personalization: 'granted', analytics_storage: 'granted' };
  var DENIED = { ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied', analytics_storage: 'denied' };

  window.dataLayer = window.dataLayer || [];
  if (typeof window.gtag !== 'function') {
    window.gtag = function () { window.dataLayer.push(arguments); };
  }
  window.gtag('consent', 'default', DENIED);

  var adsLoaded = false;
  var banner = null;

  function readChoice() {
    try { return window.localStorage.getItem(STORAGE_KEY); } catch (e) { return null; }
  }

  function saveChoice(value) {
    try { window.localStorage.setItem(STORAGE_KEY, value); } catch (e) { /* storage blocked: ask again next visit */ }
  }

  function loadAds() {
    if (adsLoaded || typeof window.tphLoadAds !== 'function') return;
    adsLoaded = true;
    window.tphLoadAds();
  }

  function deleteGoogleCookies() {
    var host = window.location.hostname;
    var domains = ['', host, '.' + host.replace(/^www\./, '')];
    document.cookie.split(';').forEach(function (part) {
      var name = part.split('=')[0].trim();
      if (!/^(_gcl|_ga|_gid|_gat)/.test(name)) return;
      domains.forEach(function (d) {
        document.cookie = name + '=; Max-Age=0; path=/' + (d ? '; domain=' + d : '');
      });
    });
  }

  function grant(fromClick) {
    saveChoice('granted');
    window.gtag('consent', 'update', GRANTED);
    if (fromClick || document.readyState === 'complete') {
      loadAds();
    } else {
      window.addEventListener('load', loadAds, { once: true });
    }
  }

  function deny() {
    saveChoice('denied');
    window.gtag('consent', 'update', DENIED);
    deleteGoogleCookies();
  }

  function closeBanner() {
    if (banner) {
      banner.remove();
      banner = null;
    }
  }

  function showBanner() {
    if (banner) return;
    banner = document.createElement('div');
    banner.className = 'cookie-banner';
    banner.setAttribute('role', 'region');
    banner.setAttribute('aria-label', 'Thông báo cookie');
    banner.innerHTML =
      '<div class="cookie-banner__inner">' +
        '<p class="cookie-banner__text">Website dùng cookie của Google Ads để đo lường hiệu quả quảng cáo. ' +
        'Cookie chỉ được bật khi bạn đồng ý. Xem <a href="' + POLICY_URL + '">Chính sách quyền riêng tư</a>.</p>' +
        '<div class="cookie-banner__actions">' +
          '<button type="button" class="cookie-banner__btn" data-consent="denied">Từ chối</button>' +
          '<button type="button" class="cookie-banner__btn cookie-banner__btn--primary" data-consent="granted">Đồng ý</button>' +
        '</div>' +
      '</div>';
    banner.addEventListener('click', function (event) {
      var choice = event.target.getAttribute && event.target.getAttribute('data-consent');
      if (!choice) return;
      if (choice === 'granted') { grant(true); } else { deny(); }
      closeBanner();
    });
    document.body.appendChild(banner);
  }

  function init() {
    var choice = readChoice();
    if (choice === 'granted') {
      grant(false);
    } else if (choice !== 'denied') {
      showBanner();
    }

    document.addEventListener('click', function (event) {
      var trigger = event.target.closest && event.target.closest('[data-cookie-settings]');
      if (!trigger) return;
      event.preventDefault();
      showBanner();
      var first = banner && banner.querySelector('button');
      if (first) first.focus();
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init, { once: true });
  } else {
    init();
  }
})();
