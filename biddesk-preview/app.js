// Interactive preview only. All data below is fake sample data.
const INVITES = [
 {id:1,job:"Casino Room Gut, Level 2",gc:"Desert Peak Builders",src:"bc",loc:"Las Vegas Strip, Las Vegas",size:"6,060 SF",due:"Tue Dec 22, 2:00 PM",week:true,score:92,v:"chase",walk:"Thu Dec 17, 10:00 AM",why:"Casino interior gut, repeat job type, GC we've won with twice, plans attached, 6 days to bid."},
 {id:2,job:"Retail Tenant Space Demo, Suite 140",gc:"Summit Retail Contractors",src:"gc",loc:"Henderson, NV",size:"3,400 SF",due:"Wed Dec 23, 12:00 PM",week:true,score:84,v:"chase",walk:"Fri Dec 18, 9:00 AM",why:"Retail tenant space, our template job. Soft demo plus partitions. GC is new to us."},
 {id:3,job:"Hotel Corridor Soft Demo, Floors 5–8",gc:"Mesa Verde Construction",src:"bc",loc:"Las Vegas, NV",size:"21,000 SF",due:"Fri Dec 18, 5:00 PM",week:true,score:76,v:"chase",walk:"None scheduled",why:"Large soft demo, good fit. Due in 2 days, so it needs a quick decision."},
 {id:4,job:"Office TI Selective Demo",gc:"Red Canyon Builders",src:"gc",loc:"North Las Vegas, NV",size:"8,900 SF",due:"Mon Dec 28, 3:00 PM",week:false,score:58,v:"maybe",walk:"Tue Dec 22, 1:00 PM",why:"Selective demo only. GC has slow payment history on past jobs."},
 {id:5,job:"Restaurant Kitchen Gut",gc:"Copper State GC",src:"bc",loc:"Las Vegas, NV",size:"2,100 SF",due:"Tue Dec 29, 10:00 AM",week:false,score:51,v:"maybe",walk:"None scheduled",why:"Small job. Possible grease and hazmat unknowns; survey not provided."},
 {id:6,job:"Warehouse Slab Removal",gc:"Bramble Contractors",src:"gc",loc:"Pahrump, NV",size:"40,000 SF",due:"Mon Dec 21, 9:00 AM",week:true,score:22,v:"pass",walk:"None",why:"Outside service area, slab-only hard demo, GC on avoid list."},
 {id:7,job:"Medical Office Demo",gc:"Ironwood Build Co.",src:"bc",loc:"St. George, UT",size:"5,200 SF",due:"Wed Dec 30, 4:00 PM",week:false,score:18,v:"pass",walk:"None",why:"Out of state, outside Nevada license area."}
];
const LOG = [
 ["Casino Room Gut, Level 2","Desert Peak Builders","$159,100","pending","Dec 22"],
 ["Retail Tenant Space, Suite 140","Summit Retail Contractors","$41,900","pending","Dec 23"],
 ["Casino High-Limit Lounge","Desert Peak Builders","$212,300","won","Dec 4"],
 ["Retail Anchor Demo, Galleria","Lakeside Commercial","$96,750","lost","Nov 30"],
 ["Hotel Tower Rooms, Fl 12–14","Mesa Verde Construction","$388,000","won","Nov 20"],
 ["Casino Sportsbook Remodel","Silverline Builders","$154,600","lost","Nov 12"],
 ["Retail Tenant Space, Suite 22","Summit Retail Contractors","$37,200","won","Nov 3"],
 ["Office TI Demo, 3rd Floor","Red Canyon Builders","$58,400","lost","Oct 27"]
];
const MONTHS = [["Jul",40],["Aug",50],["Sep",33],["Oct",50],["Nov",60],["Dec",50]];

const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];

function show(route){
  const login = route === "login" || route === "code";
  $("#s-login").hidden = !login;
  $("#app").hidden = login;
  if (login){ $("#step-email").hidden = route !== "login"; $("#step-code").hidden = route !== "code"; window.scrollTo(0,0); return; }
  const up = route === "upload" || route === "newbid";
  const feat = FEAT[route];
  if (feat) route = "takeoff";
  if (!["inbox","takeoff","estimate","proposal","log","upload","newbid"].includes(route)) route = "inbox";
  if (up) setUploadMode(route);
  $$("main .page").forEach(p => p.hidden = p.id !== "s-" + (up ? "upload" : route));
  $$("[data-nav]").forEach(a => a.classList.toggle("on", a.dataset.nav === route || (up && a.dataset.nav === (route === "newbid" ? "inbox" : "takeoff"))));
  if (feat) setTimeout(() => showFeature(feat), 60); else window.scrollTo(0,0);
}
function route(){ show((location.hash || "#login").slice(1)); }
window.addEventListener("hashchange", route);
document.addEventListener("click", e => { const b = e.target.closest("[data-go]"); if (b) location.hash = b.dataset.go; });

// inbox
let filter = "all", selected = 1, sampleJob = null;
const passed = new Set();
function match(i){
  if (filter === "all") return true;
  if (filter === "week") return i.week;
  if (filter === "bc" || filter === "gc") return i.src === filter;
  return i.v === filter;
}
function renderInvites(){
  const list = INVITES.filter(match);
  $("#invites").innerHTML = list.map(i => '<button class="inv ' + i.v + (i.id===selected?" sel":"") + (passed.has(i.id)?" passed":"") + '" data-id="' + i.id + '">' +
    '<div class="inv-top"><span class="pill ' + i.v + '">' + i.v.toUpperCase() + '</span>' + (passed.has(i.id) ? '<span class="pill passedp">PASSED</span>' : '') + '<span class="src">' + (i.src==="bc"?"BuildingConnected invite":"GC email") + '</span>' +
    '<span class="score">Worth chasing <b>' + i.score + '</b></span></div>' +
    '<h3>' + esc(i.job) + '</h3><div class="m">' + esc(i.gc) + ' · ' + esc(i.loc) + ' · ' + esc(i.size) + '</div><div class="due">Due ' + esc(i.due) + '</div></button>').join("")
    || '<p class="muted">No invites match this filter.</p>';
  if (!list.some(i => i.id === selected) && list.length) selected = list[0].id;
  renderDetail();
}
function renderDetail(){
  const i = INVITES.find(x => x.id === selected); if (!i) { $("#detail").innerHTML = ""; return; }
  const col = i.v==="chase"?"#2e9d5b":i.v==="maybe"?"#e0a526":"#9a9a9a";
  $("#detail").innerHTML = '<span class="pill ' + i.v + '">' + i.v.toUpperCase() + '</span><h3>' + esc(i.job) + '</h3><div class="muted">' + esc(i.gc) + '</div>' +
   '<div class="scorebig"><b style="font-size:26px">' + i.score + '</b><div class="meter"><i style="width:' + i.score + '%;background:' + col + '"></i></div><span class="small muted">/ 100</span></div>' +
   '<dl class="dl"><dt>Source</dt><dd>' + (i.src==="bc"?"Forwarded BuildingConnected invite":"Forwarded GC email") + '</dd>' +
   '<dt>Location</dt><dd>' + esc(i.loc) + '</dd><dt>Size</dt><dd>' + esc(i.size) + '</dd><dt>Due</dt><dd>' + esc(i.due) + '</dd><dt>Walkthrough</dt><dd>' + esc(i.walk) + '</dd><dt>Plans</dt><dd>Attached (PDF, 14 sheets)</dd></dl>' +
   '<div class="why"><b>Why this score:</b> ' + esc(i.why) + '</div>' +
   (passed.has(i.id) ? '<p class="passnote"><span class="tag gray">Passed by Alex</span> Moved out of the chase list. <button type="button" class="linklike" data-unpass="' + i.id + '">Undo</button></p>' : '') +
   '<div class="btns">' + '<a class="btn" href="#upload">Plans &amp; photos</a>' + '<a class="btn primary" href="#takeoff" data-start="' + i.id + '">Start takeoff →</a>' + (passed.has(i.id) ? '' : '<button type="button" class="btn" data-pass="' + i.id + '">Pass</button>') + '</div>';
}
$("#filters").addEventListener("click", e => { const b = e.target.closest(".fchip"); if (!b) return; filter = b.dataset.f; $$(".fchip").forEach(c => c.classList.toggle("on", c === b)); renderInvites(); });
$("#invites").addEventListener("click", e => { const b = e.target.closest(".inv"); if (!b) return; selected = +b.dataset.id; renderInvites(); if (innerWidth <= 860) $("#detail").scrollIntoView({behavior:"smooth"}); });

// takeoff plan: drawn by drawPlan() below

// bid log
function renderLog(){
  $("#logrows").innerHTML = LOG.map(([j,g,a,s,d]) => '<div class="logrow"><b>' + j + '</b><span class="amt">' + a + '</span><span class="m">' + g + ' · ' + d + '</span><span class="st ' + s + '" style="justify-self:end">' + s.toUpperCase() + '</span></div>').join("");
  let c = "";
  const L=62,B=200,H=160,bw=46,gap=30;
  [0,25,50,75,100].forEach(v => { const y = B - v/100*H; c += '<line x1="' + L + '" y1="' + y + '" x2="510" y2="' + y + '" stroke="#eeece8"/><text x="' + (L-8) + '" y="' + (y+4) + '" font-size="21" fill="#5f656b" text-anchor="end" font-family="Arial">' + v + '%</text>'; });
  MONTHS.forEach(([m,v],k) => { const x = L + 18 + k*(bw+gap), h = v/100*H; c += '<rect x="' + x + '" y="' + (B-h) + '" width="' + bw + '" height="' + h + '" rx="4" fill="' + (k===5?"#ce0017":"#1b1d1f") + '"/><text x="' + (x+bw/2) + '" y="' + (B-h-7) + '" font-size="12" font-weight="bold" text-anchor="middle" font-family="Arial" fill="#1b1d1f">' + v + '%</text><text x="' + (x+bw/2) + '" y="' + (B+20) + '" font-size="12" text-anchor="middle" font-family="Arial" fill="#5f656b">' + m + '</text>'; });
  $("#chart").innerHTML = c;
}

renderInvites(); renderLog();

// plans & photos (interactive preview). Files picked here stay in this browser tab only.
const SHEET_LABELS = [["A-201","Demo plan"],["A-101","Floor plan"],["A-131","Reflected ceiling"],["A-601","Finish schedule"]];
const SAMPLE_PHOTOS = ["Level 2 entry", "Carpet & pad", "Ceiling grid", "Restroom tile"];
let added = [], uid = 0;

function esc(s){ return String(s).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c])); }
function fmtSize(n){ return n >= 1048576 ? (n/1048576).toFixed(1) + " MB" : Math.max(1, Math.round(n/1024)) + " KB"; }
function sheetThumb(kind, label){
  const lines = kind === "rcp"
    ? '<g stroke="#b9b6b0" stroke-width="1.5"><path d="M20 20 H140 M20 40 H140 M20 60 H140 M20 80 H140"/><path d="M40 10 V95 M80 10 V95 M120 10 V95"/></g><g fill="#e0a526"><rect x="52" y="26" width="16" height="8"/><rect x="92" y="46" width="16" height="8"/><rect x="52" y="66" width="16" height="8"/></g>'
    : kind === "finish"
    ? '<g stroke="#b9b6b0" fill="none" stroke-width="1.5"><rect x="18" y="16" width="124" height="50"/><path d="M18 33 H142 M18 50 H142 M62 16 V66 M104 16 V66"/></g><g fill="#3b82c4" opacity=".35"><rect x="63" y="34" width="40" height="15"/></g>'
    : '<g fill="none" stroke="#6b7075" stroke-width="2"><rect x="18" y="14" width="124" height="80"/><path d="M80 14 V60 M80 60 H142 M18 60 H52"/></g>' + (kind === "demo" ? '<g stroke="#ce0017" stroke-width="2" stroke-dasharray="4 3" fill="rgba(206,0,23,.08)"><rect x="24" y="20" width="50" height="34"/></g>' : '<g fill="rgba(59,130,196,.18)"><rect x="86" y="20" width="50" height="34"/></g>');
  return '<svg viewBox="0 0 160 104" aria-hidden="true"><rect width="160" height="104" fill="#fbfbf9"/>' + lines + '<rect x="104" y="80" width="50" height="18" fill="#fff" stroke="#999"/><text x="129" y="92" font-family="Arial" font-size="8" text-anchor="middle" fill="#1b1d1f">' + esc(label) + '</text></svg>';
}
function photoThumb(k){
  const tones = [["#8d8a84","#c9c5bd"],["#6f7c88","#b7c2cb"],["#9a8b74","#d8ccb8"],["#7d756c","#c3bbb0"]];
  const [a,b] = tones[k % 4];
  return '<svg viewBox="0 0 160 120" aria-hidden="true"><rect width="160" height="120" fill="' + b + '"/><rect y="78" width="160" height="42" fill="' + a + '"/><rect x="14" y="18" width="60" height="60" fill="#fff" opacity=".35"/><rect x="90" y="30" width="54" height="48" fill="#2f3133" opacity=".35"/><path d="M0 78 L40 50 L70 78 Z" fill="' + a + '" opacity=".6"/></svg>';
}
function renderSamples(){
  const kinds = ["demo","floor","rcp","finish"];
  $("#sampleSheets").innerHTML = SHEET_LABELS.map(([no,lab],k) => '<div class="sheetcard"><div class="thumb">' + sheetThumb(kinds[k], no) + '</div><div class="sc-b"><b>' + no + '</b><span class="slabel">' + lab + '</span><span class="small muted">PDF · Rev 2</span></div></div>').join("");
  $("#samplePhotos").innerHTML = SAMPLE_PHOTOS.map((t,k) => '<figure class="photocard"><div class="thumb">' + photoThumb(k) + '</div><figcaption>' + t + '<span>Sample photo</span></figcaption></figure>').join("");
}
function setUploadMode(mode){
  const nb = mode === "newbid";
  $("#newBidForm").hidden = !nb;
  $("#sampleBlocks").hidden = nb;
  $("#upCrumb").textContent = nb ? "New bid" : "Casino Room Gut";
  $("#upTitle").textContent = nb ? "New bid · plans & photos" : "Plans & photos";
  $("#upSub").textContent = nb ? "Start a bid by adding plan PDFs, CAD drawings or jobsite photos" : "Casino Room Gut, Level 2 · Desert Peak Builders · due Tue Dec 22, 2:00 PM";
  $("#upActions").innerHTML = nb ? '<a class="btn" href="#inbox">← Bid inbox</a>' : '<a class="btn" href="#inbox">← Bid detail</a><a class="btn primary" href="#takeoff">Open takeoff →</a>';
  // NOTE-R5: a new bid offers no upload until it is saved or opened.
  const dz = $("#drop"); if (dz) dz.hidden = nb;
  const dn = dz && dz.previousElementSibling && dz.previousElementSibling.classList.contains("demonote") ? dz.previousElementSibling : null;
  if (dn) dn.hidden = nb;
  if (nb){ const ad = $("#addedSec"); if (ad) ad.hidden = true; msg(""); }
  else renderAdded();
  const hint = $("#newBidForm p.small");
  if (hint) hint.textContent = nb ? "Save or open this bid before attaching plans and photos." : "Add plans or jobsite photos below. You can start a bid with photos only when there are no plans.";
  if (nb) $("#upSub").textContent = "Start a bid here. Plans and photos can be attached after the bid is saved or opened.";
}
function kindOf(f){
  const n = f.name.toLowerCase();
  if (n.endsWith(".pdf") || f.type === "application/pdf") return "pdf";
  if (n.endsWith(".dwg") || n.endsWith(".dxf")) return "cad";
  if (f.type.startsWith("image/") || /\.(jpe?g|png|heic|heif|gif|webp)$/.test(n)) return "img";
  return null;
}
async function pdfPages(f){
  try {
    const t = new TextDecoder("latin1").decode(await f.arrayBuffer());
    const m = t.match(/\/Type\s*\/Page(?![s])/g);
    if (m && m.length) return m.length;
    const c = [...t.matchAll(/\/Count\s+(\d+)/g)].map(x => +x[1]);
    return c.length ? Math.max(...c) : null;
  } catch (e) { return null; }
}
function addedCard(a){
  const rm = '<button type="button" class="rmbtn" data-rm="' + a.id + '" aria-label="Remove ' + esc(a.name) + '">Remove</button>';
  if (a.kind === "img") {
    return '<figure class="photocard added"><div class="thumb"><img src="' + a.url + '" alt="' + esc(a.name) + '"></div><figcaption>' + esc(a.name) + '<span>' + fmtSize(a.size) + (a.photo ? ' · Photo' : '') + '</span></figcaption>' + rm + '</figure>';
  }
  let sheets = "";
  if (a.kind === "pdf") {
    if (a.sorting) sheets = '<div class="sorting"><span class="spin" aria-hidden="true"></span>Sorting sheets…</div>';
    else {
      const n = a.pages || 4, show = Math.min(n, 4);
      sheets = '<div class="sorted"><span class="tag green">✓ ' + (a.pages ? a.pages + (a.pages === 1 ? " sheet" : " sheets") : "Sheets") + ' sorted</span><ul>' +
        Array.from({length: show}, (_, k) => '<li><b>' + SHEET_LABELS[k][0] + '</b> ' + SHEET_LABELS[k][1] + '</li>').join("") +
        (n > 4 ? '<li class="muted">+ ' + (n - 4) + ' more sheets</li>' : '') + '</ul><span class="small muted">Demo labels</span></div>';
    }
  }
  const meta = fmtSize(a.size) + (a.kind === "pdf" && a.pages ? ' · ' + a.pages + (a.pages === 1 ? ' page' : ' pages') : '') + (a.kind === "cad" ? ' · CAD drawing' : '');
  return '<div class="filecard"><div class="ficon ' + a.kind + '">' + (a.kind === "pdf" ? "PDF" : "CAD") + '</div><div class="fc-b"><b class="fname">' + esc(a.name) + '</b><span class="small muted">' + meta + '</span>' + sheets + '</div>' + rm + '</div>';
}
function renderAdded(){
  $("#addedSec").hidden = !added.length;
  $("#addedCount").textContent = added.length ? added.length + (added.length === 1 ? " file" : " files") + " · on this device only" : "";
  $("#addedList").innerHTML = added.map(addedCard).join("");
}
function msg(t){ const m = $("#upMsg"); m.hidden = !t; m.textContent = t || ""; }
async function addFiles(list, photo){
  const skipped = [];
  for (const f of list) {
    const kind = kindOf(f);
    if (!kind) { skipped.push(f.name); continue; }
    const a = {id: ++uid, name: f.name || "Photo", size: f.size, kind, photo: !!photo, sorting: kind === "pdf", pages: null};
    if (kind === "img") a.url = URL.createObjectURL(f);
    added.push(a);
    if (kind === "pdf") {
      pdfPages(f).then(n => { a.pages = n; });
      setTimeout(() => { a.sorting = false; renderAdded(); }, 1600);
    }
  }
  msg(skipped.length ? "Skipped " + skipped.join(", ") + ". Please use PDF, DWG, DXF or image files." : "");
  renderAdded();
}
$("#chooseBtn").onclick = () => $("#fileInput").click();
$("#camBtn").onclick = () => $("#camInput").click();
$("#fileInput").onchange = e => { if ((location.hash || "") !== "#newbid") addFiles([...e.target.files]); e.target.value = ""; };
$("#camInput").onchange = e => { if ((location.hash || "") !== "#newbid") addFiles([...e.target.files], true); e.target.value = ""; };
const drop = $("#drop");
["dragenter","dragover"].forEach(ev => drop.addEventListener(ev, e => { e.preventDefault(); drop.classList.add("over"); }));
["dragleave","drop"].forEach(ev => drop.addEventListener(ev, e => { e.preventDefault(); drop.classList.remove("over"); }));
drop.addEventListener("drop", e => { if ((location.hash || "") === "#newbid") return; if (e.dataTransfer && e.dataTransfer.files.length) addFiles([...e.dataTransfer.files]); });
window.addEventListener("dragover", e => e.preventDefault());
window.addEventListener("drop", e => e.preventDefault());
$("#addedList").addEventListener("click", e => {
  const b = e.target.closest("[data-rm]"); if (!b) return;
  const id = +b.dataset.rm, a = added.find(x => x.id === id);
  if (a && a.url) URL.revokeObjectURL(a.url);
  added = added.filter(x => x.id !== id); renderAdded();
});
renderSamples();

// ---- Round 2: AI suggestions, missing-scope warning, scope colors and note pins (sample data) ----
const FEAT = {ai: "ai", warning: "warning", scope: "scope"};
function showFeature(f){
  const el = f === "ai" ? $("#aiPanel") : f === "warning" ? $("#scopeWarn") : $("#scopeBar");
  if (!el) return;
  const top = el.getBoundingClientRect().top + window.scrollY - (innerWidth <= 860 ? 64 : 80);
  window.scrollTo(0, Math.max(0, top));
  el.classList.add("flash"); setTimeout(() => el.classList.remove("flash"), 1800);
}

// AI suggestions. Start state for the demo: 5 of 8 approved.
const AI = [
 {id:1, name:"Carpet & pad", room:"Casino floor", qty:4820, unit:"SF", conf:"high", st:"ok"},
 {id:2, name:"Partitions (GWB)", room:"Level 2", qty:612, unit:"LF", conf:"high", st:"ok"},
 {id:4, name:"Tile floor & mortar bed", room:"Tile lounge", qty:1380, unit:"SF", conf:"high", st:"ok"},
 {id:5, name:"Concrete pads", room:"Bar back", qty:420, unit:"SF", conf:"high", st:"ok"},
 {id:6, name:"Vinyl wallcovering", room:"Casino floor walls", qty:2960, unit:"SF", conf:"high", st:"pending"},
 {id:7, name:"GWB soffits & bulkheads", room:"High-limit room", qty:860, unit:"SF", conf:"check", st:"pending", hint:"Separate from the ceiling grid, which is the missing-scope warning line."},
 {id:8, name:"Doors", room:"Level 2", qty:14, unit:"EA", conf:"high", st:"ok"},
 {id:9, name:"Toilet partitions", room:"Restrooms", qty:6, unit:"EA", conf:"low", st:"pending"}
];
AI.forEach(a => a.orig = a.qty);
let editing = null, editErr = "", editVal = "";
const CONF = {high:["High","chigh"], check:["Check","ccheck"], low:["Low","clow"]};
function q(a){ return a.unit === "EA" ? "×" + a.qty.toLocaleString("en-US") : a.qty.toLocaleString("en-US") + " " + a.unit; }
function approvedCount(){ return AI.filter(a => a.st !== "pending").length; }
function renderAI(){
  const n = approvedCount();
  $("#aiCount").textContent = n + " of " + AI.length + " approved";
  $("#aiBar").style.width = (n / AI.length * 100) + "%";
  const pendHigh = AI.filter(a => a.st === "pending" && a.conf === "high").length;
  const bh = $("#aiAcceptHigh"); bh.disabled = !pendHigh; bh.textContent = pendHigh ? "Accept all high-confidence (" + pendHigh + ")" : "All high-confidence accepted";
  $("#aiList").innerHTML = AI.map(a => {
    const [cl, cc] = CONF[a.conf];
    let body = '<div class="ai-top"><span class="ai-n"><b>' + a.name + " " + q(a) + '</b><span class="small muted">' + a.room + '</span></span><span class="cflag ' + cc + '">' + cl + '</span></div>';
    if (a.hint && a.st === "pending") body += '<p class="small hint2">' + a.hint + '</p>';
    if (editing === a.id) {
      body += '<div class="aiedit"><label for="fix-' + a.id + '">Correct value (AI said ' + q({qty:a.orig, unit:a.unit}) + ')</label><span class="inedit"><input type="number" inputmode="decimal" min="0" step="' + (a.unit === "EA" ? "1" : "any") + '" id="fix-' + a.id + '" value="' + esc(editVal) + '"' + (editErr ? ' aria-invalid="true" aria-describedby="fixerr-' + a.id + '"' : '') + '><span>' + a.unit + '</span></span>' +
        (editErr ? '<p class="fixerr" id="fixerr-' + a.id + '" role="alert">' + editErr + '</p>' : '') +
        '<div class="ai-btns"><button type="button" class="btn primary" data-save="' + a.id + '">Save fix</button><button type="button" class="btn" data-cancel="' + a.id + '">Cancel</button></div></div>';
    } else if (a.st === "pending") {
      body += '<div class="ai-btns"><button type="button" class="btn primary" data-acc="' + a.id + '">Accept</button><button type="button" class="btn" data-fix="' + a.id + '">Fix</button></div>';
    } else {
      body += '<div class="aidone"><span class="tag green">✓ ' + (a.st === "fixed" ? "Fixed by Alex" : "Accepted by Alex") + '</span><span class="small muted">In estimate</span><button type="button" class="linklike" data-undo="' + a.id + '">Undo</button></div>';
    }
    return '<div class="aiitem ' + a.st + '" data-ai="' + a.id + '">' + body + '</div>';
  }).join("");
  // quantities table row for carpet tile
  renderApproved();
  renderTotals();
  drawPlan();
}
function renderApproved(){
  const ok = AI.filter(a => a.st !== "pending"), pend = AI.filter(a => a.st === "pending");
  $("#estApproved").innerHTML = '<h3>Approved AI measurements <span class="muted small">' + ok.length + ' of ' + AI.length + ' approved</span></h3>' +
    '<p class="small airule2"><b>Rule:</b> nothing reaches the bid until a person accepts it. The totals below include approved items only.</p>' +
    '<ul class="applist">' + ok.map(a => '<li><span>✓ ' + a.name + ' · ' + a.room + '</span><b>' + q(a) + '</b></li>').join("") + '</ul>' +
    (pend.length ? '<p class="small pendingnote"><b>Not in the bid yet (' + pend.length + ' waiting for approval):</b> ' + pend.map(a => a.name + ' ' + q(a)).join(", ") + '. <a href="#ai">Review on takeoff →</a></p>' : '<p class="small"><span class="tag green">✓ All AI measurements approved</span></p>');
}
$("#aiList").addEventListener("click", e => {
  const t = e.target.closest("button"); if (!t) return;
  const d = t.dataset;
  if (d.acc) { AI.find(a => a.id === +d.acc).st = "ok"; }
  else if (d.fix) { const a = AI.find(x => x.id === +d.fix); editing = a.id; editErr = ""; editVal = String(a.qty); renderAI(); const inp = $("#fix-" + d.fix); if (inp) inp.focus(); return; }
  else if (d.cancel) { editing = null; editErr = ""; }
  else if (d.save) {
    const a = AI.find(x => x.id === +d.save), raw = $("#fix-" + d.save).value.trim(), v = parseFloat(raw);
    editVal = raw;
    const max = a.orig * 10;
    if (raw === "" || isNaN(v)) editErr = "Enter a number.";
    else if (v <= 0) editErr = "Enter a value greater than 0.";
    else if (v > max) editErr = "That's more than 10 times the AI value. Enter " + max.toLocaleString("en-US") + " " + a.unit + " or less, or check the plan.";
    else if (a.unit === "EA" && Math.round(v) !== v) editErr = "Counts must be whole numbers.";
    else { a.qty = a.unit === "EA" ? Math.round(v) : Math.round(v * 100) / 100; a.st = (a.qty === a.orig) ? "ok" : "fixed"; editing = null; editErr = ""; }
    renderAI();
    if (editing) { const inp = $("#fix-" + a.id); if (inp) inp.focus(); }
    return;
  }
  else if (d.undo) { const a = AI.find(x => x.id === +d.undo); a.st = "pending"; a.qty = a.orig; }
  renderAI();
});
$("#aiAcceptHigh").onclick = () => { AI.forEach(a => { if (a.st === "pending" && a.conf === "high") a.st = "ok"; }); renderAI(); };

// missing-scope warning
let warnState = "open";
function warnHTML(){
  const text = "<b>Reflected ceiling A-131 shows a new ceiling, but there's no ceiling demo in the bid.</b> Add it or mark it excluded.";
  if (warnState === "open") return '<p class="wc-t">' + text + '</p><div class="wc-btns"><button type="button" class="btn primary" data-warn="added">Add line</button><button type="button" class="btn" data-warn="excluded">Mark excluded</button></div>';
  if (warnState === "added") return '<p class="wc-t"><span class="tag green">✓ Line added</span> Ceiling demo added: acoustical ceiling &amp; grid, 5,610 SF, from reflected ceiling A-131. Quantities, estimate and proposal totals are updated.</p><button type="button" class="linklike" data-warn="open">Undo</button>';
  return '<p class="wc-t"><span class="tag gray">Marked excluded</span> Ceiling demo will be listed under Excluded on the proposal.</p><button type="button" class="linklike" data-warn="open">Undo</button>';
}
function renderWarn(){
  $("#warnBody").innerHTML = warnHTML();
  $$(".warnBody").forEach(el => el.innerHTML = warnHTML());
  $$(".warncard").forEach(el => el.classList.toggle("resolved", warnState !== "open"));
  const ex = $("#ceilExcl"); if (ex) ex.hidden = warnState !== "excluded";
  renderTotals();
}
document.addEventListener("click", e => {
  const b = e.target.closest("[data-warn]"); if (!b) return;
  warnState = b.dataset.warn; renderWarn();
  const m = $("#sendMsg"); if (m) m.hidden = true;
});
$("#sendSign").onclick = () => {
  const m = $("#sendMsg"); m.hidden = false;
  if (warnState === "open") { m.className = "small sendmsg bad"; m.textContent = "Resolve the missing-scope warning before sending for owner sign-off."; $("#propWarn").scrollIntoView({behavior:"smooth", block:"center"}); }
  else { m.className = "small sendmsg good"; m.textContent = "Demo only: nothing is sent. Missing-scope warning resolved, ready for owner sign-off."; }
};
// proposal excluded list: add ceiling exclusion when marked excluded
(() => { const ul = $$("#s-proposal .pp-cols ul")[1]; if (ul) { const li = document.createElement("li"); li.id = "ceilExcl"; li.hidden = true; li.textContent = "Ceiling demolition (marked excluded after scope check)"; ul.appendChild(li); } })();

// note pins
const PINS = {
  1: ["Verify in field", "Verify slab condition in field before pricing floor prep."],
  2: ["Owner salvage", "6 chandeliers to be carefully removed and turned over to the owner."],
  3: ["Hazmat flag", "Floor mastic: asbestos survey pending. Not priced; listed as an exclusion."]
};
const PIN_XY = {1:[120,440], 2:[710,90], 3:[335,372]};
function renderPins(){
  $("#pins").innerHTML = Object.keys(PIN_XY).map(k => '<button type="button" class="pin p' + k + (k === "3" ? " hz" : "") + '" data-pin="' + k + '" style="left:' + (PIN_XY[k][0] / 820 * 100) + '%;top:' + (PIN_XY[k][1] / 560 * 100) + '%" aria-label="Note ' + k + ': ' + PINS[k][0] + '">' + (k === "3" ? "!" : k) + '</button>').join("");
}
function readPin(k){
  $("#pinRead").innerHTML = '<b>Pin ' + (k === "3" ? "!" : k) + ' · ' + PINS[k][0] + ':</b> ' + PINS[k][1];
  $$("[data-pin]").forEach(b => b.classList.toggle("on", b.dataset.pin === String(k)));
}
document.addEventListener("click", e => { const b = e.target.closest("[data-pin]"); if (b) { readPin(b.dataset.pin); if (b.classList.contains("notebtn") && innerWidth <= 860) $("#pinRead").scrollIntoView({behavior:"smooth", block:"center"}); } });

// scope layer toggles
const layers = {sel:true, soft:true, hard:true, stay:true, ai:true};
$("#scopeBar").addEventListener("click", e => {
  const b = e.target.closest(".vtoggle"); if (!b) return;
  const k = b.id === "aiLayerBtn" ? "ai" : b.dataset.scope;
  layers[k] = !layers[k];
  b.classList.toggle("on", layers[k]); b.setAttribute("aria-pressed", layers[k]);
  drawPlan();
});
// takeoff tool buttons (visual toggle)
$$(".tools .tbtn").forEach(b => b.onclick = () => { $$(".tools .tbtn").forEach(x => x.classList.toggle("on", x === b)); });

function drawPlan(){
  const W = "#1b1d1f", op = k => layers[k] ? 1 : 0;
  let s = '<rect width="820" height="560" fill="#fbfbf9"/>';
  for (let x=40;x<820;x+=60) s += '<line x1="' + x + '" y1="20" x2="' + x + '" y2="540" stroke="#eeece8"/>';
  for (let y=20;y<560;y+=60) s += '<line x1="30" y1="' + y + '" x2="800" y2="' + y + '" stroke="#eeece8"/>';
  // scope areas
  s += '<g opacity="' + op("soft") + '"><rect x="60" y="50" width="440" height="300" fill="rgba(59,130,196,.22)" stroke="#3b82c4" stroke-width="2"/></g>';
  s += '<g opacity="' + op("sel") + '"><rect x="500" y="50" width="260" height="190" fill="rgba(224,165,38,.14)" stroke="#e0a526" stroke-width="3" stroke-dasharray="9 5"/>' +
       '<rect x="500" y="240" width="260" height="110" fill="rgba(224,165,38,.28)" stroke="#e0a526" stroke-width="2"/>' +
       '<rect x="360" y="350" width="140" height="130" fill="rgba(224,165,38,.28)" stroke="#e0a526" stroke-width="2"/>' +
       '<rect x="500" y="350" width="90" height="110" fill="rgba(224,165,38,.28)" stroke="#e0a526" stroke-width="2"/></g>';
  s += '<g opacity="' + op("hard") + '"><rect x="60" y="350" width="300" height="130" fill="rgba(206,0,23,.18)" stroke="#ce0017" stroke-width="2"/></g>';
  s += '<g fill="none" stroke="' + W + '" stroke-width="7"><rect x="60" y="50" width="700" height="430"/><path d="M500 50 V350 M500 240 H760 M60 350 H590 M360 350 V480"/></g>';
  s += '<g opacity="' + op("stay") + '"><rect x="600" y="360" width="150" height="110" fill="rgba(46,157,91,.16)" stroke="#2e9d5b" stroke-width="2.5" stroke-dasharray="3 4"/>' +
       '<text x="675" y="405" font-family="Arial" font-size="13" font-weight="bold" fill="#1f6b3f" text-anchor="middle">CORRIDOR</text><text x="675" y="423" font-family="Arial" font-size="12" fill="#1f6b3f" text-anchor="middle">Stays · protect</text>';
  s += '<g stroke="#b7791f" stroke-width="4" stroke-dasharray="10 6"><path d="M200 50 V170 M200 170 H330 M620 240 V350 M660 350 V460"/></g>';
  s += '<g stroke="#1b1d1f" stroke-width="2" fill="#fff"><rect x="250" y="474" width="40" height="9"/><rect x="56" y="200" width="9" height="40"/><rect x="560" y="236" width="30" height="9"/></g>';
  s += '<g opacity="' + op("stay") + '">';
  [[150,120],[330,120],[150,270],[330,270],[600,130],[700,130],[420,420],[250,420]].forEach(([x,y]) => s += '<rect x="' + (x-9) + '" y="' + (y-9) + '" width="18" height="18" fill="#fff" stroke="#2e9d5b" stroke-width="3"/>');
  s += '</g>';
  [[240,120],[240,270],[420,190],[650,130],[160,410],[650,180]].forEach(([x,y]) => s += '<circle cx="' + x + '" cy="' + y + '" r="11" fill="#fff" stroke="#8b5cc7" stroke-width="2.5" stroke-dasharray="4 3"/><path d="M' + (x-5) + ' ' + y + ' H' + (x+5) + ' M' + x + ' ' + (y-5) + ' V' + (y+5) + '" stroke="#8b5cc7" stroke-width="2"/>');
  [[110,80],[460,320],[540,300],[720,320]].forEach(([x,y]) => s += '<path d="M' + (x-6) + ' ' + (y-6) + ' L' + (x+6) + ' ' + (y+6) + ' M' + (x+6) + ' ' + (y-6) + ' L' + (x-6) + ' ' + (y+6) + '" stroke="#ce0017" stroke-width="3"/>');
  s += '<g font-family="Arial" font-size="14" font-weight="bold" fill="#1b1d1f" text-anchor="middle">' +
   '<text x="280" y="215" font-weight="normal">Carpet &amp; pad</text>' +
   '<text x="630" y="150">HIGH-LIMIT ROOM</text><text x="630" y="186" font-weight="normal">Carpet tile · 1,240 SF</text>' +
   '<text x="560" y="318" font-size="12">RESTROOMS</text><text x="200" y="470">TILE LOUNGE</text><text x="430" y="470" font-size="12">BAR BACK</text></g>';
  // AI overlays
  if (layers.ai) {
    const ov = (a, shape) => {
      if (!a) return "";
      const done = a.st !== "pending";
      const stroke = done ? "#1f6b3f" : "#7c3aed", fill = done ? "rgba(46,157,91,.28)" : "rgba(124,58,237,.12)";
      return '<g class="aiov" data-done="' + done + '">' + shape(stroke, fill, done) + '</g>';
    };
    const lab = (a, x, y, done) => {
      const t = a.name + " " + q(a) + (done ? " ✓" : "");
      const w = t.length * 7.4 + 16;
      return '<rect x="' + (x - w/2) + '" y="' + (y - 13) + '" width="' + w + '" height="24" rx="12" fill="' + (done ? "#1f6b3f" : "#7c3aed") + '"/>' +
        '<text x="' + x + '" y="' + (y + 4) + '" font-family="Arial" font-size="13" font-weight="bold" text-anchor="middle" fill="#fff">' + t + '</text>';
    };
    const byId = id => AI.find(a => a.id === id);
    const box = (x, y, w, h) => (stroke, fill, done) => '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" fill="' + fill + '" stroke="' + stroke + '" stroke-width="3"' + (done ? "" : ' stroke-dasharray="8 5"') + '/>';
    // ceiling grid over casino floor
    let a = byId(7); s += ov(a, (st, f, d) => box(506, 56, 248, 178)(st, f, d) + lab(a, 620, 118, d));
    // drywall along partitions
    a = byId(6); s += ov(a, (st, f, d) => '<g stroke="' + st + '" stroke-width="9" opacity="' + (d ? .85 : .55) + '"' + (d ? "" : ' stroke-dasharray="12 7"') + '><path d="M66 56 H494 M66 56 V344"/></g>' + lab(a, 300, 92, d));
    // carpet & pad accepted overlay label
    a = byId(1); s += ov(a, (st, f, d) => lab(a, 195, 268, d));
    // doors count markers
    a = byId(8); s += ov(a, (st, f, d) => '<g fill="none" stroke="' + st + '" stroke-width="3"' + (d ? "" : ' stroke-dasharray="5 3"') + '><rect x="244" y="468" width="52" height="21" rx="4"/><rect x="50" y="194" width="21" height="52" rx="4"/><rect x="554" y="230" width="42" height="21" rx="4"/></g>' + lab(a, 215, 380, d));
    // toilets
    a = byId(9); s += ov(a, (st, f, d) => box(506, 246, 248, 98)(st, f, d) + lab(a, 630, 300, d));
  }
  s += '<g font-family="Arial" font-size="12" fill="#5f656b"><rect x="608" y="486" width="186" height="62" fill="#fff" stroke="#999"/><text x="618" y="504" font-weight="bold" fill="#1b1d1f">A-201 · DEMO PLAN</text><text x="618" y="521">Casino Room Gut · Level 2</text><text x="618" y="538">Scale: 1/8" = 1\'-0" · Rev 2</text></g>';
  s += '<g stroke="#5f656b" stroke-width="1.5"><line x1="60" y1="510" x2="500" y2="510"/><line x1="60" y1="503" x2="60" y2="517"/><line x1="500" y1="503" x2="500" y2="517"/></g><text x="280" y="530" font-family="Arial" font-size="12" fill="#5f656b" text-anchor="middle">42\'-0"</text>';
  $("#plan").innerHTML = s;
}

renderInvites(); renderLog(); // ---- Sample bid model: quantities, debris, costs and proposal all come from here, so every screen agrees ----
const RATE = 112, HAUL = 685, HAUL_T = 7, MARGIN = 0.268, FLOOR_SF = 6060;
const FIXED_COSTS = [["Equipment", "skid steer 6 d, 2 lifts 8 d, breaker", 14420], ["Permits, protection, dust control", "casino night rules", 15350], ["After-hours / night shift premium", "9 nights", 11174]];
// ai: tied to an AI suggestion (counts only once a person accepts it); ceil: the missing-scope ceiling line
const LINES = [
 {key:"carpet", ai:1, label:"Carpet & pad", scope:"soft", mat:"Carpet & pad", tons:3.8, disp:267, hrs:90},
 {key:"ctile", label:"Carpet tile, high-limit", scope:"soft", qty:1240, unit:"SF", mat:"Carpet tile", tons:1.0, disp:69, hrs:28},
 {key:"wall", ai:6, label:"Vinyl wallcovering", scope:"soft", mat:"Vinyl wallcovering", tons:0.9, disp:63, hrs:22},
 {key:"ceil", ceil:true, label:"Acoustical ceiling & grid", scope:"sel", qty:5610, unit:"SF", mat:"Ceiling tile & grid", tons:5.6, disp:392, hrs:48},
 {key:"soffit", ai:7, label:"GWB soffits & bulkheads", scope:"sel", mat:"GWB soffits", tons:2.4, disp:168, hrs:18},
 {key:"part", ai:2, label:"Partitions (metal stud + GWB)", scope:"sel", mat:"Drywall (GWB)", tons:14.7, disp:1029, hrs:80},
 {key:"studs", ai:2, noQt:true, label:"Metal studs", scope:"sel", mat:"Metal studs & misc. steel", tons:3.6, disp:-648, hrs:0},
 {key:"doors", ai:8, label:"Doors & frames", scope:"sel", mat:"Doors & frames", tons:0.9, disp:63, hrs:20},
 {key:"tparts", ai:9, label:"Toilet partitions", scope:"sel", mat:"Toilet partitions", tons:0.6, disp:42, hrs:8},
 {key:"lights", label:"Light fixtures", salvage:true, scope:"sel", qty:46, unit:"EA", noDebris:true, tons:0, disp:0, hrs:40},
 {key:"plumb", label:"Plumbing fixtures", scope:"sel", qty:11, unit:"EA", mat:"Plumbing fixtures", tons:0.8, disp:56, hrs:24},
 {key:"tile", ai:4, label:"Tile floor & mortar bed", scope:"hard", mat:"Ceramic tile & mortar", tons:13.1, disp:917, hrs:70},
 {key:"conc", ai:5, label:"Concrete housekeeping pads", scope:"hard", mat:"Concrete pads", tons:18.9, disp:1134, hrs:86}
];
const SCOPE_NAME = {sel:"Selective", soft:"Soft", hard:"Hard"};
const money = n => (n < 0 ? "−$" : "$") + Math.abs(Math.round(n)).toLocaleString("en-US");
const num = n => Math.round(n).toLocaleString("en-US");
const qn = n => (Math.round(n * 100) / 100).toLocaleString("en-US", {maximumFractionDigits: 2});
function lineState(l){
  if (l.ai) { const a = AI.find(x => x.id === l.ai); return {inc: a.st !== "pending", f: a.qty / a.orig, qty: a.qty, unit: a.unit, pending: a.st === "pending", fixed: a.st === "fixed"}; }
  if (l.ceil) return {inc: warnState === "added", f: 1, qty: l.qty, unit: l.unit, added: true};
  return {inc: true, f: 1, qty: l.qty, unit: l.unit};
}
function computeBid(){
  let tons = 0, disp = 0; const hrs = {sel:0, soft:0, hard:0};
  LINES.forEach(l => { const st = lineState(l); if (!st.inc) return; tons += l.tons * st.f; disp += l.disp * st.f; hrs[l.scope] += l.hrs * st.f; });
  tons = Math.round(tons * 10) / 10; disp = Math.round(disp);
  Object.keys(hrs).forEach(k => hrs[k] = Math.round(hrs[k]));
  const hauls = Math.ceil(tons / HAUL_T), haulCost = hauls * HAUL;
  const labor = {sel: hrs.sel * RATE, soft: hrs.soft * RATE, hard: hrs.hard * RATE};
  const fixed = FIXED_COSTS.reduce((t, c) => t + c[2], 0);
  const direct = labor.sel + labor.soft + labor.hard + haulCost + disp + fixed;
  const oh = Math.round(direct * 0.12), cont = Math.round((direct + oh) * 0.05);
  const bid = Math.round((direct + oh + cont) / (1 - MARGIN) / 100) * 100, profit = bid - direct - oh - cont;
  return {tons, disp, hrs, hours: hrs.sel + hrs.soft + hrs.hard, hauls, haulCost, labor, direct, oh, cont, bid, profit, margin: (profit / bid * 100).toFixed(1)};
}
function qtyText(qty, unit){ return qn(qty) + " " + unit; }
function renderTotals(){
  const T = computeBid();
  // quantities (takeoff)
  $("#qtBody").innerHTML = LINES.filter(l => !l.noQt).map(l => {
    const st = lineState(l);
    if (l.ceil && !st.inc) return "";
    const sw = l.salvage ? '<i class="sw sel"></i>' : '<i class="sw ' + l.scope + '"></i>';
    const tag = st.pending ? ' <span class="tag amber">AI · needs OK · not in bid</span>' : st.fixed ? ' <span class="tag green">Fixed</span>' : (l.ceil ? ' <span class="tag green">Added</span>' : '');
    return '<tr' + (st.pending ? ' class="pendrow"' : '') + '><td>' + sw + l.label + (l.salvage ? ' <i class="mk salvage"></i>' : '') + tag + '</td><td>' + (l.salvage ? "Salvage" : SCOPE_NAME[l.scope]) + '</td><td class="r">' + qtyText(st.qty, st.unit) + '</td></tr>';
  }).join("") + '<tr><td><i class="mk keep"></i>Structural columns</td><td>Keep</td><td class="r">8 EA</td></tr>';
  // debris by material (estimate)
  $("#debrisBody").innerHTML = LINES.filter(l => !l.noDebris).map(l => {
    const st = lineState(l); if (!st.inc) return "";
    const d = l.disp * st.f;
    return '<tr><td>' + l.mat + (l.ceil ? ' <span class="tag green">Added</span>' : '') + '</td><td class="r">' + qtyText(st.qty, st.unit) + '</td><td class="r">' + (Math.round(l.tons * st.f * 10) / 10).toFixed(1) + '</td><td class="r' + (d < 0 ? ' cr' : '') + '">' + (d < 0 ? money(d) + ' credit' : money(d)) + '</td></tr>';
  }).join("");
  // cost build-up (estimate)
  const row = (label, detail, cost, cls) => '<tr' + (cls ? ' class="' + cls + '"' : '') + '><td>' + label + '<span class="det">' + detail + '</span></td><td class="r dcol">' + detail + '</td><td class="r">' + cost + '</td></tr>';
  $("#costBody").innerHTML =
    row("Labor · selective interior", T.hrs.sel + " h", money(T.labor.sel)) +
    row("Labor · soft demo", T.hrs.soft + " h", money(T.labor.soft)) +
    row("Labor · hard demo", T.hrs.hard + " h", money(T.labor.hard)) +
    row("Dumpsters &amp; haul", T.hauls + " × 40 yd", money(T.haulCost)) +
    row("Disposal fees (net of recycling)", T.tons.toFixed(1) + " t", money(T.disp)) +
    FIXED_COSTS.map(c => row(c[0], c[1], money(c[2]))).join("") +
    '<tr class="hazrow"><td>Hazmat · floor mastic <span class="tag amber">Flagged</span><span class="det">excluded</span></td><td class="r dcol">excluded</td><td class="r">$0</td></tr>';
  // proposal included list
  const S = k => { const l = LINES.find(x => x.key === k); return Object.assign({l}, lineState(l)); };
  const inc = [];
  const carpet = S("carpet"), ctile = S("ctile");
  inc.push(carpet.inc ? "Remove carpet, pad and carpet tile (" + qn(carpet.qty + ctile.qty) + " SF)" : "Remove carpet tile (" + qn(ctile.qty) + " SF)");
  if (S("ceil").inc) inc.push("Remove acoustical ceilings and grid (5,610 SF)");
  if (S("wall").inc) inc.push("Remove vinyl wallcovering (" + qn(S("wall").qty) + " SF)");
  if (S("soffit").inc) inc.push("Remove GWB soffits and bulkheads (" + qn(S("soffit").qty) + " SF)");
  const part = S("part"), doors = S("doors");
  if (part.inc && doors.inc) inc.push("Remove partitions, doors and frames (" + qn(part.qty) + " LF, " + qn(doors.qty) + " EA)");
  else if (part.inc) inc.push("Remove partitions (" + qn(part.qty) + " LF)");
  else if (doors.inc) inc.push("Remove doors and frames (" + qn(doors.qty) + " EA)");
  const tile = S("tile"), conc = S("conc");
  if (tile.inc) inc.push("Remove tile floors and mortar bed (" + qn(tile.qty) + " SF)");
  if (conc.inc) inc.push("Remove concrete housekeeping pads (" + qn(conc.qty) + " SF)");
  if (S("tparts").inc) inc.push("Remove toilet partitions (" + qn(S("tparts").qty) + " EA)");
  inc.push("Remove plumbing fixtures; cap lines at slab");
  inc.push("Carefully remove and turn over 46 light fixtures and 6 chandeliers for owner salvage");
  inc.push("Dust walls, floor protection, and debris haul-off (" + T.hauls + " loads)");
  inc.push("Night work as required by casino operations");
  $("#inclList").innerHTML = inc.map(t => "<li>" + t + "</li>").join("");
  // every total on every screen
  const V = {tons1: T.tons.toFixed(1) + " tons", tonsT: T.tons.toFixed(1) + " t", hauls: String(T.hauls), hours: String(T.hours), bid: money(T.bid), marginK: T.margin + "%",
    tons: T.tons.toFixed(1), disp: money(T.disp), direct: money(T.direct), oh: money(T.oh), cont: money(T.cont), profit: money(T.profit),
    margin1: "margin " + T.margin + "%", margin2: "margin " + T.margin + "%", bid2: money(T.bid), persf: "$" + (T.bid / FLOOR_SF).toFixed(2), bid3: money(T.bid)};
  $$("[data-t]").forEach(e => { if (V[e.dataset.t] != null) e.textContent = V[e.dataset.t]; });
  LOG[0][2] = money(T.bid); renderLog();
  window.__bid = T;
}

// ---- sample takeoff note, pass with undo ----
document.addEventListener("click", e => {
  const st = e.target.closest("[data-start]");
  if (st) { const id = +st.dataset.start; sampleJob = id === 1 ? null : id; renderSampleNote(); }
  const p = e.target.closest("[data-pass]");
  if (p) { passed.add(+p.dataset.pass); renderInvites(); }
  const u = e.target.closest("[data-unpass]");
  if (u) { passed.delete(+u.dataset.unpass); renderInvites(); }
});
function renderSampleNote(){
  const n = $("#sampleNote"), i = INVITES.find(x => x.id === sampleJob);
  n.hidden = !i;
  if (i) n.innerHTML = '<b>Sample takeoff for ' + esc(i.job) + '.</b> This demo uses the Casino Room Gut plans and numbers. <button type="button" class="linklike" id="sampleClear">Hide note</button>';
}
document.addEventListener("click", e => { if (e.target.closest("#sampleClear")) { sampleJob = null; renderSampleNote(); } });

// ---- demo panels: forward settings, compare addendum, download PDF, export ----
let lastFocus = null;
function openSheet(title, html){
  lastFocus = document.activeElement;
  $("#sheetTitle").textContent = title; $("#sheetBody").innerHTML = html;
  $("#sheet").hidden = false; document.body.classList.add("sheet-open"); $("#sheetClose").focus();
}
function closeSheet(){ $("#sheet").hidden = true; document.body.classList.remove("sheet-open"); if (lastFocus) lastFocus.focus(); }
$("#sheetClose").onclick = closeSheet;
$("#sheet").addEventListener("click", e => { if (e.target.id === "sheet") closeSheet(); if (e.target.closest("[data-print]")) { closeSheet(); setTimeout(() => window.print(), 50); } });
document.addEventListener("keydown", e => { if (e.key === "Escape" && !$("#sheet").hidden) closeSheet(); });
$("#fwdBtn").onclick = () => openSheet("Forward settings", '<p>Forward bid invites from BuildingConnected, PlanHub or general contractor emails to this address. They show up in the Bid inbox, sorted into Chase, Maybe or Pass.</p>' +
  '<div class="fwdaddr"><span class="small muted">Sample forwarding address</span><b>bids@demo-contractor.example</b></div>' +
  '<ul class="fwdlist"><li><b>BuildingConnected</b> <span class="tag green">Forwarding</span></li><li><b>GC emails</b> <span class="tag green">Forwarding</span></li><li><b>PlanHub</b> <span class="tag gray">Not set up</span></li></ul>' +
  '<p class="small muted">Demo only. This address is sample data and does not receive mail.</p>');
$("#cmpBtn").onclick = () => {
  const rows = [["Partitions", "612 LF", "668 LF", "+56 LF"], ["Doors &amp; frames", "14 EA", "16 EA", "+2 EA"], ["Tile floor", "1,380 SF", "1,380 SF", "No change"], ["Night shifts", "9", "10", "+1 night"], ["Bid due", "Tue Dec 22, 2 PM", "Wed Dec 23, 2 PM", "+1 day"]];
  openSheet("Compare addendum", '<p class="small muted">Sheet A-201 · current bid (Rev 2 + Addendum 1) vs Addendum 2 (sample, received Thu Dec 17)</p>' +
    '<table class="cmp"><thead><tr><th>Item</th><th>Current</th><th>Addendum 2</th></tr></thead><tbody>' +
    rows.map(r => '<tr' + (r[3] === "No change" ? '' : ' class="chg"') + '><td>' + r[0] + '<span class="cmpd">' + r[3] + '</span></td><td>' + r[1] + '</td><td><b>' + r[2] + '</b></td></tr>').join("") + '</tbody></table>' +
    '<div class="impact"><span>Estimated price impact</span><b>+$3,800</b><span class="small">about +2.4% · more partitions, 2 doors, 1 extra night</span></div>' +
    '<p class="small muted">Preview only. The addendum is not applied to the bid in this demo.</p>');
};
$("#pdfBtn").onclick = () => openSheet("Download PDF", '<p>This opens your device\'s print screen, where you can save the client copy of the proposal as a PDF. Margin and costs are not included.</p><button type="button" class="btn primary wide" data-print="1">Print or save as PDF</button><p class="small muted">Demo only. Nothing is sent.</p>');
$("#expBtn").onclick = () => openSheet("Export bid log", '<p>In the real tool this downloads the bid log as a spreadsheet: job, GC, amount, result and date for all 24 bids.</p><button type="button" class="btn primary wide" data-print="1">Print the bid log instead</button><p class="small muted">Demo only. Nothing is downloaded.</p>');

renderPins(); renderAI(); renderWarn(); route();



/* ---- Bid Desk preview feature layer (local only; sample data) ---- */
(function(){
  const K = {role:"biddesk_role", packages:"biddesk_packages", templates:"biddesk_templates", active:"biddesk_active_bid"};
  const MAX_FILE = 20 * 1024 * 1024, MAX_JSON = 5 * 1024 * 1024;
  const OK_EXT = /\.(pdf|dwg|dxf|png|jpe?g|gif|webp|heic|heif|tif{1,2})$/i;
  const TRADES = [
    {id:"demo", name:"Demolition / Abatement", blurb:"Interior gut, selective demo, debris and haul lines.", items:["Soft demo","Selective demo","Debris haul-off","Hazmat exclusion note"]},
    {id:"drywall", name:"Interior Drywall", blurb:"Partitions, ceilings, soffits and finish levels.", items:["Metal stud partitions","GWB hang and finish","Soffits and bulkheads","Ceiling grid"]},
    {id:"roofing", name:"Roofing", blurb:"Tear-off, underlayment, membrane and flashing.", items:["Tear-off","Underlayment","Membrane or shingles","Flashing and penetrations"]},
    {id:"concrete", name:"Concrete", blurb:"Slabs, pads, footings and sawcut removal.", items:["Slab on grade","Housekeeping pads","Footings","Sawcut and removal"]},
    {id:"flooring", name:"Flooring", blurb:"Carpet, tile, resilient and floor prep.", items:["Carpet and pad","Tile","Resilient flooring","Floor prep"]},
    {id:"painting", name:"Painting", blurb:"Walls, ceilings, trim and coatings.", items:["Walls","Ceilings","Trim and doors","Specialty coatings"]}
  ];
  let role = "staff", fileDB = null, fileUrls = [], toastTimer = 0;

  function lsGet(k, fallback){
    try { const v = localStorage.getItem(k); return v == null ? fallback : JSON.parse(v); }
    catch(e){ return fallback; }
  }
  function lsSet(k, v){
    try { localStorage.setItem(k, JSON.stringify(v)); return true; }
    catch(e){ return false; }
  }
  function lsDel(k){ try { localStorage.removeItem(k); } catch(e){} }

  function toast(text, bad){
    let t = document.getElementById("bdToast");
    if (!t){
      t = document.createElement("div");
      t.id = "bdToast"; t.className = "bd-toast"; t.setAttribute("role","status"); t.setAttribute("aria-live","polite");
      document.body.appendChild(t);
    }
    t.textContent = text;
    t.classList.toggle("bad", !!bad);
    t.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { t.hidden = true; }, 4200);
  }

  function cleanStr(v, max){
    return String(v == null ? "" : v).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, "").slice(0, max || 240);
  }
  function safeName(name){
    return cleanStr(name || "download", 80).replace(/[\\/:*?"<>|]+/g, "-").replace(/\s+/g, " ").trim() || "download";
  }
  function downloadBlob(blob, filename){
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = safeName(filename);
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1500);
  }
  function csvCell(v){
    let s = String(v == null ? "" : v);
    // Plain numbers (negatives, $ amounts, percents, "credit" amounts) are not formulas; leave them readable.
    // Leading whitespace and invisible/format characters are skipped before looking for a formula start.
    const LEAD = "[\\s\\u00a0\\u200b-\\u200f\\u202a-\\u202e\\u2060-\\u206f\\ufeff]*";
    const plainNumber = new RegExp("^" + LEAD + "-?\\$?\\d[\\d,]*(\\.\\d+)?%?(\\s+credit)?" + LEAD + "$", "i").test(s);
    if (!plainNumber && new RegExp("^" + LEAD + "[=+\\-@]").test(s)) s = "'" + s;
    if (/[",\n\r]/.test(s)) s = '"' + s.replace(/"/g, '""') + '"';
    return s;
  }
  function hashName(){ return (location.hash || "").slice(1); }
  function currentBidId(){
    if (hashName() === "newbid") return null; // a new bid has no saved files yet
    if (sampleJob) return sampleJob;
    return selected || 1;
  }
  // NOTE-8: remember the open bid so a reload stays on it.
  let resetting = false;
  function rememberBid(){
    if (resetting || hashName() === "newbid") return;
    const id = currentBidId();
    if (id == null) return;
    if (!INVITES.some(i => String(i.id) === String(id))) return;
    if (String(id) === "1") lsDel(K.active); // bid 1 is the default, so nothing needs storing
    else lsSet(K.active, id);
  }
  function restoreBid(){
    const id = lsGet(K.active, null);
    if (id == null) return;
    const found = INVITES.find(i => String(i.id) === String(id));
    if (!found){ lsDel(K.active); return; }
    selected = found.id;
    sampleJob = Number(found.id) === 1 ? null : found.id;
  }
  function findInvite(id){
    return INVITES.find(x => String(x.id) === String(id)) || INVITES[0];
  }

  let idbBlocked = false, idbNoted = false;
  const STORAGE_MSG = "Browser storage is blocked — saved files aren't available in this session.";
  function noteStorageBlocked(){
    idbBlocked = true;
    if (!idbNoted){ idbNoted = true; toast(STORAGE_MSG, true); }
  }
  function openFileDB(){
    return new Promise(resolve => {
      let idb = null;
      try { idb = window.indexedDB; } catch(e){ noteStorageBlocked(); fileDB = null; resolve(null); return; }
      if (!idb){ fileDB = null; resolve(null); return; }
      try {
        const req = idb.open("biddesk_files", 1);
        req.onblocked = () => { noteStorageBlocked(); fileDB = null; resolve(null); };
        req.onupgradeneeded = () => {
          const db = req.result;
          if (!db.objectStoreNames.contains("files")){
            const st = db.createObjectStore("files", {keyPath:"id", autoIncrement:true});
            st.createIndex("bidId", "bidId", {unique:false});
          }
        };
        req.onsuccess = () => { fileDB = req.result; resolve(fileDB); };
        req.onerror = () => { noteStorageBlocked(); fileDB = null; resolve(null); };
      } catch(e){ noteStorageBlocked(); fileDB = null; resolve(null); }
    });
  }
  function idbReq(req){
    return new Promise((resolve, reject) => {
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => { try { req.error && req.error.name; } catch(e){} reject(new Error(STORAGE_MSG)); };
    });
  }
  // NOTE-9: trust the file's header bytes, not its name or browser MIME type.
  function sniffFile(buf, name){
    const u = new Uint8Array(buf, 0, Math.min(buf.byteLength, 1024));
    const at = (off, arr) => arr.every((b, k) => u[off + k] === b);
    const str = (off, len) => String.fromCharCode(...u.slice(off, off + len));
    if (u.length >= 8 && at(0, [0x89,0x50,0x4E,0x47,0x0D,0x0A,0x1A,0x0A])) return "image/png";
    if (u.length >= 3 && at(0, [0xFF,0xD8,0xFF])) return "image/jpeg";
    if (u.length >= 5 && at(0, [0x25,0x50,0x44,0x46,0x2D])) return "application/pdf";
    if (u.length >= 6 && (str(0, 6) === "GIF87a" || str(0, 6) === "GIF89a")) return "image/gif";
    if (u.length >= 12 && str(0, 4) === "RIFF" && str(8, 4) === "WEBP") return "image/webp";
    // Other plan formats the upload box already accepts, checked by their own signatures.
    if (u.length >= 4 && (at(0, [0x49,0x49,0x2A,0x00]) || at(0, [0x4D,0x4D,0x00,0x2A]))) return "image/tiff";
    if (u.length >= 12 && str(4, 4) === "ftyp" && /^(heic|heix|hevc|hevx|heim|heis|mif1|msf1)$/.test(str(8, 4))) return "image/heic";
    if (u.length >= 6 && /^AC10\d\d$/.test(str(0, 6))) return "application/acad";
    if (u.length >= 22 && str(0, 22) === "AutoCAD Binary DXF\r\n\x1a\x00") return "application/dxf";
    if (/\.dxf$/i.test(name || "")){
      // ASCII DXF: must start like a DXF and must not carry HTML/script markup anywhere.
      let t = "";
      try { t = new TextDecoder("latin1").decode(buf); } catch(e){ t = ""; }
      const markup = /<\s*script|<!doctype|<\s*html|<\s*svg|<\s*iframe|<\s*img\b|javascript\s*:|onerror\s*=|onload\s*=/i;
      if (!/^\s*</.test(t) && /^[\s\d]*SECTION/.test(t) && !markup.test(t)) return "application/dxf";
    }
    return null;
  }
  async function saveFile(bidId, file){
    if (!file) throw new Error("No file");
    if (file.size > MAX_FILE) throw new Error("File is over 20 MB.");
    const name = file.name || "upload";
    const type = file.type || "";
    const okType = OK_EXT.test(name) || /^image\//.test(type) || type === "application/pdf";
    if (!okType) throw new Error("Use a PDF, image, DWG or DXF file.");
    if (bidId == null) throw new Error("Save or open a bid first to attach plans and photos.");
    let buf;
    try { buf = await file.arrayBuffer(); } catch(e){ throw new Error("Could not read that file."); }
    const real = sniffFile(buf, name);
    if (!real) throw new Error("\u201c" + cleanStr(name, 80) + "\u201d is not a real PDF or image file (its contents don't match). It was not saved.");
    if (!fileDB) await openFileDB();
    if (!fileDB) throw new Error(idbBlocked ? STORAGE_MSG : "File storage is not available in this browser.");
    const rec = {bidId: String(bidId), name: cleanStr(name, 180), type: real, size: file.size, ts: Date.now(), data: buf};
    const tx = fileDB.transaction("files", "readwrite");
    const id = await idbReq(tx.objectStore("files").add(rec));
    rec.id = id;
    return rec;
  }
  async function getFilesForBid(bidId){
    if (bidId == null) return [];
    if (!fileDB) await openFileDB();
    if (!fileDB) return [];
    try {
      const tx = fileDB.transaction("files", "readonly");
      const idx = tx.objectStore("files").index("bidId");
      const rows = await idbReq(idx.getAll(String(bidId)));
      return rows || [];
    } catch(e){ return []; }
  }
  async function deleteFile(id){
    if (!fileDB) return;
    const tx = fileDB.transaction("files", "readwrite");
    await idbReq(tx.objectStore("files").delete(id));
  }
  async function clearFiles(){
    if (!fileDB) await openFileDB();
    if (!fileDB) return;
    const tx = fileDB.transaction("files", "readwrite");
    await idbReq(tx.objectStore("files").clear());
  }

  function revokeFileUrls(){
    fileUrls.forEach(u => URL.revokeObjectURL(u));
    fileUrls = [];
  }
  function fileBlob(rec){
    const data = rec.data;
    if (data instanceof Blob) return data;
    return new Blob([data], {type: rec.type || "application/octet-stream"});
  }

  async function renderFilePanels(){
    const hosts = [$("#s-takeoff"), $("#s-upload")].filter(Boolean);
    const bidId = currentBidId();
    let files = [];
    try { files = await getFilesForBid(bidId); } catch(e){ files = []; }
    revokeFileUrls();
    hosts.forEach(host => {
      let panel = host.querySelector(".bd-files");
      if (!panel){
        panel = document.createElement("div");
        panel.className = "card bd-files";
        host.appendChild(panel);
      }
      if (bidId == null){
        panel.innerHTML = '<h3>Saved plans &amp; photos</h3><p class="small muted bd-newbid-empty">Save or open a bid first to attach plans and photos.</p>';
        return;
      }
      const cards = files.map(f => {
        const blob = fileBlob(f);
        const url = URL.createObjectURL(blob);
        fileUrls.push(url);
        const img = /^image\//.test(f.type) || /\.(png|jpe?g|gif|webp)$/i.test(f.name);
        return '<article class="file-card">' +
          (img ? '<img alt="" src="' + url + '">' : '<div class="ficon pdf">FILE</div>') +
          '<b class="fname">' + esc(f.name) + '</b>' +
          '<span class="small muted">' + esc(fmtSize(f.size || 0)) + '</span>' +
          '<a class="btn" href="' + url + '" download="' + esc(safeName(f.name)) + '">Download</a>' +
          '<button type="button" class="btn" data-rmfile="' + f.id + '">Remove</button>' +
          '</article>';
      }).join("") || '<p class="small muted">No saved plans or photos for this bid yet.</p>';
      panel.innerHTML = '<h3>Saved plans &amp; photos</h3><p class="small muted">Stored on this device for the preview only.</p>' +
        '<label class="btn bd-upload">Upload plan or photo<input type="file" class="bd-file-input" accept=".pdf,.dwg,.dxf,application/pdf,image/*" hidden></label>' +
        '<div class="file-grid">' + cards + '</div>';
    });
  }

  function estimateRows(){
    const T = computeBid();
    const rows = [["Line","Detail","Amount"]];
    LINES.forEach(l => {
      const st = lineState(l);
      if (!st.inc) return;
      rows.push([l.label, qtyText(st.qty, st.unit), ""]);
    });
    rows.push(["Labor selective interior", T.hrs.sel + " h", T.labor.sel]);
    rows.push(["Labor soft demo", T.hrs.soft + " h", T.labor.soft]);
    rows.push(["Labor hard demo", T.hrs.hard + " h", T.labor.hard]);
    rows.push(["Dumpsters and haul", T.hauls + " loads", T.haulCost]);
    rows.push(["Disposal fees", T.tons.toFixed(1) + " t", T.disp]);
    FIXED_COSTS.forEach(c => rows.push([c[0], c[1], c[2]]));
    rows.push(["Direct cost", "", T.direct]);
    rows.push(["Overhead 12%", "", T.oh]);
    rows.push(["Contingency 5%", "", T.cont]);
    rows.push(["Profit and markup", "", T.profit]);
    rows.push(["Bid price", "margin " + T.margin + "%", T.bid]);
    return {T, rows};
  }
  function clientExportBlocked(){
    if (role !== "client") return false;
    toast("Switch to Staff view to export internal data.", true);
    return true;
  }
  const PKG_NOTE = " The package includes invite details and file names only, not the plan files themselves.";
  function exportEstimateCSV(bidId){
    if (clientExportBlocked()) return;
    const inv = findInvite(bidId || currentBidId());
    const {rows} = estimateRows();
    const csv = rows.map(r => r.map(csvCell).join(",")).join("\r\n") + "\r\n";
    downloadBlob(new Blob([csv], {type:"text/csv"}), "biddesk-estimate-" + safeName(inv.job) + ".csv");
    toast("Estimate CSV downloaded.");
  }
  function exportLogCSV(){
    const rows = [["Job","GC","Amount","Result","Date"]].concat(LOG.map(r => r.slice()));
    const csv = rows.map(r => r.map(csvCell).join(",")).join("\r\n") + "\r\n";
    downloadBlob(new Blob([csv], {type:"text/csv"}), "biddesk-log.csv");
    toast("Bid log CSV downloaded.");
  }
  async function exportBidPackage(bidId){
    if (clientExportBlocked()) return;
    const inv = findInvite(bidId || currentBidId());
    let files = [];
    try { files = await getFilesForBid(inv.id); } catch(e){ files = []; }
    const {T, rows} = estimateRows();
    const pack = {
      type: "biddesk-package",
      version: 1,
      exportedAt: new Date().toISOString(),
      invite: {id: inv.id, job: inv.job, gc: inv.gc, src: inv.src, loc: inv.loc, size: inv.size, due: inv.due, week: !!inv.week, score: inv.score, v: inv.v, walk: inv.walk, why: inv.why, trade: inv.trade || ""},
      estimate: {lines: rows, totals: {bid: T.bid, direct: T.direct, margin: T.margin, tons: T.tons, hours: T.hours}},
      proposal: {project: inv.job, preparedFor: inv.gc, total: T.bid},
      files: files.map(f => ({name: f.name, type: f.type, size: f.size, ts: f.ts}))
    };
    downloadBlob(new Blob([JSON.stringify(pack, null, 2)], {type:"application/json"}), "biddesk-package-" + safeName(inv.job) + ".json");
    toast("Bid package downloaded." + PKG_NOTE);
  }

  function normalizeInvite(raw){
    if (!raw || typeof raw !== "object" || Array.isArray(raw)) return null;
    const job = cleanStr(raw.job || raw.title || raw.project, 160).trim();
    if (!job) return null;
    const v = ["chase","maybe","pass"].includes(raw.v) ? raw.v : "maybe";
    const src = raw.src === "gc" ? "gc" : "bc";
    let score = Number(raw.score);
    if (!isFinite(score)) score = 50;
    score = Math.max(0, Math.min(100, Math.round(score)));
    return {
      job, gc: cleanStr(raw.gc || raw.company || "Sample GC", 120),
      src, loc: cleanStr(raw.loc || raw.location || "Sample location", 120),
      size: cleanStr(raw.size || "—", 40),
      due: cleanStr(raw.due || "Not set", 60),
      week: !!raw.week, score, v,
      walk: cleanStr(raw.walk || "None scheduled", 80),
      why: cleanStr(raw.why || "Imported preview package.", 400),
      trade: cleanStr(raw.trade || "", 60),
      imported: true
    };
  }
  function nextId(){
    return INVITES.reduce((m, i) => Math.max(m, Number(i.id) || 0), 0) + 1;
  }
  const SAVE_FAIL = "Could not save — browser storage is blocked or full.";
  function persistPackages(){
    return lsSet(K.packages, INVITES.filter(i => i.imported));
  }
  function pkgKey(i){
    const n = v => String(v == null ? "" : v).trim().toLowerCase().replace(/\s+/g, " ");
    return n(i.job) + "|" + n(i.gc) + "|" + n(i.due);
  }
  function addInvite(inv){
    inv.id = nextId();
    INVITES.push(inv);
    selected = inv.id;
    sampleJob = inv.id; // a newly added bid (import or template draft) becomes the open bid
    const saved = persistPackages();
    updateCounts();
    renderInvites();
    inv.saved = saved;
    return inv;
  }
  function updateCounts(){
    const n = {all: INVITES.length, chase: 0, maybe: 0, pass: 0};
    INVITES.forEach(i => { if (n[i.v] != null) n[i.v]++; });
    $$("#filters .fchip").forEach(c => {
      const b = c.querySelector("b");
      if (b && n[c.dataset.f] != null) b.textContent = n[c.dataset.f];
    });
  }
  function hydratePackages(){
    const saved = lsGet(K.packages, []);
    if (!Array.isArray(saved)) return;
    saved.forEach(raw => {
      const inv = normalizeInvite(raw);
      if (!inv) return;
      inv.id = nextId();
      if (raw && raw.fromPackage){
        inv.fromPackage = true;
        if (raw.pkgId != null) inv.pkgId = cleanStr(raw.pkgId, 60);
      }
      if (raw && raw.fromTemplate) inv.fromTemplate = true;
      INVITES.push(inv);
    });
    updateCounts();
    renderInvites();
  }

  function importBidPackage(file){
    return new Promise(resolve => {
      if (!file){ toast("Choose a JSON package to import.", true); resolve(null); return; }
      if (file.size > MAX_JSON){ toast("That package is over 5 MB and was not imported.", true); resolve(null); return; }
      const reader = new FileReader();
      reader.onerror = () => { toast("Could not read that file.", true); resolve(null); };
      reader.onload = () => {
        try {
          const data = JSON.parse(String(reader.result || ""));
          if (!data || typeof data !== "object" || Array.isArray(data) || data.type !== "biddesk-package"){
            toast("That JSON is not a Bid Desk package. Import a file exported with Export Package JSON.", true); resolve(null); return;
          }
          const raw = data.invite && typeof data.invite === "object" ? data.invite : null;
          const inv = normalizeInvite(raw);
          if (!inv){ toast("That JSON is not a bid package. A job name is required.", true); resolve(null); return; }
          const srcId = raw.id != null && raw.id !== "" ? cleanStr(raw.id, 60) : null;
          const key = pkgKey(inv);
          const dup = INVITES.some(i => (i.fromPackage || i.fromTemplate) && ((srcId != null && i.pkgId != null && String(i.pkgId) === String(srcId)) || pkgKey(i) === key));
          if (dup){ toast("That package is already in your inbox.", true); resolve(null); return; }
          inv.fromPackage = true;
          if (srcId != null) inv.pkgId = srcId;
          const addedInv = addInvite(inv);
          if (addedInv.saved === false) toast("Imported “" + addedInv.job + "” for this session only. " + SAVE_FAIL, true);
          else toast("Imported “" + addedInv.job + "” into the bid inbox." + PKG_NOTE);
          if ((location.hash || "") !== "#inbox") location.hash = "inbox";
          else route();
          resolve(addedInv);
        } catch(e){
          toast("That file is not valid JSON.", true);
          resolve(null);
        }
      };
      reader.readAsText(file);
    });
  }

  function ensureNav(){
    const nav = document.querySelector("header .nav");
    if (nav && !nav.querySelector('[data-nav="templates"]')){
      const a = document.createElement("a");
      a.href = "#templates"; a.dataset.nav = "templates"; a.textContent = "Templates";
      nav.appendChild(a);
    }
    const bn = document.querySelector(".bottomnav");
    if (bn && !bn.querySelector('[data-nav="templates"]')){
      const a = document.createElement("a");
      a.href = "#templates"; a.dataset.nav = "templates"; a.textContent = "Templates";
      bn.appendChild(a);
    }
    if (!$("#s-templates")){
      const sec = document.createElement("section");
      sec.id = "s-templates"; sec.className = "screen page"; sec.hidden = true;
      $("main").appendChild(sec);
    }
  }

  function renderRoleSwitcher(){
    const header = document.querySelector("header.top");
    if (!header) return;
    let box = header.querySelector(".role-switch");
    if (!box){
      box = document.createElement("div");
      box.className = "role-switch";
      box.innerHTML = '<button type="button" data-role="staff" aria-pressed="true">Staff</button>' +
        '<button type="button" data-role="client" aria-pressed="false">Client</button>' +
        '<button type="button" class="bd-import">Import package</button>' +
        '<input type="file" class="bd-import-input" accept=".json,application/json" hidden>';
      const user = header.querySelector(".user");
      header.insertBefore(box, user || null);
      box.addEventListener("click", e => {
        const rb = e.target.closest("[data-role]");
        if (rb) setRole(rb.dataset.role);
        if (e.target.closest(".bd-import")) box.querySelector(".bd-import-input").click();
      });
      box.querySelector(".bd-import-input").addEventListener("change", e => {
        const f = e.target.files && e.target.files[0];
        e.target.value = "";
        if (f) importBidPackage(f);
      });
    }
    box.querySelectorAll("[data-role]").forEach(b => b.setAttribute("aria-pressed", b.dataset.role === role ? "true" : "false"));
  }

  function setRole(next){
    role = next === "client" ? "client" : "staff";
    if (role === "client") clearVerdictFilter();
    const roleSaved = lsSet(K.role, role);
    document.body.classList.toggle("role-client", role === "client");
    document.body.classList.toggle("role-staff", role !== "client");
    route();
    if (!roleSaved) toast("View changed for this session only. " + SAVE_FAIL, true);
  }

  // BUG-1: a verdict filter (Chase / Maybe / Pass) must not stay active in Client mode.
  function clearVerdictFilter(){
    if (!["chase", "maybe", "pass"].includes(filter)) return;
    filter = "all";
    $$(".fchip").forEach(c => c.classList.toggle("on", c.dataset.f === "all"));
    renderInvites();
  }

  function savedTemplates(){
    const t = lsGet(K.templates, []);
    return Array.isArray(t) ? t : [];
  }
  function renderTemplatesView(){
    const sec = $("#s-templates");
    if (!sec) return;
    const custom = savedTemplates();
    const cards = TRADES.concat(custom).map((t, i) => {
      const items = Array.isArray(t.items) ? t.items : [];
      const customCard = custom.indexOf(t) !== -1;
      return '<article class="template-card"><h3>' + esc(t.name) + '</h3><p class="small muted">' + esc(t.blurb || "Custom template") + '</p><ul>' +
        items.map(x => "<li>" + esc(x) + "</li>").join("") + '</ul>' +
        '<div class="tpl-actions"><button type="button" class="btn primary" data-apply="' + esc(t.id || ("c" + i)) + '">Use template</button>' +
        (customCard ? '<button type="button" class="btn tpl-del" data-deltpl="' + esc(t.id) + '" aria-label="Delete template ' + esc(t.name) + '">Delete</button>' : '') +
        '</div></article>';
    }).join("");
    sec.innerHTML = '<div class="phead"><div><h2>Templates</h2><p class="sub">Reusable trade templates for a draft bid. Sample preview only.</p></div></div>' +
      '<form class="card bd-tpl-form" id="tplForm"><label>New template name<input id="tplName" maxlength="80" required placeholder="e.g. Sitework checklist"></label>' +
      '<label>Trade note<input id="tplNote" maxlength="140" placeholder="Short description"></label>' +
      '<button type="submit" class="btn primary">Save template</button></form>' +
      '<div class="template-grid">' + cards + '</div>' +
      '<div class="bulk-actions"><button type="button" class="btn" data-reset="1">Reset preview</button></div>';
  }

  function deleteTemplate(id){
    const list = savedTemplates();
    const t = list.find(x => String(x.id) === String(id));
    if (!t) return;
    if (!confirm("Delete the template “" + t.name + "” from this preview?")) return;
    if (!lsSet(K.templates, list.filter(x => String(x.id) !== String(id)))){ toast("Could not delete — browser storage is blocked or full.", true); return; }
    renderTemplatesView();
    toast("Template “" + t.name + "” deleted.");
  }

  function applyTemplate(id){
    const all = TRADES.concat(savedTemplates());
    const t = all.find(x => String(x.id) === String(id));
    if (!t) return;
    const inv = normalizeInvite({job: t.name + " draft", gc: "Sample GC", loc: "Sample location", size: "—", due: "Not set", v: "maybe", score: 50, why: "Draft created from the " + t.name + " template.", trade: t.name});
    inv.fromTemplate = true;
    const draft = addInvite(inv);
    if (draft.saved === false) toast("Draft bid created for this session only. " + SAVE_FAIL, true);
    else toast("Draft bid created from " + t.name + ".");
    location.hash = "inbox";
  }

  function resetPreview(){
    if (!confirm("Reset this preview? Saved packages, templates, role and files on this device will be cleared.")) return;
    resetting = true;
    lsDel(K.role); lsDel(K.packages); lsDel(K.templates); lsDel(K.active);
    clearFiles().finally(() => { location.hash = "inbox"; location.reload(); });
  }

  function btn(label, attr){ return '<button type="button" class="btn" ' + attr + '>' + label + '</button>'; }
  function injectExportButtons(){
    const h = (location.hash || "").slice(1);
    const specs = {
      estimate: {host:"#s-estimate", html: btn("Export Estimate CSV", 'data-exp="csv"') + btn("Export Package JSON", 'data-exp="json"') + btn("Reset preview", 'data-reset="1"')},
      proposal: {host:"#s-proposal", html: btn("Export Package JSON", 'data-exp="json"') + '<span class="bd-rolecue small">' + (role === "client" ? "Client view" : "Staff view") + '</span>'},
      log: {host:"#s-log", html: btn("Export Log CSV", 'data-exp="log"') + btn("Import package", 'data-exp="import"') + btn("Reset preview", 'data-reset="1"')}
    };
    const spec = specs[h];
    if (!spec) return;
    const host = $(spec.host);
    if (!host || host.querySelector(".bulk-actions")) return;
    const bar = document.createElement("div");
    bar.className = "bulk-actions";
    bar.innerHTML = spec.html;
    const head = host.querySelector(".phead");
    if (head && head.nextSibling) host.insertBefore(bar, head.nextSibling);
    else host.appendChild(bar);
  }

  function clientBanner(){
    let b = document.getElementById("clientBanner");
    if (role === "client" && !$("#app").hidden){
      if (!b){
        b = document.createElement("div");
        b.id = "clientBanner"; b.className = "client-banner";
        b.textContent = "Client demo view — internal verdicts, scores & costs hidden (sample data only; not access control)";
        const main = $("main");
        main.insertBefore(b, main.firstChild);
      }
      b.hidden = false;
    } else if (b) b.hidden = true;
  }

  function afterRoute(){
    renderRoleSwitcher();
    document.body.classList.toggle("role-client", role === "client");
    clientBanner();
    injectExportButtons();
    const h = (location.hash || "").slice(1);
    if (h === "takeoff" || h === "upload" || h === "newbid" || h === "ai" || h === "warning" || h === "scope") renderFilePanels();
    if (role === "client"){
      clearVerdictFilter();
      $$(".score, .scorebig, .why").forEach(el => { el.setAttribute("aria-hidden", "true"); });
    }
    rememberBid();
    syncUploadHeading();
  }

  // NOTE-R6: Plans & photos names the bid that is actually open.
  function syncUploadHeading(){
    if (hashName() !== "upload") return;
    const id = currentBidId();
    const inv = INVITES.find(x => String(x.id) === String(id));
    if (!inv) return;
    const crumb = $("#upCrumb"), sub = $("#upSub");
    if (crumb) crumb.textContent = inv.job;
    if (sub) sub.textContent = inv.job + " · " + inv.gc + (inv.due ? " · due " + inv.due : "");
  }

  const _show = show;
  show = function(r){
    if (r === "templates"){
      $("#s-login").hidden = true;
      $("#app").hidden = false;
      ensureNav();
      $$("main .page").forEach(p => p.hidden = p.id !== "s-templates");
      $$("[data-nav]").forEach(a => a.classList.toggle("on", a.dataset.nav === "templates"));
      renderTemplatesView();
      window.scrollTo(0, 0);
      afterRoute();
      return;
    }
    _show(r);
    afterRoute();
  };
  window.addEventListener("hashchange", () => { setTimeout(afterRoute, 0); });

  const _renderInvites = renderInvites;
  renderInvites = function(){
    _renderInvites();
    $$("#invites .inv").forEach(btnEl => {
      const i = INVITES.find(x => String(x.id) === String(btnEl.dataset.id));
      if (!i) return;
      const h3 = btnEl.querySelector("h3"); if (h3) h3.textContent = i.job;
      const m = btnEl.querySelector(".m"); if (m) m.textContent = i.gc + " · " + i.loc + " · " + i.size;
      const due = btnEl.querySelector(".due"); if (due) due.textContent = "Due " + i.due;
    });
  };
  const _renderDetail = renderDetail;
  renderDetail = function(){
    _renderDetail();
    const i = INVITES.find(x => String(x.id) === String(selected));
    const d = $("#detail");
    if (!i || !d) return;
    const h3 = d.querySelector("h3"); if (h3) h3.textContent = i.job;
    const muted = d.querySelector(".muted"); if (muted) muted.textContent = i.gc;
    const dds = d.querySelectorAll(".dl dd");
    if (dds[1]) dds[1].textContent = i.loc;
    if (dds[2]) dds[2].textContent = i.size;
    if (dds[3]) dds[3].textContent = i.due;
    if (dds[4]) dds[4].textContent = i.walk;
    const why = d.querySelector(".why");
    if (why){ why.textContent = ""; const b = document.createElement("b"); b.textContent = "Why this score: "; why.appendChild(b); why.appendChild(document.createTextNode(i.why || "")); }
  };
  const _renderSampleNote = renderSampleNote;
  renderSampleNote = function(){
    _renderSampleNote();
    const n = $("#sampleNote"), i = INVITES.find(x => String(x.id) === String(sampleJob));
    if (!n || !i || n.hidden) return;
    const b = n.querySelector("b");
    if (b) b.textContent = "Sample takeoff for " + i.job + ".";
  };

  document.addEventListener("click", e => {
    if (e.target.closest("[data-reset]")) resetPreview();
    const exp = e.target.closest("[data-exp]");
    if (exp){
      const kind = exp.dataset.exp;
      if (kind === "csv") exportEstimateCSV(currentBidId());
      if (kind === "json") exportBidPackage(currentBidId());
      if (kind === "log") exportLogCSV();
      if (kind === "import"){
        const inp = document.querySelector(".bd-import-input");
        if (inp) inp.click();
      }
    }
    const ap = e.target.closest("[data-apply]");
    if (ap) applyTemplate(ap.dataset.apply);
    const dt = e.target.closest("[data-deltpl]");
    if (dt) deleteTemplate(dt.dataset.deltpl);
    const rm = e.target.closest("[data-rmfile]");
    if (rm) deleteFile(Number(rm.dataset.rmfile)).then(() => renderFilePanels()).catch(() => toast("Could not remove that file.", true));
  });
  document.addEventListener("change", e => {
    const inp = e.target.closest(".bd-file-input");
    if (!inp || !inp.files || !inp.files[0]) return;
    const f = inp.files[0];
    inp.value = "";
    const bidId = currentBidId();
    if (bidId == null){ toast("Save or open a bid first to attach plans and photos.", true); return; }
    saveFile(bidId, f).then(() => { toast("File saved on this device."); return renderFilePanels(); })
      .catch(err => toast(err && err.message ? err.message : "Could not save that file.", true));
  });
  document.addEventListener("submit", e => {
    if (e.target.id !== "tplForm") return;
    e.preventDefault();
    const normName = v => String(v || "").trim().replace(/\s+/g, " ");
    const name = normName(cleanStr($("#tplName").value, 80));
    if (!name){ toast("Enter a template name.", true); return; }
    const list = savedTemplates();
    const key = name.toLowerCase();
    if (TRADES.concat(list).some(t => normName(t.name).toLowerCase() === key)){ toast("A template with that name already exists.", true); return; }
    list.push({id: "custom-" + Date.now(), name, blurb: cleanStr($("#tplNote").value, 140) || "Custom template", items: ["Custom checklist"]});
    if (!lsSet(K.templates, list)){ toast(SAVE_FAIL, true); return; }
    renderTemplatesView();
    toast("Template saved.");
  });

  window.exportBidPackage = exportBidPackage;
  window.importBidPackage = importBidPackage;
  window.exportEstimateCSV = exportEstimateCSV;
  window.renderRoleSwitcher = renderRoleSwitcher;
  window.setRole = setRole;
  window.renderTemplatesView = renderTemplatesView;
  window.resetPreview = resetPreview;
  window.openFileDB = openFileDB;
  window.saveFile = saveFile;
  window.getFilesForBid = getFilesForBid;
  window.csvCell = csvCell;

  ensureNav();
  const savedRole = lsGet(K.role, "staff");
  role = savedRole === "client" ? "client" : "staff";
  document.body.classList.toggle("role-client", role === "client");
  hydratePackages();
  restoreBid();
  renderInvites();
  renderSampleNote();
  openFileDB().then(() => { route(); }).catch(() => { noteStorageBlocked(); route(); });
  route();
})();
