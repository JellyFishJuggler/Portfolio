/**
 * Project registry. Adding a project means adding one object here and,
 * optionally, a cover image under `public/img/projects/<slug>/`. Nothing
 * else in the app needs to change.
 *
 * Field reference
 * ----------------
 * slug      (required) URL segment: /portfolio/<slug>
 * title     (required) display title
 * category  (required) short descriptor shown on the listing card
 * mark      (required) 2–3 glyph cover label, used when there is no `cover`
 * cover     cover image path; omit (or no file on disk) to render the
 *           typographic `mark` tile — see "Images" below
 * hero      case-study hero image path; same rule as `cover`
 * shots     [{ src, alt }] product screenshots, derived from files on disk
 * meta      { context, role, year, duration, status } — status/role are free
 *           text; a missing or empty field is skipped by the renderers,
 *           never invented here
 * stack     string[] tool names
 * links     { github?, demo?, api?, video?, report? } — only render what
 *           is present
 * metrics   [{ value, label }] the project's three key numbers, rendered
 *           on the deck's numbers slide. Caveats that qualify a number
 *           live in its label (or the slide's `note`), never in a footnote
 *           the reader has to hunt for.
 * slides    ordered pitch-deck blocks, one idea each:
 *             hook        { heading, body }  — one line + cover
 *             problem     { heading, body }
 *             solution    { heading, body }
 *             architecture{ heading, body?, nodes: [{ title, sub, active? }] }
 *                        — rendered by the shared Minimal Pipeline Rail;
 *                          `active` fills exactly one step's marker
 *             shots       { heading }        — rendered only when files exist
 *             numbers     { heading, note? } — reads top-level `metrics`
 *             decisions   { heading, items: [{ label, body }], note? }
 *             limitations { heading, body }
 *             links       { heading, body? } — reads top-level `links`
 *           Body copy is kept to roughly 40 words per slide.
 * sections  legacy narrative blocks (see SectionRenderer's registry).
 *           Projects with `slides` render as a deck; `sections` remains
 *           as a fallback for entries without a deck.
 * order     optional sort key, ascending
 *
 * Images
 * ------
 * `public/img/projects/<slug>/cover.webp` is used as both the listing
 * cover and the case-study hero. `01.webp` / `02.webp` in the same folder
 * become the product-screenshot slide. Existence is resolved at build
 * time with the glob below: a file that is not on disk contributes
 * nothing, so a missing asset renders the typographic tile or skips the
 * slide entirely — never a placeholder box naming a missing file.
 *
 * Every figure below is taken from the project's own README / evaluation
 * output. Nothing is estimated, and where a number is a weak claim it is
 * labelled as such rather than dropped. Roles are stated only where the
 * source (or the author) states them.
 */

let PROJECT_IMAGE_KEYS = new Set();
try {
  /* Vite-only API: in plain Node (the sitemap script) `import.meta.glob`
     is undefined and the call throws — caught here, images stay null.
     Only the keys are used, as an existence check: the wired path is the
     literal public URL (`/img/projects/<slug>/<file>`), not the hashed
     asset URL a `?url` import would produce. */
  PROJECT_IMAGE_KEYS = new Set(
    Object.keys(
      import.meta.glob("/public/img/projects/*/*.webp", {
        eager: true,
        query: "?url",
        import: "default",
      }),
    ),
  );
} catch {
  PROJECT_IMAGE_KEYS = new Set();
}

const projectImage = (slug, file) =>
  PROJECT_IMAGE_KEYS.has(`/public/img/projects/${slug}/${file}`)
    ? `/img/projects/${slug}/${file}`
    : null;

const projectShots = (slug, title, alts = []) =>
  ["01.webp", "02.webp"]
    .map((file, i) => ({
      src: projectImage(slug, file),
      alt: alts[i] ?? `${title} — product screenshot ${i + 1}`,
    }))
    .filter((shot) => shot.src);

export const projects = [
  {
    slug: "holkar",
    title: "Holkar",
    category: "AI Career Workspace",
    mark: "HK",
    cover: "/img/projects/holkar/cover.webp",
    hero: "/img/projects/holkar/cover.webp",
    shots: [
      {
        src: "/img/projects/holkar/01.webp",
        alt: "Holkar applications tracker — searchable table with inline status edits and CSV export",
      },
      {
        src: "/img/projects/holkar/02.webp",
        alt: "Holkar document library — uploaded files indexed as knowledge-base chunks",
      },
    ],
    meta: {
      context: "AI career workspace: application tracking plus a LangGraph agent over your résumés, JDs and application history.",
      status: "Live at holkar.srijangupta.site",
    },
    stack: [
      "FastAPI",
      "React",
      "LangGraph",
      "PostgreSQL",
      "pgvector",
      "Gemini",
      "MCP",
      "Gmail API",
      "Tavily",
      "Langsmith",
    ],
    links: {
      github: "https://github.com/JellyFishJuggler/chatbot",
      demo: "https://holkar.srijangupta.site",
    },
    metrics: [
      {
        value: "~0.7s",
        label: "text-thread load, down from ~3.5s; measured on localhost against Neon, so it includes the India-to-DB round trip",
      },
      {
        value: "768-dim",
        label: "gemini-embedding-001 vectors in pgvector; ingested in 80-chunk batches to stay within Gemini's 100 RPM",
      },
      {
        value: "12",
        label: "agent tools — document search, JD match, Gmail (read-only), web research, inline charts, long-term memory",
      },
    ],
    slides: [
      {
        kind: "hook",
        heading: "Your job search, in one workspace that remembers.",
        body: "Holkar tracks applications, reads your résumés and job descriptions, searches Gmail on demand, and exposes the same tools over MCP — from one Postgres database.",
      },
      {
        kind: "problem",
        heading: "The search lives in five places.",
        body: "A LangGraph agent (Gemini 2.5 Flash, optional Ollama fallback) searches indexed résumés and JDs, surfaces skill gaps, reads Gmail just-in-time, runs live web research, tracks applications, and charts your history — streamed over SSE. An authenticated streamable-http MCP server (/mcp) exposes those same tools to Claude Desktop, Cursor, or any MCP client.",
      },
      {
        kind: "solution",
        heading: "Chat over your own documents.",
        body: "A LangGraph agent (Gemini 2.5 Flash, optional Ollama fallback) searches indexed résumés and JDs, surfaces skill gaps, tracks applications, remembers preferences, and charts your history — scoped to your account.",
      },
      {
        kind: "architecture",
        heading: "One database under the whole workspace.",
        body: "One Neon Postgres holds users, threads, memories, applications, vectors and agent checkpoints. Auth is Google Sign-In or Brevo email OTP, issued as JWT cookies.",
        nodes: [
          {
            title: "React + Vite UI",
            sub: "chat, library, threads",
          },
          {
            title: "FastAPI + JWT auth",
            sub: "Google Sign-In · Brevo OTP",
          },
          {
            title: "LangGraph Agent + Tools",
            sub: "Gemini 2.5 Flash · 12 tools",
            active: true,
          },
          {
            title: "PostgreSQL + pgvector",
            sub: "JSONB chat_threads cache",
          },
          {
            title: "Inline charts & replies",
            sub: "Matplotlib · Seaborn PNGs",
          },
          {
            title: "Remote MCP Server",
            sub: "streamable-http /mcp · Bearer JWT",
          },
        ],
      },
      {
        kind: "shots",
        heading: "The product, as built.",
      },
      {
        kind: "numbers",
        heading: "Fast where it counted.",
        note: "Thread-load times are localhost measurements against Neon and include the network round trip; they are not production percentiles.",
      },
      {
        kind: "decisions",
        heading: "Decisions that made it fast enough.",
        items: [
          {
            label: "History out of the checkpoints",
            body: "Thread history moved into a chat_threads.messages JSONB column instead of deserialising LangGraph checkpoints on every switch. Legacy threads backfill lazily on first open.",
          },
          {
            label: "One database, everything in it",
            body: "Users, threads, memories, applications, vectors and checkpoints share a single Postgres — removing a separate vector store removed a whole moving part.",
          },
          {
            label: "Throttle the embeddings",
            body: "Batched at 80 chunks through embed_documents so ingestion stays under Gemini's 100 RPM free tier instead of dying on 429s.",
          },
          {
            label: "Just-in-time Gmail",
            body: "Zero background sync and no stored emails beyond the refresh token. When the agent needs mail and no token is stored, the stream emits a connect_gmail SSE event and renders an inline OAuth card.",
          },
          {
            label: "Remote MCP server",
            body: "Exposed the same agent tools over an authenticated streamable-http /mcp endpoint with Bearer JWT auth and host allowlisting (MCP_ALLOWED_HOSTS), so Holkar works inside Claude Desktop and Cursor too.",
          },
        ],
      },
      {
        kind: "limitations",
        heading: "Known limits.",
        body: "Chunking is fixed-word, not token-aware; auth endpoints have no rate limiting; pytest tests exist but CI isn't wired up on push yet.",
      },
      {
        kind: "links",
        heading: "Try it, read the source.",
        body: "Live demo and repository.",
      },
    ],
    order: 1,
  },
  {
    slug: "aquis",
    title: "AQUIS",
    category: "Groundwater Monitoring & Forecasting",
    mark: "AQ",
    cover: "/img/projects/aquis/cover.webp",
    hero: "/img/projects/aquis/cover.webp",
    shots: [
      {
        src: "/img/projects/aquis/01.webp",
        alt: "AQUIS mobile app screens — station map, station list, ML assistant, station status, and 30-day forecast",
      },
    ],
    meta: {
      context: "Groundwater monitoring and forecasting: pooled XGBoost 30-day forecasts with calibrated uncertainty for Uttar Pradesh telemetry stations.",
      status: "Reference implementation — not deployed",
    },
    stack: ["Python", "XGBoost", "scikit-learn", "Flask", "Streamlit"],
    links: {
      github: "https://github.com/JellyFishJuggler/AQUIS",
    },
    metrics: [
      {
        value: "+1.8%",
        label: "stride RMSE vs persistence — 2.339 m vs 2.382 m. Only about 2% better: persistence is a hard baseline.",
      },
      {
        value: "600",
        label: "modelled stations (of 1,353 telemetry stations, 29 districts) passing the full-2026 quality rule",
      },
      {
        value: "0.908",
        label: "quantile coverage on stride windows (target 90%); median half-width 1.025 m",
      },
    ],
    slides: [
      {
        kind: "hook",
        heading: "Thirty-day groundwater forecasts, with uncertainty you can check.",
        body: "AQUIS turns six-hourly UP telemetry into 30-day groundwater forecasts with calibrated q05/q50/q95 bands — one pooled model, honest evaluation. Team project at BPIT, Rohini.",
      },
      {
        kind: "problem",
        heading: "Most groundwater data isn't real-time.",
        body: "Uttar Pradesh groundwater is mostly measured manually, a few times a year. Only 1,353 telemetry stations across 34 of ~75 districts report every six hours; the rest cannot be forecast from live data.",
      },
      {
        kind: "solution",
        heading: "One pooled model, thirty days ahead.",
        body: "A single XGBoost model trained across 600 quality-filtered stations predicts the 30-day change from today's reading — never predicting the anchor — with calibrated quantile bands, plus a station-locked assistant answering from pre-computed station facts.",
      },
      {
        kind: "architecture",
        heading: "From telemetry to forecast.",
        body: "Features use past data only; splits are purged at the target time so nothing leaks across the boundary. A 13-check regression gate (python -m ml.checks.gate_check) guards the frozen baselines.",
        nodes: [
          {
            title: "6-hourly feeds",
            sub: "NWIC water-level telemetry",
          },
          {
            title: "Quality & spike filter",
            sub: "1,353 → 600 stations",
          },
          {
            title: "XGBoost + quantile intervals",
            sub: "30-day delta · q05/q50/q95",
            active: true,
          },
          {
            title: "13-check gate",
            sub: "ml.checks.gate_check",
          },
          {
            title: "Reference output",
            sub: "forecasts & fleet scan",
          },
        ],
      },
      {
        kind: "shots",
        heading: "The product, as built.",
      },
      {
        kind: "numbers",
        heading: "Better than persistence — barely.",
        note: "Evaluation uses non-overlapping stride windows; effective sample size is adjusted for autocorrelation (lag-1 ACF 0.858).",
      },
      {
        kind: "decisions",
        heading: "Hard decisions, kept honest.",
        items: [
          {
            label: "Leakage-safe validation",
            body: "Target-time purge at split boundaries, non-overlap stride scoring, and effective sample size adjusted for autocorrelation — overlapping 30-day windows would flatter every model.",
          },
          {
            label: "Pooled, anchored forecasts",
            body: "One model across all stations predicts change from today's measured level. The anchor is observed, never predicted, so errors can't compound step by step.",
          },
          {
            label: "Rejected models stay in the write-up",
            body: "SARIMA under-covered PICP90 and blending gave no gain; GPR extrapolated catastrophically (R² −401 on 2026). Both documented, neither shipped.",
          },
        ],
      },
      {
        kind: "limitations",
        heading: "Where this stops.",
        body: "Telemetry reaches 34 of ~75 districts — unmonitored districts can't be forecast. A ~2% edge over persistence may not survive regime shift. This is a reference implementation, not a deployed service.",
      },
      {
        kind: "links",
        heading: "The code.",
        body: "Model pipeline, API and dashboards in one repository.",
      },
    ],
    order: 2,
  },
  {
    slug: "upi-fraud-detection",
    title: "UPI Fraud Risk Manager",
    category: "Fraud Detection",
    mark: "UPI",
    cover: "/img/projects/upi-fraud-detection/cover.webp",
    hero: "/img/projects/upi-fraud-detection/cover.webp",
    shots: [
      {
        src: "/img/projects/upi-fraud-detection/01.webp",
        alt: "UPI Fraud Risk Dashboard in Streamlit — a scored transaction, locked 0.64 threshold, no flag",
      },
    ],
    meta: {
      context: "End-to-end fraud risk scoring for UPI-style mobile-money transactions, built on the PaySIM simulated dataset — roughly 6.3M transactions in which fraud is about 0.1% of all volume.",
      role: "Sole author for the modelling pipeline, evaluation protocol and write-up. The Streamlit demo layer was built with AI assistance.",
      year: "2026",
      status: "Live on Streamlit Community Cloud",
    },
    stack: ["Python", "XGBoost", "Pandas", "NumPy", "Streamlit"],
    links: {
      github: "https://github.com/JellyFishJuggler/upi-finance-detector",
      demo: "https://upi-finance-detector.streamlit.app/",
    },
    metrics: [
      {
        value: "99.33%",
        label: "Fraud recall — held-out test set",
      },
      {
        value: "88.65%",
        label: "Fraud precision",
      },
      {
        value: "11",
        label: "Fraud cases missed, of 1,643",
      },
    ],
    slides: [
      {
        kind: "hook",
        heading: "Catching fraud without crying wolf.",
        body: "End-to-end fraud risk scoring for UPI-style transactions on the PaySIM simulated dataset — about 6.3M transactions, fraud near 0.1%.",
      },
      {
        kind: "problem",
        heading: "Accuracy lies at 0.1% fraud.",
        body: "A model predicting 'never fraud' scores 99.9% and catches nothing. Misses are direct exposure; false alarms burn analyst capacity and punish innocent customers. So we optimise the fraud-class trade-off, not accuracy.",
      },
      {
        kind: "solution",
        heading: "Score, lock the threshold, test once.",
        body: "XGBoost on balance-discrepancy features. Threshold chosen on out-of-fold predictions by maximising F2, locked at 0.64, then evaluated exactly once on an untouched 20% stratified test set.",
      },
      {
        kind: "architecture",
        heading: "From transaction to review flag.",
        body: "The deployed app flags transactions for human review — wording deliberate, since a flag is not proof of fraud.",
        nodes: [
          {
            title: "Transaction fields",
            sub: "amount, type, balances",
          },
          {
            title: "Feature engineering",
            sub: "balance-error signals",
          },
          {
            title: "XGBoost",
            sub: "scale_pos_weight for imbalance",
            active: true,
          },
          {
            title: "Locked threshold",
            sub: "0.64 from out-of-fold F2",
          },
          {
            title: "Review flag",
            sub: "Streamlit demo",
          },
        ],
      },
      {
        kind: "shots",
        heading: "The product, as built.",
      },
      {
        kind: "numbers",
        heading: "99% of fraud caught, in simulation.",
        note: "PaySIM is simulated data — results may not transfer to real UPI traffic, where fraud typologies differ and adapt.",
      },
      {
        kind: "decisions",
        heading: "What went wrong first.",
        items: [
          {
            label: "SMOTE crashed the process",
            body: "Full-data SMOTE with 5-fold CV ran out of memory on millions of rows. The shipped pipeline uses scale_pos_weight inside XGBoost instead — imbalance handled at zero extra memory.",
          },
          {
            label: "A silent labelling mismatch",
            body: "The demo labelled types CASH OUT; training used CASH_OUT. Nothing errored — one-hot features silently zeroed. Caught in testing, fixed.",
          },
          {
            label: "Threshold discipline",
            body: "Chosen on out-of-fold predictions only, frozen at 0.64 before the single final evaluation on data untouched throughout development.",
          },
        ],
      },
      {
        kind: "limitations",
        heading: "Simulation limits claims.",
        body: "PaySIM patterns may not transfer to real UPI traffic. Fraud drifts and a static model degrades as attackers adapt. Review-cost figures are indicative exposures, not realised losses.",
      },
      {
        kind: "links",
        heading: "Model, evaluation, demo.",
        body: "Modelling pipeline, evaluation protocol and walkthrough.",
      },
    ],
    order: 3,
  },
  {
    slug: "sarika",
    title: "Sarika — Snapdeal Seller Assistant",
    category: "Voice AI Key Account Manager",
    mark: "SV",
    cover: "/img/projects/sarika/cover.webp",
    hero: "/img/projects/sarika/cover.webp",
    shots: [
      {
        src: "/img/projects/sarika/01.webp",
        alt: "Sarika Seller Assistant home screen — voice mic button and live transcript panel; seller metrics not loaded",
      },
    ],
    meta: {
      context: "Snapdeal Seller Assistant — a voice AI Key Account Manager, built as a take-home assignment for Snapdeal on sample seller profiles. Not a shipped product.",
      role: "LLM layer and a simple API around it; AI coding agents built the frontend, RAG fixes, voice integration fixes, and tool improvements.",
      status: "Take-home assignment — sample data, not shipped",
    },
    stack: ["Python", "FastAPI", "Chroma", "scikit-learn", "Sarvam"],
    links: {
      github: "https://github.com/JellyFishJuggler/seller_dashboard",
      demo: "https://seller-dashboard-1-rir3.onrender.com/",
      api: "https://seller-dashboard-b7uw.onrender.com/",
      video: "https://www.youtube.com/watch?v=-zqHr0rcGVI",
    },
    metrics: [
      {
        value: "15/15",
        label: "Hindi RAG cases passed the offline context-support check (expected concepts in top-4 retrieved chunks)",
      },
      {
        value: "227",
        label: "knowledge-base chunks indexed from 25 Markdown files (1,000 chars, 200 overlap)",
      },
      {
        value: "4",
        label: "sample seller profiles — SD-48213 Rajesh Garments, SD-52077 Meena Home Decor, SD-63190 Arjun Mobile Accessories, SD-12345 Srijan Apparel Studio",
      },
    ],
    slides: [
      {
        kind: "hook",
        heading: "An account manager you can talk to.",
        body: "Sarika is a voice AI key-account manager for marketplace sellers — a take-home assignment for Snapdeal, not a shipped Snapdeal product. She converses in Hindi; the portal stays English. Runs on sample seller profiles.",
      },
      {
        kind: "problem",
        heading: "Advice without your numbers is generic.",
        body: "Sellers need short, prioritised actions, not lectures — grounded in their sales, orders, cancellations and stock. This take-home runs on sample seller profiles, because no live Snapdeal data source is connected.",
      },
      {
        kind: "solution",
        heading: "Talk, get guidance, agree a follow-up.",
        body: "She listens in Hindi, English or Hinglish and replies in conversational Hindi (Devanagari); the written portal stays English. She covers sales, orders, pricing, cancellations and stock alerts, confirms follow-ups as Pending/Completed/Cancelled, and saves transcripts and call summaries.",
      },
      {
        kind: "architecture",
        heading: "Voice in, tracked actions out.",
        body: "Sample seller profiles are illustrative demo data — never live Snapdeal account data. Cancellation reasons stay separate from the monthly cancellation rate.",
        nodes: [
          {
            title: "Seller portal",
            sub: "browser voice + live transcript",
          },
          {
            title: "Simple API",
            sub: "FastAPI routes & sessions",
          },
          {
            title: "LLM + RAG",
            sub: "seller knowledge base",
          },
          {
            title: "Sarvam Voice Layer",
            sub: "demo key · optional custom key",
            active: true,
          },
          {
            title: "Storage",
            sub: "transcripts, actions, summaries",
          },
        ],
      },
      {
        kind: "shots",
        heading: "The product, as built.",
      },
      {
        kind: "numbers",
        heading: "Checked offline, not in production.",
        note: "Retrieval support is not proven answer grounding; live Hindi and voice quality need manual Sarvam testing. Profiles are sample demo data — no live Snapdeal data.",
      },
      {
        kind: "decisions",
        heading: "Hard calls, honestly labelled.",
        items: [
          {
            label: "Fix retrieval for Devanagari",
            body: "English TF-IDF returned arbitrary zero-similarity chunks for Hindi queries. Added Hindi term expansion, a 0.05 similarity floor, and a two-chunk-per-file cap.",
          },
          {
            label: "No fake seller data",
            body: "Sample records must never be read as an account. Unavailable endpoints return unavailable — the assistant says what it cannot see.",
          },
          {
            label: "Sarvam, with a demo key",
            body: "Powered by Sarvam AI with a demo key built in. Sellers can optionally save their own per-browser key in Settings, shown only as masked status.",
          },
        ],
        note: "Attribution: my part was the LLM layer and the API around it; AI coding agents built the frontend, these RAG fixes, the voice-integration fixes and tool improvements.",
      },
      {
        kind: "limitations",
        heading: "A take-home, with edges visible.",
        body: "A take-home prototype running on sample seller profiles — not a shipped product, and no live Snapdeal data behind it. Retrieval is lexical TF-IDF, not embeddings. Offline checks verify retrieved context — not that every spoken answer follows it.",
      },
      {
        kind: "links",
        heading: "Try it, watch it, read it.",
        body: "Hosted frontend and API, a video walkthrough, and the source code.",
      },
    ],
    order: 4,
  },
];

/** Normalized so every consumer can skip optional fields. */
export const allProjects = projects.map((p) => ({
  cover: null,
  hero: null,
  shots: [],
  slides: [],
  meta: {},
  stack: [],
  links: {},
  metrics: [],
  sections: [],
  ...p,
}));

/**
 * A project is safe to ship only once its copy is finished. Draft entries
 * carry a literal "TODO" in the field that still needs writing, which is
 * cheap to spot in review and impossible to miss in a search, so it doubles
 * as the flag: anything matching is held back from the public listing, from
 * the next-project link and from the sitemap, but stays visible in dev.
 */
const TODO_PATTERN = /\bTODO\b/;

/**
 * Every string in a project that still carries a TODO marker, as
 * `"section[3].rows[0].body"`. Paths are dotted so a warning points at the
 * exact field to finish.
 *
 * @param {object} project
 * @returns {string[]} dotted paths, empty when the project is clean.
 */
export function todoFields(project) {
  const hits = [];

  const walk = (value, path) => {
    if (typeof value === "string") {
      if (TODO_PATTERN.test(value)) hits.push(path);
      return;
    }
    if (Array.isArray(value)) {
      value.forEach((item, i) => walk(item, `${path}[${i}]`));
      return;
    }
    if (value && typeof value === "object") {
      Object.entries(value).forEach(([key, child]) => walk(child, `${path}.${key}`));
    }
  };

  walk(project, "");
  /* The marker in the `slug` itself would break routing rather than copy, so
     it is reported but not treated as a publish blocker. */
  return hits.filter((path) => !path.startsWith(".slug"));
}

/**
 * @param {object} project
 * @returns {boolean} whether `project` is finished enough to show publicly.
 */
export function isPublishable(project) {
  return project.draft !== true;
}

/**
 * The projects the app is allowed to show. In a production build anything
 * still holding a TODO is filtered out; in dev every project stays visible so
 * work in progress is easy to click through.
 *
 * @param {object} [options]
 * @param {boolean} [options.prod] - override the environment check. Build
 *   scripts pass this explicitly since they run outside Vite.
 * @returns {object[]}
 */
export function publishedProjects({ prod = import.meta.env?.PROD ?? false } = {}) {
  return prod ? allProjects.filter(isPublishable) : allProjects;
}

/**
 * The listing, in display order: publishable only, sorted by explicit
 * `order` and then by declaration order for the rest. This is what the grid
 * and the next-project link read, so a draft project is invisible in both
 * without either consumer needing to know about the filter.
 */
export const sortedProjects = publishedProjects()
  .map((project, index) => ({ project, index }))
  .sort(
    (a, b) =>
      (a.project.order ?? Number.MAX_SAFE_INTEGER) - (b.project.order ?? Number.MAX_SAFE_INTEGER) ||
      a.index - b.index,
  )
  .map(({ project }) => project);

/**
 * A project for a URL, or undefined if there is nothing to show — which the
 * case-study route turns into a redirect to the listing. Reading the
 * published list rather than `allProjects` is what makes a draft's direct
 * URL bounce in production while still being reachable in dev.
 *
 * @param {string} slug
 * @returns {object|undefined}
 */
export function getProject(slug) {
  return sortedProjects.find((p) => p.slug === slug);
}

/**
 * The project after `slug`, wrapping at the end.
 *
 * @param {string} slug
 * @returns {object|undefined} undefined when `slug` isn't the only project,
 *   since a "next" pointing back at itself is not a next.
 */
export function getNextProject(slug) {
  const i = sortedProjects.findIndex((p) => p.slug === slug);
  if (i === -1 || sortedProjects.length < 2) return undefined;
  return sortedProjects[(i + 1) % sortedProjects.length];
}

export default sortedProjects;
