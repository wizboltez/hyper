(() => {
  // Center coordinates on the supplied sheet preserve each rendering, including its repeated icons.
  const rows = [
    [["Tick",109,74],["Bookmark",275,69],["Heart",460,64],["Chat",636,62]],
    [["Play",110,249],["Star",274,247],["Bag",461,242],["Discount",635,239]],
    [["Folder",109,424],["Lock",272,418],["Location",461,416],["Edit",637,413]],
    [["Bag",109,605],["Calendar",275,599],["Menu",461,596],["Show",635,592]],
    [["Paper",110,780],["Lock",275,778],["Camera",463,774],["Wallet",636,772]],
    [["Lock",111,962],["Tick",274,970],["Bookmark",460,964],["Heart",625,960]],
    [["Calendar",115,1144],["Play",275,1145],["Star",459,1143],["Bag",627,1139]],
    [["Lock",115,1322],["Folder",274,1319],["Lock",458,1313],["Location",626,1313]],
  ];
  const actions = {
    bounce: ["scale(1)", "translateY(3px) scale(1.07,.91)", "translateY(-11px) scale(.97,1.05)", "translateY(1px) scale(1.02,.98)", "scale(1)"],
    beat: ["scale(1)", "scale(1.18) rotate(-5deg)", "scale(.99)", "scale(1.1) rotate(2deg)", "scale(1)"],
    swing: ["rotate(0)", "rotate(-13deg) translateY(-3px)", "rotate(8deg) translateY(-2px)", "rotate(-3deg)", "rotate(0)"],
    flip: ["perspective(300px) rotateY(0)", "perspective(300px) rotateY(-22deg) translateY(-4px)", "perspective(300px) rotateY(14deg) translateY(-2px)", "perspective(300px) rotateY(-4deg)", "perspective(300px) rotateY(0)"],
    slide: ["translateX(0)", "translateX(-4px) rotate(-4deg)", "translateX(9px) rotate(5deg)", "translateX(-2px)", "translateX(0)"],
  };
  const kinds = { Tick:"bounce", Bookmark:"flip", Heart:"beat", Chat:"bounce", Play:"slide", Star:"swing", Bag:"swing", Discount:"flip", Folder:"flip", Lock:"swing", Location:"bounce", Edit:"slide", Calendar:"flip", Menu:"bounce", Show:"beat", Paper:"flip", Camera:"beat", Wallet:"flip" };
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const glyphs = [];
  const active = new Map();
  function animate(glyph, delay = 0) {
    if (reduced.matches) return;
    active.get(glyph)?.cancel();
    const animation = glyph.animate(actions[glyph.dataset.motion].map(transform => ({ transform })), {
      duration: 720, delay, easing: "cubic-bezier(.24,.64,.34,1)"
    });
    active.set(glyph, animation);
    animation.onfinish = () => { if (active.get(glyph) === animation) active.delete(glyph); };
  }
  const firstView = new IntersectionObserver(entries => {
    entries.filter(entry => entry.isIntersecting).forEach((entry, index) => {
      animate(entry.target, index * 45);
      firstView.unobserve(entry.target);
    });
  }, { threshold: .75 });
  for (const [label, x, y] of rows.flat()) {
    const tile = document.createElement("button");
    tile.type = "button";
    tile.className = "tile";
    tile.setAttribute("aria-label", "Animate " + label);
    const glyph = document.createElement("span");
    glyph.className = "glyph";
    glyph.dataset.motion = kinds[label];
    glyph.style.backgroundPosition = (50 - x) + "px " + (50 - y) + "px";
    const caption = document.createElement("span");
    caption.textContent = label;
    tile.append(glyph, caption);
    tile.addEventListener("pointerenter", event => { if (event.pointerType === "mouse") animate(glyph); });
    tile.addEventListener("focus", () => animate(glyph));
    tile.addEventListener("click", () => animate(glyph));
    document.getElementById("sheet").append(tile);
    glyphs.push(glyph);
    firstView.observe(glyph);
  }
  document.getElementById("replay").addEventListener("click", () => glyphs.forEach((glyph, i) => animate(glyph, i * 40)));
  reduced.addEventListener("change", () => { if (reduced.matches) { for (const a of active.values()) a.cancel(); active.clear(); } });
})();
