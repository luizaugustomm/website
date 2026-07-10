const highlights = require("./publicationHighlights.json");

// DBLP split this author across two person records (a disambiguation split).
// Fetching both person feeds directly — rather than the fuzzy name-search API —
// guarantees every paper from both profiles is picked up automatically.
const DBLP_PIDS = ["246/3239", "424/5881"];
const DBLP_PERSON_URL = (pid) => `https://dblp.org/pid/${pid}.xml`;

const VENUE_SHORT = {
  "IEEE Trans. Vis. Comput. Graph.": "IEEE TVCG",
  "Comput. Graph. Forum": "CGF",
  "CoRR": "arXiv",
};

// Editorial layer: DBLP knows title/venue/year/DOI/authors, but not which
// pillar a paper belongs to. Keyed by the stable DBLP record `key` so it
// survives title rewording on DBLP's end.
const ENRICHMENT = {
  "journals/tvcg/GomesBMF26": { id: "data-journalism-maps", area: "visualization" },
  "conf/chi/GorucuMP25": { id: "ml-eco-feedback", area: "sustainable-hci" },
  "journals/tvcg/BachKRLMDLASHPMAKBKMAHRC24": { id: "challenges-vis-ed", area: "data-literacy" },
  "conf/chi/MoraisPHLNH24": { id: "from-exploration", area: "sustainable-hci" },
  "conf/ihc/SantanaSMB24": { id: "dashboard-co-creation", area: "data-literacy" },
  "conf/chi/VermaMDC23": { id: "resource-allocation-tools", area: "visualization" },
  "journals/cgf/MoraisAS22": { id: "compassion-in-the-wild", area: "visualization" },
  "journals/tvcg/MoraisJAD22": { id: "anthropographics", area: "visualization" },
  "conf/chi/MoraisJAD21": { id: "anthropographics-prosociality", area: "visualization" },
  "conf/eenergy/MoraisSYB21": { id: "lumiphys", area: "sustainable-hci" },
  "conf/apvis/MoraisASP19": { id: "defamiliarization-situated-vis", area: "visualization" },
  "conf/fat/RenMCKSFP26": { id: "ecochat", area: "sustainable-hci" },
  "journals/corr/abs-2512-02750": { id: "vibe-coding", area: "other" },
};

// Papers not yet indexed on DBLP (e.g. forthcoming venues) — hand-maintained
// until DBLP catches up, then safe to delete once ENRICHMENT picks them up.
const MANUAL_ONLY = [
  {
    id: "hci-terra",
    title: "HCI-TERRA",
    venue: "CHI EA 2026",
    year: 2026,
    area: "sustainable-hci",
    authors: "Morais et al.",
    url: null,
  },
];

// Offline/unreachable-DBLP fallback snapshot so builds never lose data.
// Author bylines here follow the same "list all when <=3, else first et al."
// rule as the live path (see `bylineFor`).
const FALLBACK = [
  { id: "data-journalism-maps", title: "How do Data Journalists Design Maps to Tell Stories?", venue: "IEEE TVCG 2026", year: 2026, area: "visualization", authors: "Gómes et al.", url: "https://doi.org/10.1109/TVCG.2025.3633911" },
  { id: "ecochat", title: "EcoChat Probe: How Energy Feedback Shapes End Users' Interpretations of Everyday Generative AI Use", venue: "FAccT 2026", year: 2026, area: "sustainable-hci", authors: "Ren et al.", url: "https://doi.org/10.1145/3805689.3812368" },
  { id: "ml-eco-feedback", title: "A Critical Analysis of Machine Learning Eco-feedback Tools through the Lens of Sustainable HCI", venue: "CHI 2025", year: 2025, area: "sustainable-hci", authors: "Görücü, Morais, Panagiotidou", url: "https://doi.org/10.1145/3706598.3713198" },
  { id: "vibe-coding", title: "\"Can you feel the vibes?\": An exploration of novice programmer engagement with vibe coding", venue: "arXiv 2025", year: 2025, area: "other", authors: "Gama et al.", url: "https://doi.org/10.48550/arXiv.2512.02750" },
  { id: "from-exploration", title: "From Exploration to End of Life: Unpacking Sustainability in Physicalization Practices", venue: "CHI 2024", year: 2024, area: "sustainable-hci", authors: "Morais et al.", url: "https://doi.org/10.1145/3613904.3642248" },
  { id: "challenges-vis-ed", title: "Challenges and Opportunities in Data Visualization Education: A Call to Action", venue: "IEEE TVCG 2024", year: 2024, area: "data-literacy", authors: "Bach et al.", url: "https://doi.org/10.1109/TVCG.2023.3327378" },
  { id: "dashboard-co-creation", title: "Designing a Dashboard Together: Reporting the Experience of Co-creating a Customizable Dashboard System in a Workshop", venue: "IHC 2024", year: 2024, area: "data-literacy", authors: "Santana et al.", url: "https://doi.org/10.1145/3702038.3702042" },
  { id: "resource-allocation-tools", title: "Designing Resource Allocation Tools to Promote Fair Allocation: Do Visualization and Information Framing Matter?", venue: "CHI 2023", year: 2023, area: "visualization", authors: "Verma et al.", url: "https://doi.org/10.1145/3544548.3580739" },
  { id: "anthropographics", title: "Showing Data About People: A Design Space of Anthropographics", venue: "IEEE TVCG 2022", year: 2022, area: "visualization", authors: "Morais et al.", url: "https://doi.org/10.1109/TVCG.2020.3023013" },
  { id: "compassion-in-the-wild", title: "Exploring How Visualization Design and Situatedness Evoke Compassion in the Wild", venue: "CGF 2022", year: 2022, area: "visualization", authors: "Morais, Andrade, Sousa", url: "https://doi.org/10.1111/cgf.14553" },
  { id: "anthropographics-prosociality", title: "Can Anthropographics Promote Prosociality? A Review and Large-Sample Study", venue: "CHI 2021", year: 2021, area: "visualization", authors: "Morais et al.", url: "https://doi.org/10.1145/3411764.3445637" },
  { id: "lumiphys", title: "Lumiphys: Designing a Long-Term Energy Physicalization to Democratize Smart Campus Data", venue: "e-Energy 2021", year: 2021, area: "sustainable-hci", authors: "Morais et al.", url: "https://doi.org/10.1145/3447555.3466596" },
  { id: "defamiliarization-situated-vis", title: "Defamiliarization, Representation Granularity, and User Experience: A Qualitative Study with Two Situated Visualizations", venue: "PacificVis 2019", year: 2019, area: "visualization", authors: "Morais et al.", url: "https://doi.org/10.1109/PacificVis.2019.00019" },
  ...MANUAL_ONLY,
];

const HTML_ENTITIES = { "&amp;": "&", "&apos;": "'", "&quot;": '"', "&lt;": "<", "&gt;": ">" };
function decodeEntities(str) {
  return str
    .replace(/&#(\d+);/g, (_, code) => String.fromCharCode(Number(code)))
    .replace(/&(amp|apos|quot|lt|gt);/g, (m) => HTML_ENTITIES[m]);
}

function cleanTitle(raw) {
  return decodeEntities(raw.replace(/<[^>]+>/g, "")).replace(/\.$/, "").trim();
}

function normalizeTitle(title) {
  return title.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
}

function shortVenue(venue, year) {
  const name = VENUE_SHORT[venue] || venue;
  return `${name} ${year}`;
}

// DBLP disambiguates same-named authors with a trailing number (e.g. "Arlindo
// Gómes 0001"); strip that before deriving a last name.
function lastName(fullName) {
  const clean = fullName.replace(/\s+\d+$/, "").trim();
  const parts = clean.split(/\s+/);
  return parts[parts.length - 1];
}

// List every author by last name when there are 3 or fewer; otherwise show
// just the first author followed by "et al." — regardless of authorship order.
function bylineFor(authorNames) {
  if (authorNames.length <= 3) return authorNames.map(lastName).join(", ");
  return `${lastName(authorNames[0])} et al.`;
}

function slugify(title) {
  return title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .split("-")
    .slice(0, 5)
    .join("-");
}

// Parses the flat, predictable structure of a DBLP person XML feed. Each
// publication lives in its own <r>...</r> wrapper around one article/
// inproceedings/incollection/proceedings element.
function parsePersonFeed(xml) {
  const records = [];
  const recordRe = /<r>\s*<(article|inproceedings|incollection|proceedings)([^>]*)>([\s\S]*?)<\/\1>\s*<\/r>/g;
  let match;
  while ((match = recordRe.exec(xml))) {
    const [, , attrs, body] = match;
    const keyMatch = attrs.match(/key="([^"]*)"/);
    const titleMatch = body.match(/<title>([\s\S]*?)<\/title>/);
    const yearMatch = body.match(/<year>(\d+)<\/year>/);
    const journalMatch = body.match(/<journal>([^<]*)<\/journal>/);
    const booktitleMatch = body.match(/<booktitle>([^<]*)<\/booktitle>/);
    const ees = [...body.matchAll(/<ee[^>]*>([^<]*)<\/ee>/g)].map((m) => m[1]);
    const authorNames = [...body.matchAll(/<author[^>]*>([^<]*)<\/author>/g)].map((m) => decodeEntities(m[1]));

    if (!keyMatch || !titleMatch || !yearMatch) continue;

    const venueRaw = journalMatch ? journalMatch[1] : booktitleMatch ? booktitleMatch[1] : "";
    const url = ees.find((ee) => ee.includes("doi.org")) || ees[0] || null;

    records.push({
      key: keyMatch[1],
      title: cleanTitle(titleMatch[1]),
      year: Number(yearMatch[1]),
      venueRaw,
      isPreprint: venueRaw === "CoRR",
      url,
      authors: authorNames.length ? bylineFor(authorNames) : "Morais et al.",
    });
  }
  return records;
}

async function fetchPersonRecords(pid) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 5000);
  try {
    const res = await fetch(DBLP_PERSON_URL(pid), { signal: controller.signal });
    if (!res.ok) throw new Error(`DBLP responded ${res.status} for pid ${pid}`);
    const xml = await res.text();
    return parsePersonFeed(xml);
  } finally {
    clearTimeout(timeout);
  }
}

// Prefer the peer-reviewed record over a CoRR preprint when the same paper
// appears twice (formal publication + its arXiv preprint).
function dedupe(records) {
  const byTitle = new Map();
  for (const rec of records) {
    const norm = normalizeTitle(rec.title);
    const existing = byTitle.get(norm);
    if (!existing || (existing.isPreprint && !rec.isPreprint)) {
      byTitle.set(norm, rec);
    }
  }
  return [...byTitle.values()];
}

// A paper can carry more than one badge (e.g. both a formal award and
// agenda-setting), so every matching entry is kept, not just the first.
function withHighlight(pub) {
  const matches = highlights.filter((h) => h.id === pub.id);
  return { ...pub, highlights: matches.map((h) => ({ icon: h.icon, label: h.label })) };
}

module.exports = async function () {
  let records = [];
  try {
    const perPid = await Promise.all(DBLP_PIDS.map(fetchPersonRecords));
    records = dedupe(perPid.flat());
  } catch (err) {
    // Offline build environment — fall back to the static snapshot below.
    return FALLBACK.map(withHighlight);
  }

  const fromDblp = records.map((rec) => {
    const enrich = ENRICHMENT[rec.key];
    const id = enrich ? enrich.id : slugify(rec.title);
    return {
      id,
      title: rec.title,
      venue: shortVenue(rec.venueRaw, rec.year),
      year: rec.year,
      area: enrich ? enrich.area : "other",
      authors: rec.authors,
      url: rec.url,
    };
  });

  return [...fromDblp, ...MANUAL_ONLY].map(withHighlight);
};
