(function () {
  var script = document.currentScript;
  var websiteId = script && script.getAttribute("data-website-id");
  if (!websiteId) return;

  var endpoint = script.src.replace(/\/track\.js.*$/, "/api/collect");

  var SESSION_KEY = "_bs_sid";
  var sessionId = null;
  try {
    sessionId = sessionStorage.getItem(SESSION_KEY);
    if (!sessionId) {
      sessionId = Date.now().toString(36) + Math.random().toString(36).slice(2);
      sessionStorage.setItem(SESSION_KEY, sessionId);
    }
  } catch (e) {
    sessionId = Date.now().toString(36) + Math.random().toString(36).slice(2);
  }

  function param(name) {
    try {
      return new URLSearchParams(window.location.search).get(name);
    } catch (e) {
      return null;
    }
  }

  function send() {
    var payload = JSON.stringify({
      website_id: websiteId,
      session_id: sessionId,
      path: window.location.pathname,
      referrer: document.referrer || null,
      utm: {
        source: param("utm_source"),
        medium: param("utm_medium"),
        campaign: param("utm_campaign"),
        content: param("utm_content"),
        term: param("utm_term"),
      },
    });

    if (navigator.sendBeacon) {
      navigator.sendBeacon(endpoint, new Blob([payload], { type: "application/json" }));
    } else {
      fetch(endpoint, { method: "POST", headers: { "Content-Type": "application/json" }, body: payload, keepalive: true });
    }
  }

  send();

  // Track client-side route changes for SPAs.
  var lastPath = window.location.pathname;
  var check = function () {
    if (window.location.pathname !== lastPath) {
      lastPath = window.location.pathname;
      send();
    }
  };
  window.addEventListener("popstate", check);
  setInterval(check, 1000);
})();
