const $ = (id) => document.getElementById(id);
let calm = false,
  dodges = 0,
  rating = 0,
  popped = false,
  resetOK = false;
const say = (t) => ($("msg").textContent = t);
function popup(text, buttons) {
  $("popText").textContent = text;
  $("popBtns").innerHTML = "";
  buttons.forEach(([label, fn]) => {
    const b = document.createElement("button");
    b.type = "button";
    b.textContent = label;
    b.onclick = () => {
      $("pop").hidden = true;
      fn && fn();
    };
    $("popBtns").append(b);
  });
  $("pop").hidden = false;
  $("popBtns").firstChild.focus();
}
$("name").addEventListener("input", (e) => {
  if (calm || !e.data || e.data.length !== 1) return;
  const i = e.target,
    v = i.value,
    p = i.selectionStart;
  i.value = e.data + v.slice(0, p - 1) + v.slice(p);
  i.setSelectionRange(0, 0);
});
$("age").oninput = (e) => {
  if (!calm && Math.random() < 0.08) e.target.value = Math.floor(Math.random() * 1000);
  $("ageOut").textContent = e.target.value + " years old";
};
for (let n = 1; n <= 5; n++) {
  const b = document.createElement("button");
  b.type = "button";
  b.className = "star";
  b.textContent = "★";
  b.setAttribute("aria-label", "Star " + n);
  b.onclick = () => {
    rating = calm ? n : 6 - n;
    paint();
  };
  $("stars").append(b);
}
function paint() {
  [...$("stars").children].forEach((s, i) => s.classList.toggle("on", i < rating));
  $("rateOut").textContent = rating ? rating + " star(s). Interesting choice." : "No stars. Rude.";
}
$("fb").oninput = (e) => {
  const t = e.target,
    p = t.selectionStart;
  if (calm) {
    t.style.fontSize = "";
    return;
  }
  if (t.value.length % 7 === 0) t.value = t.value.slice(0, p - 1) + t.value.slice(p - 1, p).toUpperCase() + t.value.slice(p);
  t.setSelectionRange(p, p);
  t.style.fontSize = Math.max(9, 16 - t.value.length / 12) + "px";
};
$("fb").onfocus = () => {
  if (!popped && !calm) {
    popped = true;
    popup("Are you enjoying typing so far?", [
      ["Yes", () => popup("Great! Please confirm your yes.", [["Cancel"], ["Don't cancel"]])],
      ["Also yes"],
    ]);
  }
};
setInterval(() => {
  const done = [$("name").value, rating, $("fb").value.length >= 10, $("cap").value === "POTATO"].filter(Boolean).length;
  $("fill").style.width = (calm ? done * 25 : Math.max(3, 95 - done * 22 + Math.random() * 8)) + "%";
}, 700);
function dock() {
  const s = $("submit");
  s.classList.remove("loose");
  s.style.left = s.style.top = s.style.transform = "";
}
function dodge() {
  if (calm || dodges >= 10) return;
  dodges++;
  const s = $("submit"),
    old = s.getBoundingClientRect();
  if (!s.classList.contains("loose")) {
    s.style.left = old.left + "px";
    s.style.top = old.top + "px";
    s.classList.add("loose");
    s.offsetWidth;
  }
  const w = document.documentElement.clientWidth - s.offsetWidth - 20,
    h = innerHeight - s.offsetHeight - 90;
  let x,
    y,
    i = 0;
  do {
    x = 10 + Math.random() * w;
    y = 10 + Math.random() * h;
  } while (Math.hypot(x - old.left, y - old.top) < Math.min(w, h) * 0.6 && ++i < 30);
  s.style.left = x + "px";
  s.style.top = y + "px";
  s.style.transform = `rotate(${Math.random() * 50 - 25}deg)`;
  say(dodges < 10 ? "Too slow! " + (10 - dodges) + " escapes left." : "Fine. The button is tired. Click it.");
  if (dodges === 10) dock();
}
$("submit").addEventListener("pointerenter", dodge);
$("submit").addEventListener("click", (e) => {
  if (!calm && dodges < 10 && e.detail) {
    e.preventDefault();
    dodge();
  }
});
$("f").onsubmit = (e) => {
  e.preventDefault();
  if (!$("name").value.trim()) return say("ERROR 7: Something is missing. Guess what.");
  if (!rating) return say("ERROR: Stars. You know what you did.");
  if ($("fb").value.trim().length < 10) return say("ERROR: Feedback too short. We crave more.");
  if ($("chk").checked) return say("ERROR: Your newsletter non-refusal is incorrectly un-unchecked.");
  if ($("cap").value !== "POTATO") return say("ERROR: Not enough shouting. Or potato.");
  say("");
  popup("Submit your feedback?", [
    ["No (submit)", () => popup("Thank you! Your feedback has been carefully thrown away. Nothing was sent anywhere.", [["ok i guess"]])],
    ["Yes (go back)"],
  ]);
};
$("f").addEventListener("reset", (e) => {
  if (resetOK) {
    resetOK = false;
    return;
  }
  e.preventDefault();
  popup('"NEXT" actually erases everything. Obviously.', [
    ["Keep my stuff"],
    [
      "Erase it",
      () => {
        resetOK = true;
        $("f").reset();
        rating = 0;
        dodges = 0;
        dock();
        paint();
        $("ageOut").textContent = "999 years old";
      },
    ],
  ]);
});
$("calm").onclick = () => {
  calm = !calm;
  document.body.classList.toggle("calm", calm);
  $("calm").textContent = calm ? "bring back chaos" : "make it stop";
  $("pop").hidden = true;
  dock();
  $("mq")[calm ? "stop" : "start"]();
};
if (matchMedia("(prefers-reduced-motion:reduce)").matches) $("mq").stop();
