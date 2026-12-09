
const KO = ["ㅂㅈㄷㄱㅅㅛㅕㅑㅐㅔ", "ㅁㄴㅇㄹㅎㅗㅓㅏㅣ", "ㅋㅌㅊㅍㅠㅜㅡ"];
const EN = ["qwertyuiop", "asdfghjkl", "zxcvbnm"];
const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
const wait = ms => new Promise(r => setTimeout(r, ms));

function phone(id) {
  const root = document.getElementById(id), screen = root.querySelector(".ms"), kb = root.querySelector("[data-kb]");
  const field = root.querySelector("[data-field]"), chat = root.querySelector(".mchat");
  const bar = document.createElement("div"); bar.className = "mbar note"; kb.prepend(bar);
  const rows = [0, 1, 2, 3].map(() => { const r = document.createElement("div"); r.className = "mrow"; kb.insertBefore(r, kb.querySelector(".menu")); return r; });
  const finger = document.createElement("div"); finger.className = "finger"; screen.append(finger);
  const toast = document.createElement("div"); toast.className = "toast"; screen.append(toast);
  const p = { root, screen, kb, field, chat, bar, finger, keys: {}, lang: "ko", visible: false };
  p.layout = lang => {
    p.lang = lang; const L = lang === "ko" ? KO : EN;
    rows.forEach(r => r.innerHTML = "");
    L.forEach((s, i) => {
      if (i === 2) rows[2].append(key("⇧", "g"));
      for (const c of s) rows[i].append(key(c));
      if (i === 2) rows[2].append(key("⌫", "g"));
    });
    rows[3].append(key("123", "g"), key("☺", "g"));
    p.space = key("← 한영 전환 →", "sp"); rows[3].append(p.space);
    p.ret = key("↵", "ret"); rows[3].append(p.ret);
  };
  function key(label, cls) { const b = document.createElement("b"); b.textContent = label; if (cls) b.className = cls; return b; }
  p.layout("ko");
  p.setRet = go => { p.ret.classList.toggle("go", !!go); p.ret.textContent = go ? (typeof go === "string" ? go : "번역") : "↵"; };
  p.note = text => { bar.className = "mbar note"; bar.textContent = text || ""; };
  p.words = (list, opts = {}) => {
    bar.className = "mbar"; bar.innerHTML = "";
    list.forEach((w, i) => { const d = document.createElement("div"); d.textContent = w; if (opts.mine === i) d.classList.add("mine"); bar.append(d); });
  };
  p.at = (el, dx = 0, dy = 0) => {
    const a = el.getBoundingClientRect(), s = screen.getBoundingClientRect();
    finger.style.left = (a.left - s.left + a.width / 2 + dx) + "px"; finger.style.top = (a.top - s.top + a.height / 2 + dy) + "px";
  };
  p.tap = async el => { p.at(el); finger.classList.add("on"); await wait(380); el.classList.add("down"); await wait(150); el.classList.remove("down"); finger.classList.remove("on"); await wait(150); };
  p.type = async (text, speed = 95) => {
    for (const ch of text) { field.textContent += ch; if (/[가-힣ㄱ-ㅎ]/.test(ch)) p.setRet(p.retLabel || true); await wait(speed); }
  };
  p.toast = async (text, ms = 1100) => { toast.textContent = text; toast.classList.add("on"); await wait(ms); toast.classList.remove("on"); };
  p.send = async text => {
    const m = document.createElement("div"); m.className = "msg me new"; m.textContent = text; chat.append(m);
    field.textContent = ""; p.setRet(false);
    while (chat.querySelectorAll(".msg").length > 4) chat.querySelector(".msg").remove();
  };
  p.swap = async text => { field.classList.add("flash"); field.textContent = text; await wait(320); field.classList.remove("flash"); };
  p.reset = (chatHtml) => { if (chatHtml !== undefined) chat.innerHTML = chatHtml; field.textContent = ""; p.setRet(false); p.note(""); };
  p.gate = async () => { while (!p.visible) await wait(300); };
  new IntersectionObserver(es => es.forEach(e => p.visible = e.isIntersecting), { threshold: .35 }).observe(root);
  return p;
}

function loop(p, scene, still) {
  if (reduce) { still(p); return; }
  (async () => { for (;;) { await p.gate(); await scene(p); } })();
}

if (document.getElementById("d0")) {
// 0. Looks stock: only the return key turns into the translate key.
const d0 = phone("d0");
loop(d0, async p => {
  p.reset('<div class="msg them">Are you coming tonight?</div>');
  await wait(900);
  await p.type("응 갈게! 조금 늦을 수도 있어", 120);
  await wait(500); p.ret.classList.add("down"); await wait(200); p.ret.classList.remove("down");
  await p.swap("Yeah, I'll be there! Might be a little late though.");
  await wait(1200); await p.send("Yeah, I'll be there! Might be a little late though.");
  await wait(2200);
}, p => { p.field.textContent = "응 갈게! 조금 늦을 수도 있어"; p.setRet(true); });
}

if (document.getElementById("d1")) {
// 1. Translate in place, undo with 원문으로.
const d1 = phone("d1");
loop(d1, async p => {
  p.reset('<div class="msg them">Hey! Are we still on for tomorrow?</div>');
  await wait(700);
  await p.type("응 내일 7시 그대로 괜찮아!");
  await wait(400); await p.tap(p.ret);
  p.setRet("번역 중"); await wait(700);
  await p.swap("Yeah, 7 tomorrow still works!"); p.setRet(false);
  p.words(["원문으로", "", ""]);
  await wait(1100); await p.tap(p.ret); await p.send("Yeah, 7 tomorrow still works!"); p.note("");
  await wait(1400);
  await p.type("근데 장소를 바꿔야 할 것 같아");
  await wait(400); await p.tap(p.ret); p.setRet("번역 중"); await wait(700);
  await p.swap("But I think we need to change the place."); p.setRet(false);
  p.words(["원문으로", "", ""]);
  await wait(900); await p.tap(p.bar.firstElementChild);
  await p.swap("근데 장소를 바꿔야 할 것 같아"); p.setRet(true); p.note("");
  await p.toast("원문으로 되돌렸어요");
  await wait(1600);
}, p => { p.field.textContent = "Yeah, 7 tomorrow still works!"; p.words(["원문으로", "", ""]); });
}

if (document.getElementById("d2")) {
// 2. Long-press menu: same sentence, different tones.
const d2 = phone("d2"), menu = d2.root.querySelector("[data-menu]");
const items = ["번역 끄기", "한국어로 보내기", "전문적이게", "캐주얼하게", "그대로 번역"];
menu.innerHTML = items.map(t => `<div>${t}</div>`).join("");
const placeMenu = () => { const k = d2.kb.getBoundingClientRect(), r = d2.ret.getBoundingClientRect(); menu.style.bottom = (k.bottom - r.top + 6) + "px"; };
async function pick(p, label, result) {
  placeMenu(); p.at(p.ret); p.finger.classList.add("on"); await wait(400);
  p.ret.classList.add("down"); await wait(500); menu.classList.add("open");
  p.finger.classList.add("fast");
  const rows = [...menu.children], target = items.indexOf(label);
  for (let i = rows.length - 1; i >= target; i--) {
    rows.forEach(r => r.classList.remove("sel")); rows[i].classList.add("sel");
    p.at(rows[i]); await wait(300);
  }
  await wait(450); p.ret.classList.remove("down"); p.finger.classList.remove("on", "fast");
  menu.classList.remove("open"); rows.forEach(r => r.classList.remove("sel"));
  p.setRet("번역 중"); await wait(650); await p.swap(result); p.setRet(false);
}
loop(d2, async p => {
  p.reset('<div class="msg them">Can we talk about the schedule?</div>');
  await wait(700);
  const ko = "내일 회의 30분만 미룰 수 있을까요?";
  await p.type(ko, 85); await wait(500);
  await pick(p, "캐주얼하게", "Can we push tomorrow's meeting back 30 mins?");
  await p.toast("캐주얼하게"); await wait(900);
  p.field.textContent = ko; p.setRet("번역·캐주얼"); await wait(900);
  await pick(p, "전문적이게", "Would it be possible to postpone tomorrow's meeting by 30 minutes?");
  await p.toast("전문적이게"); await wait(1400);
  await p.tap(p.ret); await p.send("Would it be possible to postpone tomorrow's meeting by 30 minutes?");
  await wait(2000);
}, p => { p.field.textContent = "Can we push tomorrow's meeting back 30 mins?"; });
}

if (document.getElementById("d3")) {
// 3. Ambiguous text: ask first.
const d3 = phone("d3"), ask = d3.root.querySelector("[data-ask]");
loop(d3, async p => {
  p.reset('<div class="msg them">Where are you guys?</div>');
  await wait(700); await p.type("옥상에 있어", 140); await wait(500);
  await p.tap(p.ret); p.setRet("번역 중"); await wait(800);
  ask.classList.add("open"); await wait(1400);
  const opt = ask.children[1]; p.at(opt); p.finger.classList.add("on"); await wait(450);
  opt.classList.add("sel"); await wait(250); p.finger.classList.remove("on");
  ask.classList.remove("open"); await wait(400); opt.classList.remove("sel");
  await p.swap("I'm on the roof."); p.setRet(false);
  await wait(1100); await p.tap(p.ret); await p.send("I'm on the roof.");
  await wait(2200);
}, p => { ask.classList.add("open"); p.field.textContent = "옥상에 있어"; });
}

if (document.getElementById("d4")) {
// 4. Context from recent messages.
const d4 = phone("d4"), ctx = d4.root.querySelector("[data-ctx]");
loop(d4, async p => {
  p.reset('<div class="msg them">Where are you guys?</div>'); ctx.innerHTML = "";
  await wait(700);
  await p.type("회사 건물 도착했어"); await wait(300); await p.tap(p.ret); p.setRet("번역 중"); await wait(600);
  await p.swap("I just got to the office building."); p.setRet(false); await wait(500); await p.tap(p.ret);
  await p.send("I just got to the office building.");
  const chip = document.createElement("span"); chip.textContent = "기억: 회사 건물 도착했어"; ctx.append(chip);
  await wait(50); chip.classList.add("on"); await wait(1200);
  await p.type("옥상에 있어", 140); await wait(400);
  await p.tap(p.ret); chip.style.background = "#FFD2BD"; p.setRet("번역 중"); await wait(800);
  await p.swap("I'm on the roof."); p.setRet(false); chip.style.background = "";
  await p.toast("되묻지 않고 바로 번역"); await wait(600);
  await p.tap(p.ret); await p.send("I'm on the roof.");
  await wait(2200);
}, p => { p.field.textContent = "I'm on the roof."; ctx.innerHTML = '<span class="on">기억: 회사 건물 도착했어</span>'; });
}

if (document.getElementById("d5")) {
// 5. Personal dictionary.
const d5 = phone("d5"), sticker = d5.root.querySelector("[data-sticker]"), app = d5.root.querySelector("[data-app]");
loop(d5, async p => {
  p.reset('<div class="msg them">Who\'s coming tomorrow?</div>');
  await wait(700);
  await p.type("해리랑 성제가 같이 와"); await wait(300); await p.tap(p.ret); p.setRet("번역 중"); await wait(700);
  p.field.innerHTML = '<span class="strike">Haeri</span> and Seongje are coming together.'; p.setRet(false);
  p.note("사전 없음: 이름을 짐작해서 옮김"); await wait(1700);
  sticker.classList.add("on"); await wait(1300); sticker.classList.remove("on");
  p.field.textContent = "해리랑 성제가 같이 와"; p.setRet(true); p.note(""); await wait(400);
  await p.tap(p.ret); p.setRet("번역 중"); await wait(700);
  await p.swap("Harry and Seongje are coming together."); p.setRet(false);
  p.note("사전 후보 1개 · 앱에서 확인해 주세요"); await wait(1500);
  app.classList.add("on"); await wait(900);
  const yes = app.querySelector(".yes"); p.at(yes); p.finger.classList.add("on"); await wait(450);
  yes.classList.add("sel"); await wait(300); p.finger.classList.remove("on"); await wait(700);
  app.classList.remove("on"); yes.classList.remove("sel"); p.note("");
  await wait(600); await p.tap(p.ret); await p.send("Harry and Seongje are coming together.");
  await wait(2000);
}, p => { p.field.textContent = "Harry and Seongje are coming together."; sticker.classList.add("on"); });
}

if (document.getElementById("d6")) {
// 6. Space flick switches language.
const d6 = phone("d6");
async function flick(p, to) {
  p.at(p.space, -30); p.finger.classList.add("on"); await wait(400);
  p.finger.classList.add("fast"); p.at(p.space, 40); await wait(200);
  p.finger.classList.remove("on", "fast");
  p.layout(to); p.space.textContent = to === "en" ? "English" : "한국어"; await wait(800);
  p.space.textContent = "← 한영 전환 →";
}
loop(d6, async p => {
  p.reset('<div class="msg them">What\'s the wifi password?</div>'); p.layout("ko");
  await wait(700); await p.type("비번은 ", 160); await wait(500);
  await flick(p, "en"); await wait(300);
  for (const ch of "maltwo2026") { const k = [...p.kb.querySelectorAll("b")].find(b => b.textContent === ch); if (k) { k.classList.add("down"); await wait(90); k.classList.remove("down"); } p.field.textContent += ch; await wait(70); }
  await wait(500); await flick(p, "ko"); await wait(300);
  await p.type(" 이야", 160); await wait(600);
  await p.tap(p.ret); p.setRet("번역 중"); await wait(700);
  await p.swap("The password is maltwo2026."); p.setRet(false); await wait(900);
  await p.tap(p.ret); await p.send("The password is maltwo2026.");
  await wait(2000);
}, p => { p.layout("en"); p.field.textContent = "비번은 maltwo2026"; });
}

if (document.getElementById("d7")) {
// 7. Learned words.
const d7 = phone("d7");
loop(d7, async p => {
  p.reset('<div class="msg them">선물 잘 받았어!</div>');
  await wait(700);
  p.field.textContent = "감"; await wait(200); p.words(["감", "감사", "감자"]); await wait(250);
  p.field.textContent = "감사"; p.words(["감사해", "감사합니다", "감사"]); await wait(350);
  p.field.textContent = "감사ㅎ"; p.words(["감사해", "감사합니당~", "감사합니다"], { mine: 1 }); await wait(1300);
  await p.toast("내가 자주 쓰는 말", 900);
  const best = p.bar.children[1]; await p.tap(best);
  p.field.textContent = "감사합니당~ "; p.words(["진짜", "너무", "덕분에"], { mine: 1 }); await wait(1300);
  await p.tap(p.bar.children[1]); p.field.textContent = "감사합니당~ 너무 "; p.words(["좋아", "예뻐", "고마워"], { mine: 1 });
  await wait(1000); await p.tap(p.bar.children[1]); p.field.textContent = "감사합니당~ 너무 예뻐"; p.note("");
  await wait(900); await p.tap(p.ret); await p.send("감사합니당~ 너무 예뻐");
  await wait(2000);
}, p => { p.field.textContent = "감사ㅎ"; p.words(["감사해", "감사합니당~", "감사합니다"], { mine: 1 }); });
}
