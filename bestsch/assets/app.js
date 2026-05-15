const STAGES = [
  { id: 1, name: "发现", cmd: "ingest", status: "done", detail: "AI HOT + GitHub 适配器写入 data/raw/*.jsonl" },
  { id: 2, name: "评分", cmd: "score", status: "done", detail: "ScoringPolicy：relevance 0–100，tier selected/candidate/rejected" },
  { id: 3, name: "核验", cmd: "verify", status: "partial", detail: "P1 占位；P2 落盘 verificationTarget / verifiedRef" },
  { id: 4, name: "采集", cmd: "collect", status: "done", detail: "按 topic 输出 data/topics/<slug>/bundle.json" },
  { id: 5, name: "整理", cmd: "brief", status: "done", detail: "Markdown + JSON 简报 data/briefs/" },
  { id: 6, name: "应用", cmd: "export cama", status: "done", detail: "schemaVersion 1.0 JSON 供 CAMA Harness" },
  { id: 7, name: "反馈", cmd: "feedback", status: "done", detail: "写入 data/feedback/；P2 合并权重" },
  { id: 8, name: "审计", cmd: "—", status: "done", detail: "雷达 Markdown + PROCESS_LOG" },
];

const RTM = [
  { id: "BS-P1-REQ-001", req: "ScoringPolicy + tier", mod: "src/scoring/", st: "ready" },
  { id: "BS-P1-REQ-002", req: "AI HOT adapter", mod: "src/adapters/aihot/", st: "ready" },
  { id: "BS-P1-REQ-003", req: "GitHub adapter", mod: "src/adapters/github/", st: "ready" },
  { id: "BS-P1-REQ-004", req: "CLI pipeline", mod: "src/cli/", st: "ready" },
  { id: "BS-P1-REQ-005", req: "CAMA export JSON", mod: "src/export/cama.ts", st: "ready" },
  { id: "BS-P1-REQ-006", req: "verify placeholder", mod: "src/cli/", st: "draft" },
  { id: "BS-P1-REQ-007", req: "json/table output", mod: "src/cli/", st: "ready" },
];

const COMMANDS = [
  "pnpm dev -- mission create --json \"$(cat config/missions.example.json)\"",
  "pnpm dev -- ingest --adapter aihot --mission cama-poc-001 --topic agent-harness",
  "pnpm dev -- ingest --adapter github --mission cama-poc-001 --topic agent-harness",
  "pnpm dev -- score --mission cama-poc-001 --format table",
  "pnpm dev -- collect --mission cama-poc-001 --topic agent-harness",
  "pnpm dev -- brief --mission cama-poc-001",
  "pnpm dev -- export cama --mission cama-poc-001",
  "pnpm dev -- score-v2 --mission cama-poc-001 --format table",
];

function pipelineRoot() {
  return document.getElementById("pipeline-stages");
}

async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.setAttribute("readonly", "");
    ta.style.position = "fixed";
    ta.style.left = "-9999px";
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand("copy");
    document.body.removeChild(ta);
    return ok;
  }
}

function renderPipeline() {
  const root = pipelineRoot();
  const detail = document.getElementById("stage-detail");
  if (!root || !detail) return;

  STAGES.forEach((s, i) => {
    const el = document.createElement("button");
    el.type = "button";
    el.className = `stage ${s.status}${i === 0 ? " selected" : ""}`;
    el.innerHTML = `<span class="num">${s.id}</span><span class="name">${s.name}</span>`;
    el.dataset.idx = String(i);
    el.addEventListener("click", () => selectStage(i));
    root.appendChild(el);
  });
  selectStage(0);
}

function selectStage(i) {
  const s = STAGES[i];
  const root = pipelineRoot();
  if (!root) return;

  root.querySelectorAll(".stage").forEach((el, j) => {
    el.classList.toggle("selected", j === i);
  });

  const detail = document.getElementById("stage-detail");
  if (detail && s) {
    detail.innerHTML = `<strong>${s.name}</strong> · <code>bestsch ${s.cmd}</code><br>${s.detail}`;
  }
}

function renderRtm() {
  const tbody = document.querySelector("#rtm-table tbody");
  if (!tbody) return;
  tbody.innerHTML = RTM.map(
    (r) =>
      `<tr><td>${r.id}</td><td>${r.req}</td><td><code>${r.mod}</code></td><td class="status-${r.st}">${r.st}</td></tr>`,
  ).join("");
}

function renderCommands() {
  const root = document.getElementById("commands");
  if (!root) return;
  COMMANDS.forEach((cmd) => {
    const wrap = document.createElement("div");
    wrap.className = "cmd-block";
    const btn = document.createElement("button");
    btn.type = "button";
    btn.textContent = "复制";
    const pre = document.createElement("pre");
    pre.textContent = cmd;
    btn.addEventListener("click", async () => {
      const ok = await copyText(cmd);
      btn.textContent = ok ? "已复制" : "复制失败";
      setTimeout(() => {
        btn.textContent = "复制";
      }, 1500);
    });
    wrap.append(btn, pre);
    root.appendChild(wrap);
  });
}

function setupNav() {
  const links = [...document.querySelectorAll("nav a[href^='#']")];
  const sections = links
    .map((a) => {
      const id = a.getAttribute("href")?.slice(1);
      return id ? document.getElementById(id) : null;
    })
    .filter((el) => el instanceof HTMLElement);

  const obs = new IntersectionObserver(
    (entries) => {
      entries.forEach((e) => {
        if (!e.isIntersecting || !(e.target instanceof HTMLElement) || !e.target.id) return;
        const id = e.target.id;
        links.forEach((l) => l.classList.toggle("active", l.getAttribute("href") === `#${id}`));
      });
    },
    { rootMargin: "-20% 0px -70% 0px" },
  );
  sections.forEach((s) => obs.observe(s));
}

function setupTabs() {
  document.querySelectorAll("[data-tab-group]").forEach((group) => {
    const tabs = group.querySelectorAll(".tab");
    const panels = group.querySelectorAll(".panel");
    tabs.forEach((tab, i) => {
      tab.addEventListener("click", () => {
        tabs.forEach((t, j) => t.classList.toggle("active", j === i));
        panels.forEach((p, j) => p.classList.toggle("active", j === i));
      });
    });
  });
}

async function loadSamples() {
  const humanEl = document.getElementById("human-table");
  const agentEl = document.getElementById("agent-json");
  const v2El = document.getElementById("v2-json");
  if (!humanEl || !agentEl || !v2El) return;

  try {
    const [scored, cama, v2] = await Promise.all([
      fetch("assets/samples/scored-table.json").then((r) => r.json()),
      fetch("assets/samples/cama-export.json").then((r) => r.json()),
      fetch("assets/samples/rating-v2.json").then((r) => r.json()),
    ]);

    const rows = scored.items ?? [];
    humanEl.innerHTML = `<table><thead><tr><th>ID</th><th>Tier</th><th>Rel</th><th>Layer</th><th>Title</th><th>Source</th></tr></thead><tbody>${rows
      .map(
        (e) =>
          `<tr class="tier-${e.tier}"><td>${e.id}</td><td>${e.tier}</td><td>${e.relevance}</td><td>${e.layer}</td><td>${e.title}</td><td>${e.sourceName}</td></tr>`,
      )
      .join("")}</tbody></table>`;

    agentEl.textContent = JSON.stringify(cama, null, 2);
    v2El.textContent = JSON.stringify(v2, null, 2);
  } catch (err) {
    humanEl.textContent = `样例加载失败: ${err}`;
  }
}

document.addEventListener("DOMContentLoaded", () => {
  renderPipeline();
  renderRtm();
  renderCommands();
  setupNav();
  setupTabs();
  loadSamples();
});
