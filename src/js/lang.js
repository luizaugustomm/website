(function () {
  var current = document.documentElement.getAttribute("data-lang") || "pt";
  document.querySelectorAll("[data-lang-toggle]").forEach(function (btn) {
    btn.textContent = current === "pt" ? "EN" : "PT";
  });

  document.querySelectorAll("[data-lang-toggle]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var current = document.documentElement.getAttribute("data-lang") || "pt";
      var next = current === "pt" ? "en" : "pt";
      document.documentElement.setAttribute("data-lang", next);
      try {
        localStorage.setItem("gusto-lang", next);
      } catch (e) {}
      document.querySelectorAll("[data-lang-toggle]").forEach(function (b) {
        b.textContent = next === "pt" ? "EN" : "PT";
      });
    });
  });
})();
