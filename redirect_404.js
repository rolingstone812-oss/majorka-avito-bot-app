(function () {
  var path = window.location.pathname || "/";
  var normalized = path.replace(/(?:%20|[.,;:!?\)\]\s])+$/gi, "");
  // Collapse multiple leading slashes to prevent protocol-relative open redirects (e.g. //evil.com/x.)
  normalized = "/" + normalized.replace(/^\/+/, "");
  if (normalized.length > 1) {
    normalized = normalized.replace(/\/+$/, "");
  }

  var aliases = {
    "/info": "/info.html",
    "/dashboard": "/dashboard.html",
    "/guide": "/employee-guide.html",
    "/employee-guide": "/employee-guide.html",
    "/oferta": "/oferta.html",
    "/privacy": "/privacy.html"
  };

  var lower = normalized.toLowerCase();
  if (aliases[lower]) {
    normalized = aliases[lower];
  }

  if (normalized && normalized !== path) {
    try {
      var target = new URL(normalized + (window.location.search || "") + (window.location.hash || ""), window.location.origin);
      if (target.origin === window.location.origin) {
        window.location.replace(target.pathname + target.search + target.hash);
      }
    } catch (e) {}
  }
})();
