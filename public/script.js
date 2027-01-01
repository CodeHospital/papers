// Hero schematic: synthetic candidate plans, selected with the rule from the paper
// (non-dominated sorting, then crowding distance), here on two objectives.
const CANDIDATE_COUNT = 300;
const SIMULATED_COUNT = 45;
const STANDARD_OFFSPRING_COUNT = 100;

function createRandomGenerator(seed) {
  let state = seed;
  return () => {
    state = (state * 1664525 + 1013904223) % 4294967296;
    return state / 4294967296;
  };
}

function createCandidates(random) {
  return Array.from({ length: CANDIDATE_COUNT }, () => {
    const cost = 0.03 + 0.95 * random();
    const bestReduction = 0.2 + 0.76 * (1 - Math.exp(-3.6 * cost)) / (1 - Math.exp(-3.6));
    const shortfall = 0.62 * Math.pow(random(), 1.25) * bestReduction;
    return { cost, reduction: bestReduction - shortfall };
  });
}

function dominates(first, second) {
  return first.cost <= second.cost && first.reduction >= second.reduction
    && (first.cost < second.cost || first.reduction > second.reduction);
}

function sortByCrowding(front) {
  const ordered = [...front].sort((first, second) => first.cost - second.cost);
  const distances = new Map(ordered.map((candidate, index) => {
    const previous = ordered[index - 1];
    const next = ordered[index + 1];
    const distance = previous && next
      ? next.cost - previous.cost + Math.abs(next.reduction - previous.reduction)
      : Infinity;
    return [candidate, distance];
  }));
  return ordered.sort((first, second) => {
    const firstDistance = distances.get(first);
    const secondDistance = distances.get(second);
    return firstDistance === secondDistance ? 0 : secondDistance - firstDistance;
  });
}

function rankCandidates(candidates) {
  const ranked = [];
  let remaining = candidates;
  while (remaining.length > 0) {
    const front = remaining.filter((candidate) => !remaining.some((other) => dominates(other, candidate)));
    ranked.push(...sortByCrowding(front));
    remaining = remaining.filter((candidate) => !front.includes(candidate));
  }
  return ranked;
}

function shuffle(items, random) {
  const shuffled = [...items];
  for (let index = shuffled.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(random() * (index + 1));
    [shuffled[index], shuffled[swapIndex]] = [shuffled[swapIndex], shuffled[index]];
  }
  return shuffled;
}

function createSvgElement(name, attributes, text = "") {
  const element = document.createElementNS("http://www.w3.org/2000/svg", name);
  Object.entries(attributes).forEach(([key, value]) => element.setAttribute(key, value));
  element.textContent = text;
  return element;
}

function setUpCandidatePlot() {
  const plot = document.querySelector("#candidate-plot");
  const selector = document.querySelector(".selector");
  const random = createRandomGenerator(12345);
  const candidates = createCandidates(random);
  const standardOffspring = new Set(shuffle(candidates, random).slice(0, STANDARD_OFFSPRING_COUNT));

  const methods = {
    surrogate: { simulated: new Set(rankCandidates(candidates).slice(0, SIMULATED_COUNT)) },
    random: { simulated: new Set(shuffle(candidates, random).slice(0, SIMULATED_COUNT)) },
    standard: { simulated: standardOffspring, generated: standardOffspring },
  };

  plot.append(
    createSvgElement("line", { x1: 30, y1: 8, x2: 30, y2: 328 }),
    createSvgElement("line", { x1: 30, y1: 328, x2: 514, y2: 328 }),
    createSvgElement("text", { x: 514, y: 352, "text-anchor": "end" }, plot.dataset.costLabel),
    createSvgElement("text", { transform: "translate(18 8) rotate(-90)", "text-anchor": "end" }, plot.dataset.reductionLabel),
  );
  const circles = candidates.map(({ cost, reduction }) => {
    const circle = createSvgElement("circle", { cx: 36 + cost * 474, cy: 322 - reduction * 312, r: 4.6 });
    plot.append(circle);
    return circle;
  });

  function showMethod(option) {
    const method = methods[option.value];
    selector.dataset.arm = option.value;
    circles.forEach((circle, index) => {
      circle.classList.toggle("simulated", method.simulated.has(candidates[index]));
      circle.classList.toggle("absent", Boolean(method.generated) && !method.generated.has(candidates[index]));
    });
    document.querySelector("#readout-count").textContent = option.dataset.count;
    document.querySelector("#readout-quality").textContent = option.dataset.quality;
  }

  selector.addEventListener("change", (event) => showMethod(event.target));
  // Browsers can restore an earlier choice after a reload.
  showMethod(selector.querySelector("input:checked"));
}

function setUpFigureDialog() {
  const dialog = document.querySelector("#figure-dialog");
  const dialogImage = dialog.querySelector("img");

  document.querySelectorAll(".figure-grid a").forEach((link) => {
    link.addEventListener("click", (event) => {
      if (event.metaKey || event.ctrlKey || event.shiftKey) return;
      event.preventDefault();
      dialogImage.src = link.href;
      dialogImage.alt = link.querySelector("img").alt;
      dialog.querySelector("p").textContent = link.closest("figure").querySelector("figcaption").textContent;
      dialog.showModal();
    });
  });

  // Safari has no closedby support, so close on a backdrop click here.
  if (!("closedBy" in HTMLDialogElement.prototype)) {
    dialog.addEventListener("click", (event) => {
      if (event.target !== dialog) return;
      const box = dialog.getBoundingClientRect();
      const isInside = event.clientX >= box.left && event.clientX <= box.right
        && event.clientY >= box.top && event.clientY <= box.bottom;
      if (!isInside) dialog.close();
    });
  }
}

function setUpCitationCopy() {
  const button = document.querySelector("#copy-citation");
  const status = document.querySelector("#copy-status");
  const citation = document.querySelector("#bibtex");

  button.addEventListener("click", async () => {
    let isCopied = false;
    try {
      await navigator.clipboard.writeText(citation.textContent);
      isCopied = true;
    } catch {
      // The clipboard API needs HTTPS. The older command also works on plain HTTP.
      getSelection().selectAllChildren(citation);
      isCopied = document.execCommand("copy");
    }
    status.textContent = isCopied ? button.dataset.copied : button.dataset.copyFailed;
  });
}

// Tells relay.codehospital.com that the page was opened. It loads an image, so it needs
// no cross-origin permission and a failure never affects the page.
function reportPageOpened() {
  const callbackUrl = document.querySelector('meta[name="relay-callback-url"]').content;
  const visitorOptedOut = navigator.globalPrivacyControl === true || navigator.doNotTrack === "1";
  if (!callbackUrl || visitorOptedOut) return;

  const message = `Surrogate ranking paper opened (${document.documentElement.lang})`;
  const isExternalVisit = document.referrer && new URL(document.referrer).origin !== location.origin;
  const source = isExternalVisit ? `?source=${encodeURIComponent(document.referrer)}` : "";
  new Image().src = `${callbackUrl}/${encodeURIComponent(message)}.png${source}`;
}

setUpCandidatePlot();
setUpFigureDialog();
setUpCitationCopy();
reportPageOpened();
