const API = "https://square-silence-439amvlo-guide.jojijoji-gg-201120.workers.dev";

document.body.insertAdjacentHTML("beforeend", `
<div style="position:fixed;right:16px;bottom:90px;z-index:999;text-align:right">
  <div id="g-box" hidden style="width:min(300px,85vw);background:#fff;color:#222;padding:12px;border-radius:12px;box-shadow:0 4px 16px #0005;text-align:left">
    <div id="g-log" style="max-height:240px;overflow:auto;white-space:pre-wrap;overflow-wrap:anywhere">何をお探しですか?(個人情報は入力しないでください)</div>
    <div style="margin-top:8px">
      <button class="g-ex">MvLOの始め方は?</button>
      <button class="g-ex">大会を知りたい</button>
      <button class="g-ex">加入するには?</button>
    </div>
    <select id="g-mode" style="margin-top:8px;max-width:100%">
      <option value="standard">SayuAI-5.5 Hydra (推奨/推論モデル)</option>
      <option value="fast">SayuAI-5.5 Ocean (高速モデル)</option>
    </select>
    <input id="g-in" placeholder="質問してEnter" style="width:100%;box-sizing:border-box;margin-top:8px;padding:6px">
  </div>
  <button id="g-btn" style="padding:10px 16px;border-radius:24px;border:0;background:#e52521;color:#fff">案内役</button>
</div>`);

const $ = id => document.getElementById(id);
const talk = [];
let busy = false;

const scrollLog = () => $("g-log").scrollTop = $("g-log").scrollHeight;

function addAnswer(text) {
  $("g-log").append("\n案内役: ");
  const parts = String(text).split(/(https:\/\/[\w\-.~:\/?#@!$&=+,;%]*[\w\/#=]|[\w-]+\.html(?:#[\w-]+)?)/);
  parts.forEach((part, i) => {
    if (i % 2 === 0) return $("g-log").append(part);
    const link = document.createElement("a");
    link.href = part;
    link.textContent = part;
    link.style.color = "#0066cc";
    $("g-log").append(link);
  });
}

async function ask(q) {
  if (busy || !q) return;
  busy = true;
  $("g-log").append("\n\nあなた: " + q);
  const wait = document.createElement("span");
  wait.textContent = "\n考え中…";
  $("g-log").append(wait);
  scrollLog();

  let a, ok = false;
  try {
    const r = await fetch(API, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ question: q, mode: $("g-mode").value, talk })
    });
    a = (await r.json()).answer;
    ok = !!a && !a.startsWith("応答に失敗しました");
  } catch { a = "接続できませんでした。"; }

  wait.remove();
  addAnswer(a || "回答を取得できませんでした。");
  if (ok) {
    talk.push({ role: "user", content: q }, { role: "assistant", content: a });
    talk.splice(0, talk.length - 4); // 直近2往復だけ残す
  }
  busy = false;
  scrollLog();
}

$("g-btn").onclick = () => $("g-box").hidden = !$("g-box").hidden;
$("g-in").onkeydown = e => {
  const q = e.target.value.trim();
  if (e.key !== "Enter" || e.isComposing || busy || !q) return;
  e.target.value = "";
  ask(q);
};
document.querySelectorAll(".g-ex").forEach(b => b.onclick = () => ask(b.textContent));
