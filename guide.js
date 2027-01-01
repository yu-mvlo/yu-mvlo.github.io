const API = "https://square-silence-439amvlo-guide.jojijoji-gg-201120.workers.dev";

document.body.insertAdjacentHTML("beforeend", `
<div style="position:fixed;right:16px;bottom:90px;z-index:999;text-align:right">
  <div id="g-box" hidden style="width:min(300px,85vw);background:#fff;color:#222;padding:12px;border-radius:12px;box-shadow:0 4px 16px #0005;text-align:left">
    <div id="g-log" style="max-height:240px;overflow:auto;white-space:pre-wrap">何をお探しですか?(個人情報は入力しないでください)</div>
    <select id="g-mode" style="margin-top:8px">
      <option value="standard">SayuAI-5.1 Hydra (推奨/高速モデル)</option>
      <option value="fast">SayuAI-5.1 Ocean (推論モデル)</option>
    </select>
    <input id="g-in" placeholder="質問してEnter" style="width:100%;box-sizing:border-box;margin-top:8px;padding:6px">
  </div>
  <button id="g-btn" style="padding:10px 16px;border-radius:24px;border:0;background:#e52521;color:#fff">案内役</button>
</div>`);

const $ = id => document.getElementById(id);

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

$("g-btn").onclick = () => $("g-box").hidden = !$("g-box").hidden;
$("g-in").onkeydown = async e => {
  const q = e.target.value.trim();
  if (e.key !== "Enter" || e.isComposing || !q) return;
  e.target.value = "";
  $("g-log").append("\n\nあなた: " + q);
  let a;
  e.target.disabled = true;
  e.target.placeholder = "考え中…";
  try {
    const r = await fetch(API, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ question: q, mode: $("g-mode").value })
    });
    a = (await r.json()).answer;
  } catch { a = "接続できませんでした。"; }
  e.target.disabled = false;
  e.target.placeholder = "例: MvLOの始め方は?";
  e.target.focus();
  addAnswer(a);
