(function () {
  var path = window.location.pathname || "/";
  var normalized = path.replace(/(?:%20|[.,;:!?\)\]\s])+$/gi, "");
  if (normalized.length > 1) {
    normalized = normalized.replace(/\/+$/, "");
  }

  var aliases = {
    "/info": "/info.html",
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
    window.location.replace(
      normalized + (window.location.search || "") + (window.location.hash || "")
    );
  }
})();
