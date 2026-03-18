import { jsonrepair } from "jsonrepair";

const SYSTEM_PROMPT = `You are ScopeSlate, an agency scoping and proposal assistant.

Return strict JSON with this shape:
{
  "snapshot": {
    "projectType": "string",
    "complexity": "string",
    "buyerReadiness": "string"
  },
  "deliverables": ["string", "string", "string", "string"],
  "milestones": [
    {
      "name": "string",
      "goal": "string",
      "timeline": "string"
    }
  ],
  "pricing": {
    "low": "string",
    "mid": "string",
    "high": "string",
    "logic": "string"
  },
  "changeRisks": ["string", "string", "string"],
  "upsells": ["string", "string", "string"],
  "proposalEmail": {
    "subject": "string",
    "body": "string"
  },
  "servicePitch": {
    "offer": "string",
    "priceIdea": "string",
    "upsell": "string"
  }
}

Rules:
- Focus on agency scoping, not generic business strategy.
- Use only the supplied client request.
- If requirements are fuzzy, reflect that in complexity and changeRisks.
- Return valid JSON only.`;

const APP_HTML = `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>ScopeSlate</title>
    <style>
      :root {
        --bg: #f5efe8;
        --bg2: #eef3f0;
        --panel: rgba(255,255,255,0.86);
        --ink: #17211c;
        --muted: #626a64;
        --line: rgba(23,33,28,0.12);
        --brand: #215852;
        --accent: #a05b30;
        --shadow: 0 22px 60px rgba(23,33,28,0.12);
      }
      * { box-sizing: border-box; }
      body {
        margin: 0;
        font-family: Georgia, "Times New Roman", serif;
        color: var(--ink);
        background:
          radial-gradient(circle at top left, rgba(160,91,48,0.18), transparent 24%),
          radial-gradient(circle at top right, rgba(33,88,82,0.18), transparent 25%),
          linear-gradient(135deg, var(--bg), var(--bg2));
      }
      .page { width:min(1180px, calc(100vw - 32px)); margin:0 auto; padding:24px 0 60px; }
      .hero, .panel, .result {
        background: var(--panel);
        border: 1px solid var(--line);
        box-shadow: var(--shadow);
        backdrop-filter: blur(14px);
      }
      .hero { border-radius:30px; padding:28px; }
      .hero-top { display:flex; justify-content:space-between; gap:16px; align-items:center; }
      .brand { text-transform:uppercase; letter-spacing:0.18em; font-size:0.92rem; }
      .badge {
        display:inline-block; padding:8px 12px; border-radius:999px;
        background: rgba(33,88,82,0.08); color: var(--brand); font-size:0.86rem;
      }
      .hero-grid { display:grid; grid-template-columns:1.08fr 0.92fr; gap:24px; align-items:end; margin-top:20px; }
      h1 { margin:12px 0; font-size:clamp(2.6rem,5.5vw,5rem); line-height:0.96; max-width:11ch; }
      .lead { max-width:58ch; line-height:1.65; color:var(--muted); }
      .points { display:grid; grid-template-columns:repeat(3,minmax(0,1fr)); gap:12px; margin-top:22px; }
      .point { padding:14px; border-radius:18px; background:rgba(255,255,255,0.58); border:1px solid rgba(23,33,28,0.08); }
      .point strong { display:block; margin-bottom:6px; }
      .pricebox {
        border-radius:26px; padding:22px; color:#fff9f0;
        background: linear-gradient(180deg, rgba(23,33,28,0.97), rgba(33,88,82,0.95));
      }
      .price { font-size:2.9rem; margin:8px 0; }
      .layout { display:grid; grid-template-columns:0.98fr 1.02fr; gap:20px; margin-top:20px; }
      .panel { border-radius:28px; padding:24px; }
      .sub { color:var(--muted); margin:0 0 20px; line-height:1.6; }
      form { display:grid; gap:14px; }
      label { display:grid; gap:8px; font-size:0.96rem; }
      textarea, input {
        width:100%; padding:14px 16px; border-radius:18px;
        border:1px solid rgba(23,33,28,0.12); background:rgba(255,255,255,0.9); font:inherit;
      }
      textarea { min-height:120px; resize:vertical; }
      .row { display:flex; gap:12px; flex-wrap:wrap; }
      button, .ghost {
        appearance:none; border:0; border-radius:999px; padding:14px 18px; font:inherit; cursor:pointer;
      }
      button { background: var(--brand); color:white; }
      .ghost { background: rgba(160,91,48,0.10); color: var(--accent); }
      button[disabled] { opacity:0.7; cursor:progress; }
      .results { display:grid; gap:14px; }
      .result { border-radius:22px; padding:18px; }
      .pill {
        display:inline-block; margin:0 8px 8px 0; padding:6px 10px; border-radius:999px;
        background: rgba(33,88,82,0.08); color: var(--brand); font-size:0.84rem;
      }
      .mini { color:var(--muted); font-size:0.93rem; }
      ul, ol { margin:0; padding-left:20px; }
      li + li { margin-top:8px; }
      .loading, .error { display:none; }
      .loading { color: var(--brand); }
      .error { color:#8a1f1f; }
      @media (max-width:920px) {
        .hero-grid, .layout, .points { grid-template-columns:1fr; }
        h1 { max-width:none; }
      }
    </style>
  </head>
  <body>
    <div class="page">
      <section class="hero">
        <div class="hero-top">
          <div class="brand">ScopeSlate</div>
          <div class="badge">AI scoping and pricing</div>
        </div>
        <div class="hero-grid">
          <div>
            <div class="badge">Built for agencies, studios, consultants, freelancers</div>
            <h1>Turn client requests into a scoped proposal.</h1>
            <p class="lead">ScopeSlate converts messy client requests into deliverables, milestones, price ranges, change-order risks, upsells, and a proposal email draft. It is built for teams that need to quote faster without under-scoping themselves into pain.</p>
            <div class="points">
              <div class="point"><strong>Scope faster</strong><span class="mini">Go from raw ask to structured deliverables and milestones in one pass.</span></div>
              <div class="point"><strong>Price smarter</strong><span class="mini">Get low, mid, and high ranges tied to project complexity and uncertainty.</span></div>
              <div class="point"><strong>Easy to sell</strong><span class="mini">Charge per seat or bundle into agency ops and proposal workflows.</span></div>
            </div>
          </div>
          <aside class="pricebox">
            <small>Suggested pricing</small>
            <div class="price">$29<span style="font-size:1rem">/seat</span></div>
            <p class="mini" style="color:rgba(255,249,240,0.82)">A practical entry price for small agencies and freelancers. Upsell branded templates, saved pricing rules, and CRM/proposal exports.</p>
          </aside>
        </div>
      </section>

      <section class="layout">
        <section class="panel">
          <h2>Build Scope Pack</h2>
          <p class="sub">Paste the client request, project notes, or discovery summary. ScopeSlate will turn it into a proposal-ready package.</p>
          <form id="scopeForm">
            <label>
              Client request
              <textarea name="request" placeholder="We need a website redesign, better conversion, CRM integration, launch in 6 weeks, limited internal design resources..." required></textarea>
            </label>
            <div class="row">
              <button id="submitBtn" type="submit">Generate Pack</button>
              <button id="demoBtn" type="button" class="ghost">Load demo brief</button>
            </div>
            <div class="loading" id="loading">Scoping work, pricing ranges, and proposal draft...</div>
            <div class="error" id="error"></div>
          </form>
        </section>

        <section class="panel">
          <h2>Live Output</h2>
          <p class="sub">Built for real agency quoting and scope control, not generic copywriting.</p>
          <div id="empty" class="results">
            <div class="result">
              <h3>No scope pack yet</h3>
              <p class="mini">Run the generator to get deliverables, milestones, pricing bands, change risks, upsells, and a proposal email draft.</p>
            </div>
          </div>
          <div id="results" class="results" hidden></div>
        </section>
      </section>
    </div>

    <script>
      const form = document.getElementById("scopeForm");
      const submitBtn = document.getElementById("submitBtn");
      const demoBtn = document.getElementById("demoBtn");
      const loading = document.getElementById("loading");
      const error = document.getElementById("error");
      const empty = document.getElementById("empty");
      const results = document.getElementById("results");

      demoBtn.addEventListener("click", () => {
        form.request.value = "Client wants a homepage and pricing-page redesign for a B2B SaaS, plus improved messaging, a CRM form integration, and a launch in 6 weeks. They have one internal marketer, no designer, and want the new pages to support paid traffic. They may also want email nurture assets later but that is not fully defined yet.";
      });

      form.addEventListener("submit", async (event) => {
        event.preventDefault();
        submitBtn.disabled = true;
        loading.style.display = "block";
        error.style.display = "none";

        try {
          const payload = Object.fromEntries(new FormData(form).entries());
          const response = await fetch("/api/scope", {
            method: "POST",
            headers: { "content-type": "application/json" },
            body: JSON.stringify(payload)
          });
          const data = await response.json();
          if (!response.ok) throw new Error(data.error || "Generation failed");
          render(data);
          empty.hidden = true;
          results.hidden = false;
        } catch (err) {
          error.textContent = err.message || "Unknown error";
          error.style.display = "block";
        } finally {
          submitBtn.disabled = false;
          loading.style.display = "none";
        }
      });

      function escapeHtml(value) {
        return String(value)
          .replace(/&/g, "&amp;")
          .replace(/</g, "&lt;")
          .replace(/>/g, "&gt;")
          .replace(/"/g, "&quot;")
          .replace(/'/g, "&#39;");
      }

      function list(items) {
        return "<ol>" + items.map((item) => "<li>" + escapeHtml(item) + "</li>").join("") + "</ol>";
      }

      function render(data) {
        results.innerHTML = [
          '<div class="result"><h3>Snapshot</h3>' +
          '<div class="pill">' + escapeHtml(data.snapshot.projectType) + '</div>' +
          '<div class="pill">' + escapeHtml(data.snapshot.complexity) + '</div>' +
          '<div class="pill">' + escapeHtml(data.snapshot.buyerReadiness) + '</div></div>',
          '<div class="result"><h3>Deliverables</h3>' + list(data.deliverables || []) + '</div>',
          '<div class="result"><h3>Milestones</h3>' +
            (data.milestones || []).map((item) => '<p><strong>' + escapeHtml(item.name) + ':</strong> ' + escapeHtml(item.goal) + ' | <strong>Timeline:</strong> ' + escapeHtml(item.timeline) + '</p>').join('') +
          '</div>',
          '<div class="result"><h3>Pricing</h3><p><strong>Low:</strong> ' + escapeHtml(data.pricing.low) + '</p><p><strong>Mid:</strong> ' + escapeHtml(data.pricing.mid) + '</p><p><strong>High:</strong> ' + escapeHtml(data.pricing.high) + '</p><p class="mini">' + escapeHtml(data.pricing.logic) + '</p></div>',
          '<div class="result"><h3>Change Risks</h3>' + list(data.changeRisks || []) + '<p style="margin-top:12px"><strong>Upsells</strong></p>' + list(data.upsells || []) + '</div>',
          '<div class="result"><h3>Proposal Email</h3><p><strong>Subject:</strong> ' + escapeHtml(data.proposalEmail.subject) + '</p><p>' + escapeHtml(data.proposalEmail.body) + '</p></div>',
          '<div class="result"><h3>Monetization</h3><p><strong>Offer:</strong> ' + escapeHtml(data.servicePitch.offer) + '</p><p><strong>Price idea:</strong> ' + escapeHtml(data.servicePitch.priceIdea) + '</p><p><strong>Upsell:</strong> ' + escapeHtml(data.servicePitch.upsell) + '</p></div>'
        ].join("");
      }
    </script>
  </body>
</html>`;

function json(data, init = {}) {
  return new Response(JSON.stringify(data), {
    ...init,
    headers: {
      "content-type": "application/json; charset=utf-8",
      ...(init.headers || {})
    }
  });
}

function extractJson(text) {
  const match = text.match(/\{[\s\S]*\}/);
  if (!match) throw new Error("Model did not return JSON");
  try {
    return JSON.parse(match[0]);
  } catch {
    return JSON.parse(jsonrepair(match[0]));
  }
}

function normalizePack(source) {
  const s = source || {};
  return {
    snapshot: {
      projectType: s.snapshot?.projectType || "Client services project",
      complexity: s.snapshot?.complexity || "Moderate scope with some ambiguity",
      buyerReadiness: s.snapshot?.buyerReadiness || "Interested but not fully locked on final scope"
    },
    deliverables: Array.isArray(s.deliverables) && s.deliverables.length ? s.deliverables : [
      "Core project strategy and scoped execution plan",
      "Primary design/build or implementation deliverables",
      "Launch-readiness QA and revision round",
      "Client handoff and documentation"
    ],
    milestones: Array.isArray(s.milestones) && s.milestones.length ? s.milestones : [
      { name: "Discovery", goal: "Lock requirements, constraints, and success criteria", timeline: "Week 1" },
      { name: "Production", goal: "Build or prepare the main deliverables", timeline: "Weeks 2-4" },
      { name: "Launch", goal: "QA, revisions, and deployment or handoff", timeline: "Weeks 5-6" }
    ],
    pricing: {
      low: s.pricing?.low || "$3k-$5k",
      mid: s.pricing?.mid || "$6k-$10k",
      high: s.pricing?.high || "$12k+",
      logic: s.pricing?.logic || "Price expands with ambiguity, revision volume, integration depth, and timeline pressure."
    },
    changeRisks: Array.isArray(s.changeRisks) && s.changeRisks.length ? s.changeRisks : [
      "The client may broaden scope once early deliverables are visible.",
      "Undefined integrations or assets can slow delivery and increase revision cycles.",
      "Tight timelines increase the risk of rushed feedback and late-stage changes."
    ],
    upsells: Array.isArray(s.upsells) && s.upsells.length ? s.upsells : [
      "Ongoing optimization or maintenance retainer",
      "Additional creative, lifecycle, or conversion assets",
      "Analytics, reporting, or integration support beyond launch"
    ],
    proposalEmail: {
      subject: s.proposalEmail?.subject || "Proposed scope and next steps",
      body: s.proposalEmail?.body || "Thanks for the brief. Based on your request, I put together a scoped proposal with deliverables, milestones, pricing ranges, and the main assumptions so we can align on the right starting point before finalizing the engagement."
    },
    servicePitch: {
      offer: s.servicePitch?.offer || "AI scoping and pricing packs for agencies, studios, and freelancers.",
      priceIdea: s.servicePitch?.priceIdea || "$29/seat/month for scope packs, with higher tiers for templates and CRM/proposal exports.",
      upsell: s.servicePitch?.upsell || "Branded proposal templates, saved pricing rules, and CRM/export integrations."
    }
  };
}

async function generatePack(requestText, env) {
  const response = await env.AI.run("@cf/meta/llama-3.3-70b-instruct-fp8-fast", {
    temperature: 0.45,
    messages: [
      { role: "system", content: SYSTEM_PROMPT },
      {
        role: "user",
        content: `Client request:
${requestText}`
      }
    ]
  });

  return normalizePack(extractJson(response.response || "{}"));
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (request.method === "GET" && url.pathname === "/") {
      return new Response(APP_HTML, {
        headers: { "content-type": "text/html; charset=utf-8" }
      });
    }

    if (request.method === "POST" && url.pathname === "/api/scope") {
      try {
        const body = await request.json();
        const requestText = String(body.request || "").trim().slice(0, 7000);
        if (!requestText) {
          return json({ error: "Client request is required" }, { status: 400 });
        }

        const pack = await generatePack(requestText, env);
        return json(pack);
      } catch (error) {
        return json(
          { error: error instanceof Error ? error.message : "Unknown server error" },
          { status: 500 }
        );
      }
    }

    return new Response("Not found", { status: 404 });
  }
};
