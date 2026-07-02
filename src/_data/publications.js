const highlights = require("./publicationHighlights.json");

const DBLP_URL = "https://dblp.org/search/publ/api?q=luiz+augusto+morais&format=json&h=60";

const VENUE_SHORT = {
  "IEEE Trans. Vis. Comput. Graph.": "IEEE TVCG",
};

// Editorial layer: DBLP knows title/venue/year/DOI, but not which pillar a
// paper belongs to, which icon it gets, or the short author byline we want
// to show. `match` is a substring used to find the DBLP hit; venue/year/url
// here are the fallback used if DBLP is unreachable at build time.
const CURATED = [
  {
    id: "from-exploration",
    match: "From Exploration to End of Life",
    title: "From Exploration to End of Life: Unpacking Sustainability in Physicalization Practices",
    venue: "CHI 2024",
    year: 2024,
    area: "sustainable-hci",
    authors: "Morais et al.",
    url: "https://doi.org/10.1145/3613904.3642248",
  },
  {
    id: "anthropographics",
    match: "Design Space of Anthropographics",
    title: "Showing Data about People: A Design Space of Anthropographics",
    venue: "IEEE TVCG",
    year: 2022,
    area: "visualization",
    authors: "Morais, Jansen, Andrade, Dragicevic",
    url: "https://doi.org/10.1109/TVCG.2020.3023013",
  },
  {
    id: "challenges-vis-ed",
    match: "Challenges and Opportunities in Data Visualization Education",
    title: "Challenges and Opportunities in Data Visualization Education",
    venue: "IEEE TVCG",
    year: 2024,
    area: "data-literacy",
    authors: "Morais et al.",
    url: "https://doi.org/10.1109/TVCG.2023.3327378",
  },
  {
    id: "data-journalism-maps",
    match: "Data Journalists Design Maps",
    title: "How do Data Journalists Design Maps to Tell Stories?",
    venue: "IEEE TVCG",
    year: 2026,
    area: "visualization",
    authors: "Morais et al.",
    url: null,
  },
  {
    id: "ml-eco-feedback",
    match: "Machine Learning Eco-feedback Tools",
    title: "A Critical Analysis of Machine Learning Eco-feedback Tools through the Lens of Sustainable HCI",
    venue: "CHI 2025",
    year: 2025,
    area: "sustainable-hci",
    authors: "Morais et al.",
    url: null,
  },
  {
    id: "ecochat",
    match: "EcoChat Probe",
    title: "EcoChat Probe: How Energy Feedback Shapes End Users' Interpretations of Everyday Generative AI Use",
    venue: "FAccT 2026",
    year: 2026,
    area: "sustainable-hci",
    authors: "Morais et al.",
    url: null,
  },
  {
    id: "hci-terra",
    match: "HCI-TERRA",
    title: "HCI-TERRA",
    venue: "CHI EA 2026",
    year: 2026,
    area: "sustainable-hci",
    authors: "Morais et al.",
    url: null,
  },
];

function shortVenue(venue, year) {
  const name = VENUE_SHORT[venue] || venue;
  return `${name} ${year}`;
}

const HTML_ENTITIES = { "&amp;": "&", "&apos;": "'", "&quot;": '"', "&lt;": "<", "&gt;": ">" };
function decodeEntities(str) {
  return str.replace(/&(amp|apos|quot|lt|gt);/g, (m) => HTML_ENTITIES[m]);
}

async function fetchDblpHits() {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 5000);
  try {
    const res = await fetch(DBLP_URL, { signal: controller.signal });
    if (!res.ok) throw new Error(`DBLP responded ${res.status}`);
    const data = await res.json();
    return data?.result?.hits?.hit || [];
  } finally {
    clearTimeout(timeout);
  }
}

// Prefer a peer-reviewed record over a CoRR preprint when both match.
function bestHitFor(hits, matchStr) {
  const candidates = hits.filter((h) => h.info.title.includes(matchStr));
  if (!candidates.length) return null;
  candidates.sort((a, b) => (a.info.venue === "CoRR" ? 1 : 0) - (b.info.venue === "CoRR" ? 1 : 0));
  return candidates[0].info;
}

module.exports = async function () {
  let hits = [];
  try {
    hits = await fetchDblpHits();
  } catch (err) {
    // Offline build environment — curated fallback values below are used as-is.
  }

  return CURATED.map((pub) => {
    const hit = hits.length ? bestHitFor(hits, pub.match) : null;
    const hl = highlights.find((h) => h.id === pub.id);
    return {
      id: pub.id,
      title: hit ? decodeEntities(hit.title.replace(/\.$/, "")) : pub.title,
      venue: hit ? shortVenue(hit.venue, hit.year) : pub.venue,
      year: hit ? Number(hit.year) : pub.year,
      area: pub.area,
      authors: pub.authors,
      url: hit?.ee || pub.url,
      icon: hl ? hl.icon : null,
      highlightLabel: hl ? hl.label : null,
    };
  });
};
