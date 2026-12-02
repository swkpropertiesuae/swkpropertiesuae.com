(function () {
  window.dataLayer = window.dataLayer || [];
  function gtag() {
    window.dataLayer.push(arguments);
  }
  window.gtag = gtag;

  gtag("consent", "default", {
    ad_storage: "denied",
    ad_user_data: "denied",
    ad_personalization: "denied",
    analytics_storage: "denied",
    functionality_storage: "denied",
    personalization_storage: "denied",
    security_storage: "granted",
    wait_for_update: 500,
  });
  gtag("set", "ads_data_redaction", true);

  var current = document.currentScript;
  var directGaId = current ? current.getAttribute("data-ga-id") : "";

  if (directGaId && /^G-[A-Z0-9]{4,16}$/.test(directGaId)) {
    gtag("js", new Date());
    gtag("config", directGaId, { anonymize_ip: true });
  } else {
    window.dataLayer.push({ "gtm.start": Date.now(), event: "gtm.js" });
  }
})();
