module.exports = function (eleventyConfig) {
  eleventyConfig.addPassthroughCopy("src/images");
  eleventyConfig.addPassthroughCopy("src/css");
  eleventyConfig.addPassthroughCopy("src/js");

  // Renders a bilingual UI string as two spans (pt/en); client JS shows the active one.
  const locales = require("./src/_data/locales.js")();
  eleventyConfig.addShortcode("t", function (key) {
    const get = (obj, dotted) =>
      dotted.split(".").reduce((o, k) => (o && o[k] !== undefined ? o[k] : null), obj);
    const pt = get(locales.pt, key);
    const en = get(locales.en, key);
    if (pt === null && en === null) return `[[missing:${key}]]`;
    return `<span data-lang="pt">${pt ?? ""}</span><span data-lang="en">${en ?? ""}</span>`;
  });

  // Renders a bilingual value pulled straight from JSON data (projects.json,
  // research-areas.json, …) as pt/en spans, same show/hide mechanism as `t`.
  eleventyConfig.addShortcode("bi", function (pt, en) {
    return `<span data-lang="pt">${pt ?? ""}</span><span data-lang="en">${en ?? ""}</span>`;
  });

  return {
    dir: {
      input: "src",
      output: "_site",
      includes: "_includes",
      data: "_data",
    },
    htmlTemplateEngine: "njk",
    markdownTemplateEngine: "njk",
  };
};
