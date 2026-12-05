// taking an array of names and returning a random name from the array and removing it from the array
function pickRandomName(names) {
  if (names.length === 0) {
    return null;
  }
  const randomIndex = Math.floor(Math.random() * names.length);
  const selectedName = names[randomIndex];
  names.splice(randomIndex, 1); // Remove the selected name from the array
  return selectedName;
}

const namesList = [];
const $ = (id) => document.getElementById(id);
let isDrawing = false;

function render() {
  $("nameList").replaceChildren(...namesList.map((name, index) => {
    const item = document.createElement("li");
    const label = document.createElement("span");
    label.textContent = name; // textContent prevents HTML injection
    const remove = document.createElement("button");
    remove.type = "button";
    remove.textContent = "×";
    remove.setAttribute("aria-label", `Remove ${name}`);
    remove.disabled = isDrawing;
    remove.addEventListener("click", () => {
      namesList.splice(index, 1);
      $("message").textContent = `Removed ${name}.`;
      render();
      $("nameInput").focus();
    });
    item.append(label, remove);
    return item;
  }));
  $("count").textContent = namesList.length;
  $("empty").hidden = namesList.length > 0;
  $("addButton").disabled = isDrawing;
  $("pickButton").disabled = isDrawing || namesList.length === 0;
}

$("addForm").addEventListener("submit", (event) => {
  event.preventDefault();
  if (isDrawing) return;
  const name = $("nameInput").value.trim();
  if (!name) {
    $("message").textContent = "Please type a name first.";
  } else if (namesList.some((n) => n.toLowerCase() === name.toLowerCase())) {
    $("message").textContent = `${name} is already in the draw.`;
  } else {
    namesList.push(name);
    $("nameInput").value = "";
    $("message").textContent = `Added ${name}.`;
    render();
  }
  $("nameInput").focus();
});

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

$("pickButton").addEventListener("click", async () => {
  if (isDrawing || namesList.length === 0) return;
  isDrawing = true;
  render();
  $("message").textContent = "";
  $("announce").textContent = "Drawing…";
  $("display").classList.remove("winner");

  // Decide the winner first; the animation only reveals it
  const snapshot = [...namesList];
  const winner = pickRandomName(namesList);
  const winnerIndex = snapshot.indexOf(winner);
  const chips = [...$("nameList").children];

  if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
    const count = snapshot.length;
    const steps = count > 1 ? Math.ceil(24 / count) * count + winnerIndex : 0;
    for (let step = 0; step <= steps && count > 1; step++) {
      const current = step % count;
      chips.forEach((chip, i) => chip.classList.toggle("active", i === current));
      $("display").textContent = snapshot[current];
      await wait(60 + 340 * (step / steps) ** 3); // slows down toward the end
    }
    await wait(350);
  }

  $("display").textContent = winner;
  $("display").classList.add("winner");
  $("announce").textContent = `${winner} was picked and removed from the draw.`;
  const picked = document.createElement("li");
  picked.textContent = winner;
  $("pickedList").append(picked);
  isDrawing = false;
  render();
});

render();