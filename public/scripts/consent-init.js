(function () {
  window.dataLayer = window.dataLayer || [];
  function gtag() {
    window.dataLayer.push(arguments);
  }
  window.gtag = gtag;

  // Read returning visitor's stored UAE PDPL consent synchronously so consented sessions
  // do not miss initial pageview attribution while new visitors always default to denied.
  var analyticsGranted = false;
  var prefsGranted = false;
  try {
    var raw = window.localStorage.getItem("swk_cookie_consent");
    if (raw) {
      var parsed = JSON.parse(raw);
      if (parsed && parsed.decided) {
        analyticsGranted = Boolean(parsed.analytics);
        prefsGranted = Boolean(parsed.preferences);
      }
    }
  } catch {
    // Private browsing or blocked storage — remain denied by default.
  }

  gtag("consent", "default", {
    ad_storage: "denied",
    ad_user_data: "denied",
    ad_personalization: "denied",
    analytics_storage: analyticsGranted ? "granted" : "denied",
    functionality_storage: prefsGranted ? "granted" : "denied",
    personalization_storage: prefsGranted ? "granted" : "denied",
    security_storage: "granted",
    wait_for_update: 500,
  });
  gtag("set", "ads_data_redaction", true);

  var current = document.currentScript;
  var directGaId = current ? current.getAttribute("data-ga-id") : "";
  var gtmId = current ? current.getAttribute("data-gtm-id") : "";

  if (directGaId && /^G-[A-Z0-9]{4,16}$/.test(directGaId)) {
    gtag("js", new Date());
    gtag("config", directGaId, { anonymize_ip: true });
  } else if (gtmId && /^GTM-[A-Z0-9]{4,16}$/.test(gtmId)) {
    window.dataLayer.push({ "gtm.start": Date.now(), event: "gtm.js" });
  }
})();
