(function () {
  var btn = document.querySelector("[data-pub-load-more]");
  var older = document.querySelector("[data-pub-older]");
  if (!btn || !older) return;

  btn.addEventListener("click", function () {
    older.hidden = false;
    btn.parentElement.remove();
  });
})();
