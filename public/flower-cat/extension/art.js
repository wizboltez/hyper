(() => {
  "use strict";

  const drawings = new WeakMap();
  function create() {
    const element = name => document.createElementNS("http://www.w3.org/2000/svg", name);
    const svg = element("svg");
    svg.setAttribute("viewBox", "0 0 220 192");
    const motion = element("g");
    svg.append(motion);
    const groups = {};
    for (const [pose, [transform, paths]] of Object.entries(globalThis.HyperFlowerCatPoses)) {
      const group = element("g");
      group.setAttribute("transform", transform);
      group.style.display = pose === "sit" ? "" : "none";
      for (const [fill, d] of paths) {
        const path = element("path");
        path.setAttribute("fill", fill);
        path.setAttribute("d", d);
        group.append(path);
      }
      groups[pose] = group;
      motion.append(group);
    }
    drawings.set(svg, { motion, groups, pose: "sit" });
    return svg;
  }

  function animate(svg, { action }) {
    const drawing = drawings.get(svg);
    const pose = Object.hasOwn(drawing.groups, action) ? action : "sit";
    if (pose !== drawing.pose) {
      drawing.groups[drawing.pose].style.display = "none";
      drawing.groups[pose].style.display = "";
      drawing.pose = pose;
    }
    drawing.motion.setAttribute("transform", pose === "run" ? "translate(220 0) scale(-1 1)" : "");
  }
  globalThis.HyperFlowerCatArt = Object.freeze({ create, animate });
})();
