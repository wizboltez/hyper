(() => {
  "use strict";

  const markup = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 220 192" width="220" height="192" aria-hidden="true">
    <g data-motion=""><use href="#flower-cat-sit"/></g>
  </svg>`;
  const drawings = new WeakMap();
  const poses = new Set(["sit", "run", "play", "pounce", "stretch"]);
  const decimal = value => value.toFixed(3);

  async function load(svg, url) {
    const response = await fetch(url);
    if (!response.ok) throw new Error("The flower cat artwork could not be loaded.");
    const source = new DOMParser().parseFromString(await response.text(), "image/svg+xml");
    const definitions = source.querySelector("defs");
    if (!definitions) throw new Error("The flower cat artwork has no poses.");
    svg.prepend(document.importNode(definitions, true));
  }

  function animate(svg, { time, phase, action, energy, progress }) {
    let drawing = drawings.get(svg);
    if (!drawing) {
      drawing = { motion: svg.querySelector("[data-motion]"), figure: svg.querySelector("use"), pose: "sit" };
      drawings.set(svg, drawing);
    }
    const pose = poses.has(action) ? action : "sit";
    if (pose !== drawing.pose) {
      drawing.figure.setAttribute("href", "#flower-cat-" + pose);
      drawing.pose = pose;
    }
    const running = pose === "run";
    const beat = running ? Math.sin(phase) : Math.sin(time * 2.1);
    const hop = pose === "pounce" ? Math.sin(Math.PI * progress) : 0;
    const lift = running ? -Math.abs(beat) * 7 * energy : -hop * 8;
    const angle = pose === "play" ? beat * 3.8 : running ? beat * 2 * energy : 0;
    const stretch = running ? beat * .025 * energy : Math.sin(time * 2.1) * .005;
    // The running silhouette looks to the left on the reference sheet.
    const direction = running ? -1 : 1;
    drawing.motion.setAttribute("transform", `translate(110 ${decimal(180 + lift)}) rotate(${decimal(angle)}) scale(${decimal(direction * (1 - stretch))} ${decimal(1 + stretch)}) translate(-110 -180)`);
  }

  globalThis.HyperFlowerCatArt = Object.freeze({ markup, load, animate });
})();
