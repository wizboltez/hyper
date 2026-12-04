(() => {
  "use strict";

  // All coordinates are in the same little stage, with the toes resting at y=117.
  const coat = "url(#flowercat-coat) #111013";
  const face = "url(#flowercat-face) #151417";
  const ink = "#141316";
  const farInk = "#111013";
  const turn = Math.PI * 2;
  const cache = new WeakMap();

  const round = (n) => Math.round(n * 100) / 100;
  const wave = Math.sin;
  const ease = (x) => x * x * (3 - 2 * x);
  const clamp = (x, low, high) => Math.min(high, Math.max(low, x));
  const move = (x, y) => `translate(${round(x)} ${round(y)})`;
  const groupTransform = ([x, y, angle, scaleX = 1, scaleY = scaleX]) =>
    `${move(x, y)} rotate(${round(angle)}) scale(${round(scaleX)} ${round(scaleY)})`;

  function flowerOutline() {
    // Two Bezier arcs per petal make soft lobes with a small inward fold at each join.
    function point(x, y, angle) {
      return [round(x * Math.cos(angle) - y * wave(angle)), round(x * wave(angle) + y * Math.cos(angle))].join(" ");
    }
    const shoulderX = 18 * wave(Math.PI / 5);
    const shoulderY = -18 * Math.cos(Math.PI / 5);
    let path = `M ${point(-shoulderX, shoulderY, 0)}`;
    for (let i = 0; i < 5; i++) {
      const angle = i * turn / 5;
      path += ` C ${point(-17, -26, angle)} ${point(-8.2, -31.5, angle)} ${point(0, -31.5, angle)}`;
      path += ` C ${point(8.2, -31.5, angle)} ${point(17, -26, angle)} ${point(shoulderX, shoulderY, angle)}`;
    }
    return path + " Z";
  }

  const petals = flowerOutline();
  function legMarkup(id, color, width) {
    return `<path data-part="${id}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"/>`;
  }
  function footMarkup(id, color) {
    return `<g data-part="${id}"><path fill="${color}" d="M-8-2.5C-7.1-7.6-1.2-8.7 4.1-6.6 8.2-5 11-1.8 10.3 1.7 9.4 6.1 4.3 7.2-1.8 6.3-7.3 5.6-9.2 2.2-8-2.5Z"/></g>`;
  }

  const markup = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 140" width="160" height="140" style="display:block;width:100%;height:100%;overflow:visible" aria-hidden="true" focusable="false">
    <defs>
      <linearGradient id="flowercat-coat" x1="0.24" y1="0" x2="0.73" y2="1" gradientUnits="objectBoundingBox">
        <stop stop-color="#302e32"/><stop offset=".36" stop-color="#1c1b1e"/><stop offset=".8" stop-color="#0f0e10"/><stop offset="1" stop-color="#0b0a0b"/>
      </linearGradient>
      <linearGradient id="flowercat-face" x1=".25" y1="0" x2=".63" y2="1">
        <stop stop-color="#373538"/><stop offset=".31" stop-color="#252427"/><stop offset=".74" stop-color="#111013"/><stop offset="1" stop-color="#0b0a0c"/>
      </linearGradient>
    </defs>
    <ellipse data-part="shadow" cx="82" cy="122" rx="38" ry="3.5" fill="#29212b" opacity=".09"/>
    <path data-part="tail" d="M65 94C49 111 36 119 26 114S15 103 12 103" fill="none" stroke="#151417" stroke-width="11.5" stroke-linecap="round"/>
    ${legMarkup("hindFar", farInk, 13)}${footMarkup("hindFarFoot", farInk)}
    ${legMarkup("frontFar", farInk, 10.5)}
    <g data-part="body" transform="translate(76 82) rotate(-58)">
      <path fill="${coat}" d="M-37-2C-37-16-26-24-9-24 5-24 17-20 28-16 39-12 43-5 39 5 36 15 21 22 4 24-13 28-32 23-36 11-38 6-38 2-37-2Z"/>
    </g>
    ${legMarkup("hindNear", ink, 16)}${footMarkup("hindNearFoot", ink)}
    ${legMarkup("frontNear", ink, 12.5)}
    <g data-part="flower" transform="translate(102 85) rotate(6) scale(.85)">
      <path d="${petals}" fill="var(--petal, #f5acdb)"/>
      <path d="M-8.1-8.2Q-.5-5.6 7.3-7.8 6.3.5 8.1 7.8.1 5.8-7.8 8.1-5.6-.3-8.1-8.2Z" fill="var(--center, #fff09a)"/>
    </g>
    <g data-part="head" transform="translate(97 43)">
      <path fill="${face}" d="M-22.9-3.3C-22.2-8.5-18.7-12.5-14.1-16.3L-9.4-26.4Q-7.7-30.8-4.7-26.8L1.4-19.4Q5.4-19.9 8.3-19.2L14.1-26.8Q16.8-30.3 18.5-25.9L21.8-13.4C26.5-8.4 28.5-3.2 27.2 2.6 25.2 11.6 16.1 16.6 3.1 16.9-11.6 17.4-23.3 13.3-23.7 3.2Q-24-.3-22.9-3.3Z"/>
      <path d="M-10.4-19.2-7.9-24.2-4.4-19.9Q-7.4-20.2-10.4-19.2ZM12.4-19.4 15.6-23.8 17.1-18.5Z" fill="#484449" opacity=".63"/>
      <g data-part="eyes">
        <ellipse cx="-4.3" cy="-.7" rx="6.25" ry="6.65" fill="#fffefa"/>
        <ellipse cx="11.1" cy="-.65" rx="6.1" ry="6.45" fill="#fffefa"/>
        <g data-part="pupils" fill="#111013">
          <ellipse cx="-3.75" cy="-.5" rx="3.65" ry="3.85"/>
          <ellipse cx="11.65" cy="-.45" rx="3.55" ry="3.75"/>
        </g>
      </g>
    </g>
    ${footMarkup("frontFarFoot", farInk)}${footMarkup("frontNearFoot", "#1a191c")}
  </svg>`;

  // A leg is shoulder/hip, elbow/knee, then toe and toe angle. The upper leg
  // remains attached to the body as weight travels into the planted foot.
  function walkingLeg(hipX, hipY, restX, stride, phase, rear, bounce) {
    const flight = Math.max(0, wave(phase));
    const reach = -Math.cos(phase) * stride;
    const x = restX + reach;
    const y = 115 - 12 * flight * flight;
    const kneeX = (hipX + x) * .5 + (rear ? 6 + 10 * flight : -4 - 4 * flight);
    const kneeY = (hipY + y) * .5 - (rear ? 6 : 1) - flight * 6;
    return [hipX, hipY + bounce, kneeX, kneeY, x, y, -16 * flight - 11 * Math.cos(phase)];
  }

  function runPose(t, p, energy) {
    const stride = 9 + energy * 10;
    const beat = wave(p * 2 - .55);
    const thrust = wave(p);
    const bob = beat * (1.2 + energy) - 1.3;
    return {
      body: [73 + thrust * 1.2, 84 + bob, -13 + thrust * 4, 1 + thrust * .035, .93 - thrust * .025],
      head: [111 + thrust, 64 + bob * .77, 3 + wave(p - .34) * 3, .99, .99],
      flower: [103.6 + thrust * 1.7, 89.5 + bob, -12 + wave(p - .58) * 8, .77, .77],
      tail: [49, 84 + bob, 27, 87 + 6 * wave(p - .5), 21, 69 + 7 * wave(p - .9), 12, 69 + 8 * wave(p - 1.3), 9, 68 + 8 * wave(p - 1.4), 7, 72 + 7 * wave(p - 1.6), 8, 75 + 6 * wave(p - 1.7)],
      hindFar: walkingLeg(54, 88, 51, stride * .89, p + 1.35, true, bob),
      frontFar: walkingLeg(93, 83, 103, stride, p + Math.PI + 1.24, false, bob),
      hindNear: walkingLeg(56, 91, 52, stride, p, true, bob),
      frontNear: walkingLeg(87, 83, 99, stride, p + Math.PI, false, bob),
      gaze: [1.0 + .3 * wave(t * 1.7), -.35],
      shadow: [77, 34 - beat * 1.7, .09],
    };
  }

  function sitPose(t) {
    const breath = wave(t * 2.65) * .8;
    const sway = wave(t * 1.6);
    return {
      body: [74, 82 + breath * .4, -61 + .6 * sway, 1.02, .94],
      head: [94.5, 46 + breath, -4 + sway * 2.6, 1, 1],
      flower: [101, 83 + breath, 8 + sway * 3, .91, .91],
      tail: [62, 97, 52, 112, 36, 122, 25, 115, 19, 111, 15, 104 + sway * 3, 11, 106 + sway * 4],
      hindFar: [66, 97, 69, 111, 88, 115, -6],
      frontFar: [98, 73, 114, 74, 121, 87 + breath, -70],
      hindNear: [62, 100, 59, 113, 71, 116, 1],
      frontNear: [79, 68, 74, 78, 84, 84 + breath, 41],
      gaze: [.35 + .75 * wave(t * .67), -.05 + .3 * wave(t * .91)],
      shadow: [72, 33, .09],
    };
  }

  function playPose(t, progress) {
    const pose = sitPose(t);
    // Toss, follow with the chin, catch with both paws, then hug the flower.
    const toss = Math.sin(clamp((progress - .14) / .65, 0, 1) * Math.PI);
    const pat = wave(progress * Math.PI * 4) * toss;
    pose.body = [72 - toss * 3, 83, -58 - toss * 8, 1, .94];
    pose.head = [93 - toss * 5, 46 - toss * 2, -5 - toss * 10, 1, 1];
    pose.flower = [101 + toss * 21, 83 - toss * 38, 8 + toss * 45 + pat * 5, .91, .91];
    pose.frontFar = [96, 73, 112 + toss * 4, 71, 120 + toss * 4, 86 - toss * 16, -69 + pat * 5];
    pose.frontNear = [79, 68, 77 + toss * 5, 77, 84 + toss * 18, 84 - toss * 19, 38 - toss * 69];
    pose.gaze = [.4 + toss * 1.6, -.15 - toss * 1.1];
    return pose;
  }

  function stretchPose(t, progress) {
    const reach = wave(Math.PI * progress);
    const breath = wave(t * 2.4);
    return {
      body: [73, 86 - reach * 2, 9 + reach * 12, 1.02 + reach * .07, .86],
      head: [108 + reach * 6, 81 + reach * 9 + breath * .7, 4 - reach * 9, .98, .98],
      flower: [97 + reach * 9, 99 + reach * 3, 9 + reach * 9, .72, .7],
      tail: [48, 81, 30, 74, 34, 50, 23, 44, 18, 40, 14, 40 + breath * 2, 12, 44 + breath * 2],
      hindFar: [54, 87, 54, 101, 55, 114, 2],
      frontFar: [94, 91, 111, 105, 128 + reach * 3, 112, -7],
      hindNear: [49, 86, 55, 100, 45, 115, 2],
      frontNear: [89, 92, 100, 111, 119 + reach * 6, 116, -4],
      gaze: [1, -.4],
      shadow: [80, 40, .09],
    };
  }

  function pouncePose(t, progress) {
    const leap = wave(clamp((progress - .15) / .72, 0, 1) * Math.PI);
    const coil = 1 - leap;
    const lift = leap * 22;
    const pose = runPose(t, progress * turn, .4);
    pose.body = [70 + leap * 2, 88 + coil * 4 - lift, -10 - leap * 5, 1 + leap * .1, .85 + leap * .07];
    pose.head = [104 + leap * 6, 70 + coil * 4 - lift, -3 - leap * 4, 1, 1];
    pose.flower = [100 + leap * 4, 94 - lift, 5 - leap * 27, .78, .8];
    pose.hindFar = [52, 91 - lift, 61, 97 - lift, 50 - leap * 15, 113 - lift * 1.2, -5 + leap * 16];
    pose.hindNear = [49, 92 - lift, 66, 101 - lift, 50 - leap * 12, 115 - lift * .97, -8 + leap * 12];
    pose.frontFar = [93, 88 - lift, 107, 94 - lift, 110 + leap * 23, 112 - lift * 1.3, -6 - leap * 3];
    pose.frontNear = [88, 89 - lift, 95 + leap * 6, 102 - lift, 100 + leap * 22, 115 - lift * 1.08, -8 - leap * 13];
    pose.tail = [48, 91 - lift, 26, 90 - lift, 28, 64 - lift, 14, 64 - lift * .8, 9, 64 - lift * .7, 7, 67 - lift * .6, 8, 71 - lift * .6];
    pose.shadow = [77, 34 - leap * 10, .09 - leap * .055];
    return pose;
  }

  function sample(action, t, phase, energy, progress) {
    switch (action) {
      case "run": return runPose(t, phase, energy);
      case "play": return playPose(t, progress);
      case "stretch": return stretchPose(t, progress);
      case "pounce": return pouncePose(t, progress);
      default: return sitPose(t);
    }
  }

  function drawLeg(nodes, name, [x, y, kx, ky, fx, fy, angle]) {
    const bendX = (kx + fx) * .5;
    const bendY = (ky + fy) * .5;
    nodes[name].setAttribute("d", `M${round(x)} ${round(y)}Q${round(kx)} ${round(ky)} ${round(bendX)} ${round(bendY)}T${round(fx)} ${round(fy)}`);
    nodes[name + "Foot"].setAttribute("transform", `${move(fx, fy)} rotate(${round(angle)})`);
  }

  function animate(svg, state) {
    let entry = cache.get(svg);
    if (!entry) {
      const nodes = {};
      for (const node of svg.querySelectorAll("[data-part]")) nodes[node.dataset.part] = node;
      entry = {nodes, action: null, last: null, from: null, since: 0};
      cache.set(svg, entry);
    }
    const {time = 0, phase = 0, action = "sit", energy = 1, progress = 0} = state;
    const pose = sample(action, time, phase, clamp(energy, 0, 1), clamp(progress, 0, 1));
    if (action !== entry.action) {
      entry.from = entry.last;
      entry.since = time;
      entry.action = action;
    }
    if (entry.from) {
      const weight = ease(clamp((time - entry.since) / .34, 0, 1));
      if (weight === 1) entry.from = null;
      else {
        for (const key of Object.keys(pose)) {
          const old = entry.from[key], next = pose[key];
          for (let i = 0; i < next.length; i++) next[i] = old[i] + (next[i] - old[i]) * weight;
        }
      }
    }
    entry.last = pose;
    const n = entry.nodes;
    for (const key of ["body", "flower", "head"]) n[key].setAttribute("transform", groupTransform(pose[key]));
    for (const name of ["hindFar", "frontFar", "hindNear", "frontNear"]) drawLeg(n, name, pose[name]);
    const tail = pose.tail.map(round);
    n.tail.setAttribute("d", `M${tail[0]} ${tail[1]}C${tail.slice(2, 8).join(" ")}C${tail.slice(8).join(" ")}`);
    n.shadow.setAttribute("cx", round(pose.shadow[0]));
    n.shadow.setAttribute("rx", round(pose.shadow[1]));
    n.shadow.setAttribute("opacity", Math.round(pose.shadow[2] * 1000) / 1000);
    n.pupils.setAttribute("transform", move(...pose.gaze));
    const blinkAt = (time + .8) % 5.3;
    const secondBlink = (time + .55) % 15.9;
    const blink = Math.max(0, 1 - Math.min(Math.abs(blinkAt - 3.1), Math.abs(secondBlink - 3.13)) / .105);
    n.eyes.setAttribute("transform", `translate(0 -.5) scale(1 ${round(1 - ease(blink) * .93)}) translate(0 .5)`);
  }

  globalThis.HyperFlowerCatArt = Object.freeze({markup, animate});
})();
