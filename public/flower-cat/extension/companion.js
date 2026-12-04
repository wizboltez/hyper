(() => {
  "use strict";

  const art = globalThis.HyperFlowerCatArt;
  const extension = globalThis.chrome?.runtime?.id ? globalThis.chrome : null;
  const demo = document.documentElement.hasAttribute("data-flower-cat-demo");
  if (!art || globalThis.HyperFlowerCat || window !== window.top) return;
  if (demo && extension && location.protocol !== "chrome-extension:") return;

  const options = { petal: "#f8b1db", paused: false, visible: true, sound: true };
  const host = document.createElement("div");

  host.setAttribute("data-flower-cat-companion", "");
  // Inline priorities protect the click-through layer from page-wide CSS resets.
  for (const [property, value] of Object.entries({
    all: "initial", position: "fixed", inset: "0", "z-index": "2147483647",
    "pointer-events": "none", display: "block", overflow: "hidden",
    contain: "strict", "user-select": "none", transition: "none", animation: "none",
  })) host.style.setProperty(property, value, "important");

  const shadow = host.attachShadow({ mode: "open" });
  const sprite = document.createElement("div");
  sprite.style.cssText = "position:absolute;left:0;top:0;pointer-events:none;will-change:transform;transform-origin:center;";
  // The artwork is bundled with the companion and contains only SVG elements.
  const svg = document.createElementNS("http://www.w3.org/2000/svg","svg");
  svg.setAttribute("viewBox","0 0 220 192");
  const drawing = art.createFlowerCat(svg, globalThis.HyperFlowerCatPoses);
  const voice = art.createCatVoice();
  function unlock() { if (options.visible && options.sound && !googleHome()) voice.unlock(); }
  window.addEventListener("pointerdown",unlock,{passive:true});
  window.addEventListener("keydown",unlock);
  svg.style.cssText += ";display:block;width:100%;height:100%;overflow:visible;pointer-events:none";
  const catButton = document.createElement("button");
  catButton.type = "button";
  catButton.setAttribute("aria-label","Miso’s roaming options");
  catButton.setAttribute("aria-expanded","false");
  catButton.style.cssText = "all:unset;display:block;width:100%;height:100%;pointer-events:auto;cursor:pointer";
  catButton.append(svg);
  sprite.append(catButton);
  const choice = document.createElement("button");
  choice.type = "button";
  choice.hidden = true;
  choice.style.cssText = "position:absolute;z-index:1;pointer-events:auto;font:13px system-ui;padding:5px 12px;border:1px solid GrayText;border-radius:16px;background:Canvas;color:CanvasText;cursor:pointer";
  shadow.append(choice);
  function menu(open) {
    choice.hidden = !open;
    catButton.setAttribute("aria-expanded",String(open));
    choice.textContent = options.paused ? "Let her roam" : "Stay here";
    if (open) {
      choice.style.left = clamp(x-45,0,innerWidth-100)+"px";
      choice.style.top = clamp(y+height*.3,0,innerHeight-36)+"px";
      choice.focus({preventScroll:true});
    }
    sync();
  }
  catButton.onclick = () => menu(choice.hidden);
  choice.onclick = () => {
    const paused = !options.paused;
    configure({paused});
    extension?.storage?.local.set({paused});
    menu(false);
    catButton.focus({preventScroll:true});
  };
  shadow.addEventListener("keydown", e => {if(e.key==="Escape"){menu(false);catButton.focus({preventScroll:true});}});
  shadow.append(sprite);
  (document.fullscreenElement || document.documentElement).append(host);

  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
  const visual = window.visualViewport;
  const clamp = (n, lo, hi) => Math.max(lo, Math.min(hi, n));
  const random = (min, max) => min + Math.random() * (max - min);
  const ratio = svg.viewBox.baseVal.height / svg.viewBox.baseVal.width || 0.875;
  const rests = ["sleep", "stand", "play", "stretch", "hug", "sit"];
  const stage = demo ? document.querySelector("[data-flower-cat-stage]") : null;
  let x = 0, y = 0, width = 0, height = 0, bounds;
  let time = 0, phase = 0, elapsed = 0, duration = 2.0;
  let action = "sit", trip = null, visits = 0, facing = 1, desiredFacing = 1, energy = 0;
  let raf = 0, previous = null, disposed = false, called = false;

  function notify() {
    if (demo) window.dispatchEvent(new CustomEvent("flower-cat:action", { detail: { action } }));
  }

  function setAction(next, seconds) {
    const changed = next !== action;
    action = next;
    elapsed = 0;
    duration = seconds;
    if (changed) notify();
  }

  function readBounds() {
    const viewportWidth = visual?.width || document.documentElement.clientWidth || innerWidth;
    const viewportHeight = visual?.height || document.documentElement.clientHeight || innerHeight;
    const preferred = demo ? clamp(viewportWidth * 0.24, 145, 225) : 108;
    width = Math.min(preferred, viewportWidth, viewportHeight / ratio);
    height = width * ratio;
    const margin = Math.min(7, (viewportWidth - width) / 2, (viewportHeight - height) / 2);
    const left = visual?.offsetLeft || 0;
    const top = visual?.offsetTop || 0;
    bounds = {
      left: left + width / 2 + margin, right: left + viewportWidth - width / 2 - margin,
      top: top + height / 2 + margin, bottom: top + viewportHeight - height / 2 - margin,
    };
    sprite.style.width = width + "px";
    sprite.style.height = height + "px";
  }

  function point(px, py) {
    return { x: clamp(px, bounds.left, bounds.right), y: clamp(py, bounds.top, bounds.bottom) };
  }

  function randomDestination(shortHop) {
    if (shortHop) {
      const angle = random(-Math.PI, Math.PI);
      const range = width * random(0.6, 1.2);
      const target = point(x + Math.cos(angle) * range, y + Math.sin(angle) * range * 0.55);
      if (Math.hypot(target.x - x, target.y - y) > width * 0.25) return target;
      return point(x - Math.cos(angle) * range, y - Math.sin(angle) * range * 0.55);
    }
    // Reject very short runs while leaving every region of the window reachable.
    let target;
    for (let i = 0; i < 5; i++) {
      target = point(random(bounds.left, bounds.right), random(bounds.top, bounds.bottom));
      if (Math.hypot(target.x - x, target.y - y) > width * 1.15) break;
    }
    return target;
  }

  function beginTrip(target, hop = false) {
    const dx = target.x - x;
    const dy = target.y - y;
    const distance = Math.hypot(dx, dy);
    const bend = called ? 0 : random(-0.23, 0.23);
    // A quadratic BÃ©zier stays within the bounds of its three control points.
    const middle = point(x + dx * 0.5 - dy * bend, y + dy * 0.5 + dx * bend);
    trip = { start: { x, y }, middle, end: target };
    if (Math.abs(dx) > 4) desiredFacing = Math.sign(dx);
    const seconds = hop ? clamp(distance / (width * 1.12), 0.62, 1.12)
      : Math.max(1, distance / (width * .7));
    setAction(hop ? "pounce" : "run", called ? Math.max(.85, distance / (width * .7)) : seconds);
  }

  function render() {
    sprite.style.transform = "translate3d(" + (x - width / 2).toFixed(2) + "px," +
      (y - height / 2).toFixed(2) + "px,0) scaleX(" + facing.toFixed(3) + ")";
    const cycle = action === "run" ? phase / (2*Math.PI) : elapsed / (action === "stretch" ? duration : 2.2);
    drawing.draw(action,cycle,action === "run",clamp(elapsed/duration,0,1));

  }

  function step(dt) {
    time += dt;
    elapsed += dt;
    if (trip) {
      const u = clamp(elapsed / duration, 0, 1);
      const t = (1 - Math.cos(u * Math.PI)) / 2;
      const a = (1 - t) ** 2, b = 2 * (1 - t) * t, c = t * t;
      const nextX = a * trip.start.x + b * trip.middle.x + c * trip.end.x;
      let nextY = a * trip.start.y + b * trip.middle.y + c * trip.end.y;
      if (action === "pounce") nextY -= Math.sin(Math.PI * t) * width * 0.18;
      nextY = clamp(nextY, bounds.top, bounds.bottom);
      const travelled = Math.hypot(nextX - x, nextY - y);
      if (Math.abs(nextX - x) > dt * 10) desiredFacing = Math.sign(nextX - x);
      phase += travelled / Math.max(1, width * 0.58) * Math.PI * 2;
      const pace = clamp(travelled / Math.max(0.01, dt * width * 1.65), 0, 1);
      energy += (pace - energy) * (1 - Math.exp(-dt * 15));
      x = nextX;
      y = nextY;
      if (u === 1) {
        trip = null;
        const arrivedOnClick = called;
        const rest = called ? "sit" : rests[Math.floor(Math.random()*rests.length)];
        called = false;
        visits++;
        if (rest === "hug") voice.meow();
        setAction(rest, rest === "sleep" ? random(12,28) : arrivedOnClick ? 4 : random(3,8));
      }
    } else {
      energy *= Math.exp(-dt * 14);
      if (elapsed >= duration) {
        const hop = Math.random() < .16;
        beginTrip(randomDestination(hop), hop);
      }
    }
    facing = desiredFacing;
  }

  function canAnimate() {
    return !disposed && choice.hidden && !googleHome() && options.visible && !document.hidden &&
      !reducedMotion.matches && !options.paused;
  }

  function frame(timestamp) {
    raf = 0;
    if (!canAnimate()) { previous = null; return; }
    const dt = previous === null ? 0 : Math.min((timestamp - previous) / 1000, 0.05);
    previous = timestamp;
    step(dt);
    render();
    if (canAnimate()) raf = requestAnimationFrame(frame);
    else previous = null;
  }

  function sync() {
    if (canAnimate()) {
      if (!raf) raf = requestAnimationFrame(frame);
    } else {
      cancelAnimationFrame(raf);
      raf = 0;
      previous = null;
    }
  }

  function googleHome() {
    return /^(www\.)?google\.(?:com|[a-z]{2}|(?:co|com)\.[a-z]{2})$/i.test(location.hostname) && /^\/(?:webhp\/?)?$/.test(location.pathname);
  }
  const scheme = matchMedia("(prefers-color-scheme: dark)");
  function themeChanged() {
    const backgrounds = [document.body, document.documentElement].filter(Boolean).map(el => getComputedStyle(el).backgroundColor);
    const opaque = backgrounds.find(color => /^rgb\(/.test(color));
    const channels = opaque?.match(/[\d.]+/g)?.map(Number);
    const declared = getComputedStyle(document.documentElement).colorScheme;
    const fallback = declared === "dark" || (declared !== "light" && scheme.matches);
    const dark = channels ? channels[0]*.2126 + channels[1]*.7152 + channels[2]*.0722 < 128 : fallback;
    art.setCoatTheme(svg, dark);
  }
  const themes = new MutationObserver(themeChanged);
  for (const el of [document.body,document.documentElement].filter(Boolean)) themes.observe(el,{attributes:true});
  scheme.addEventListener("change",themeChanged);
  themeChanged();
  function routeChanged(){configure();}
  window.navigation?.addEventListener("currententrychange",routeChanged);
  window.addEventListener("popstate",routeChanged);
  function configure(update = {}) {
    for (const key of ["petal"]) {
      if (typeof update[key] === "string" && /^#[0-9a-f]{6}$/i.test(update[key])) options[key] = update[key];
      sprite.style.setProperty("--" + key, options[key]);
    }
    if (typeof update.sound === "boolean") {options.sound=update.sound;voice.enable(update.sound);}
    if (typeof update.paused === "boolean") {
      options.paused = update.paused;
      if (options.paused) settle();
    }
    if (typeof update.visible === "boolean") options.visible = update.visible;
    host.style.setProperty("display", options.visible && !googleHome() ? "block" : "none", "important");
    sync();
  }

  function followClick(event) {
    if (event.composedPath().includes(host)) return;
    if (!choice.hidden) {menu(false);return;}
    if (event.composedPath().some(node => node instanceof Element && node.matches("a,button,input,label,select,textarea,video,audio,[role=button],[role=link],[role=slider],[role=menuitem],[contenteditable=true]"))) return;
    if (event.isTrusted && event.button === 0 && event.detail > 0)
      call(event.clientX, event.clientY, false);
  }

  function call(px, py, vocal = true) {
    if (disposed || !options.visible || options.paused || googleHome()) return false;
    if (vocal) voice.meow();
    const target = point(Number.isFinite(px) ? px : (bounds.left + bounds.right) / 2,
      Number.isFinite(py) ? py : (bounds.top + bounds.bottom) / 2);
    if (reducedMotion.matches) {
      x = target.x;
      y = target.y;
      settle();
    } else {
      called = true;
      beginTrip(target);
    }
    sync();
    return true;
  }

  function settle() {
    trip = null;
    called = false;
    energy = 0;
    facing = desiredFacing;
    setAction("sit", 2);
    render();
  }

  function resize() {
    readBounds();
    const safe = point(x, y);
    x = safe.x;
    y = safe.y;
    if (trip) beginTrip(point(trip.end.x, trip.end.y), action === "pounce");
    render();
  }

  function motionChanged() {
    if (reducedMotion.matches) settle();
    sync();
  }

  function fullscreenChanged() {
    (document.fullscreenElement || document.documentElement).append(host);
    resize();
  }

  function storageChanged(changes, area) {
    if (area !== "local") return;
    const patch = {};
    for (const key of Object.keys(options)) if (changes[key]) patch[key] = changes[key].newValue;
    configure(patch);
  }

  function message(request, _sender, respond) {
    if (request?.type === "flower-cat:call") respond({ ok: call(request.x, request.y) });
    return false;
  }

  function destroy() {
    disposed = true;
    themes.disconnect();
    scheme.removeEventListener("change",themeChanged);
    window.navigation?.removeEventListener("currententrychange",routeChanged);
    window.removeEventListener("popstate",routeChanged);
    window.removeEventListener("click", followClick, true);
    window.removeEventListener("pointerdown",unlock);
    window.removeEventListener("keydown",unlock);
    voice.destroy();
    sync();
    window.removeEventListener("resize", resize);
    visual?.removeEventListener("resize", resize);
    visual?.removeEventListener("scroll", resize);
    document.removeEventListener("visibilitychange", sync);
    document.removeEventListener("fullscreenchange", fullscreenChanged);
    reducedMotion.removeEventListener("change", motionChanged);
    extension?.storage?.onChanged.removeListener(storageChanged);
    extension?.runtime?.onMessage.removeListener(message);
    host.remove();
    delete globalThis.HyperFlowerCat;
  }

  readBounds();
  const stageRect = stage?.getBoundingClientRect();
  const spawn = point(stageRect?.width ? stageRect.left + stageRect.width / 2 : bounds.left * 0.36 + bounds.right * 0.64,
    stageRect?.height ? stageRect.top + stageRect.height / 2 : bounds.top * 0.46 + bounds.bottom * 0.54);
  x = spawn.x;
  y = spawn.y;
  globalThis.HyperFlowerCat = { configure, call, destroy };
  configure();
  render();
  notify();
  window.addEventListener("resize", resize);
  visual?.addEventListener("resize", resize);
  visual?.addEventListener("scroll", resize);
  document.addEventListener("visibilitychange", sync);
  document.addEventListener("fullscreenchange", fullscreenChanged);
  reducedMotion.addEventListener("change", motionChanged);
  if (extension) {
    window.addEventListener("click", followClick, {capture:true, passive:true});
    extension.storage?.onChanged.addListener(storageChanged);
    extension.runtime.onMessage.addListener(message);
    extension.storage?.local.get(options, (saved) => {
      if (!disposed && !extension.runtime.lastError) configure(saved);
    });
  }
})();
