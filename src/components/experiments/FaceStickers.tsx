"use client";

import { useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent } from "react";

const faces = [
  { id: "lime", name: "Lime headphones", hair: "#a8e343", skin: "#efbd97", accent: "#eeebe3", tilt: -5 },
  { id: "devil", name: "Lemon devil", hair: "#f6eb62", skin: "#f8b9e8", accent: "#f64267", tilt: 4 },
  { id: "silver", name: "Silver stargazer", hair: "#c9c8c7", skin: "#bc8c72", accent: "#ffed60", tilt: -3 },
  { id: "cap", name: "Blue cap", hair: "#438fd2", skin: "#f7cfcc", accent: "#fff5e9", tilt: 4 },
  { id: "clips", name: "Star clips", hair: "#242323", skin: "#f6e9d6", accent: "#62dfb6", tilt: -2 },
  { id: "spikes", name: "Cherry spikes", hair: "#f03a40", skin: "#f8d7b0", accent: "#63e3c1", tilt: 3 },
  { id: "shades", name: "Berry shades", hair: "#202020", skin: "#fff6ef", accent: "#f48dd8", tilt: -4 },
  { id: "beanie", name: "Pink headphones", hair: "#f68dd1", skin: "#966c53", accent: "#f0e9e4", tilt: 3 },
  { id: "orange", name: "Tangerine stargazer", hair: "#ff922e", skin: "#a0e68a", accent: "#ffea55", tilt: -3 },
] as const;

export type FaceDesign = (typeof faces)[number]["id"];
type Palette = { hair: string; skin: string; accent: string };
const ink = "#17141a";
const head = "M30 69C18 61 10 69 11 80C12 91 22 100 34 94C43 103 58 111 79 112C99 113 116 106 129 94C142 99 151 88 149 78C147 69 141 64 132 67C132 47 107 35 80 35C54 35 32 47 30 69Z";
const earCreases = "M17 79Q21 72 27 79Q30 82 29 84Q24 79 22 85M143 78Q139 73 135 79Q132 82 133 84Q138 79 139 84";
const haircuts: Record<FaceDesign, string> = {
  lime: "M21 77C15 47 33 20 60 17Q72 14 80 19C101 9 124 22 134 42Q143 58 137 77L125 82Q127 67 119 56Q116 65 107 71Q110 58 103 50Q101 62 89 66Q94 50 81 43Q62 52 71 72Q57 68 56 54Q45 59 42 75Q35 74 34 65Q29 72 30 82Z",
  devil: "M24 77C23 65 23 56 28 43Q36 20 61 18Q69 16 75 18Q71 10 76 11Q80 11 83 17Q87 11 91 13L88 18C113 14 132 35 134 57Q136 68 134 78Q127 77 121 65L123 75Q112 72 105 59L109 70Q92 66 82 46Q79 60 64 70L65 63Q60 69 53 73L54 65Q44 80 30 81Z",
  silver: "M24 79C12 70 12 44 26 29Q39 16 49 21C69 0 103 3 123 17Q147 35 142 60L135 79Q130 76 126 65L125 75Q114 70 110 58Q109 65 112 70Q95 67 92 55Q88 62 91 70Q65 68 54 54Q52 68 41 75L42 64Q36 81 26 81Z",
  cap: "M25 77C20 66 15 42 21 29Q27 15 39 15C54 16 64 31 83 29C100 29 114 15 128 14Q141 13 145 29C147 39 138 57 134 73Q116 63 83 65C55 65 37 70 25 77Z",
  clips: "M22 78C14 54 30 28 54 21Q67 16 78 20C86 10 102 14 114 20Q141 33 143 54Q146 67 137 80Q135 69 126 63Q125 73 117 75Q119 66 111 58Q109 71 96 75Q104 59 92 51Q86 48 82 61Q80 69 85 77Q69 72 69 59Q59 63 58 72Q50 72 48 66Q43 73 48 82Q38 79 32 73Q27 71 22 78Z",
  spikes: "M23 80Q21 71 9 68Q25 66 17 37Q29 45 35 35Q40 28 37 16Q49 28 61 20Q67 16 70 7Q78 20 88 18Q95 18 101 8Q105 24 117 23Q124 23 131 16Q127 42 149 36Q137 54 154 65Q140 66 131 81Q122 78 119 60L48 58Q43 75 34 79Q28 82 23 80Z",
  shades: "M19 78C15 47 28 24 51 17Q82 4 111 15Q141 27 144 57Q145 69 138 78Q112 79 88 72Q63 67 52 57Q45 73 30 80Z",
  beanie: "M20 79C17 46 35 20 65 16Q97 8 120 25Q141 43 140 80Q128 70 86 69Q45 69 23 81Z",
  orange: "M23 78C19 49 38 24 61 20Q73 17 81 20C105 9 132 28 140 49Q146 64 137 80Q135 68 133 62L127 75L116 72L113 61L109 70L99 69L96 58L92 69L83 69L78 57L78 69L66 71L63 61L60 73L51 76L48 66L46 76L38 78L36 70L33 81Z",
};
const tails: Partial<Record<FaceDesign, string>> = {
  devil: "M29 65L15 48L17 65L4 66L17 72L8 83L24 79ZM129 66L149 45L141 66L156 68L143 74L151 85L134 80Z",
  cap: "M32 92L28 105L35 101L37 106L40 101L45 106L46 98ZM115 98L121 106L122 101L128 106L128 100L133 102L130 92Z",
  clips: "M32 88Q31 103 21 109Q31 109 38 104L35 112Q43 111 47 105L46 112Q55 111 59 104ZM111 101Q116 110 126 110L123 104L135 107L131 101Q141 103 146 97L133 89Z",
  shades: "M25 88Q28 102 21 111Q36 112 46 99ZM119 96Q125 109 138 108Q130 101 133 89Z",
  orange: "M24 88L4 98L19 100L13 110L26 106L28 118L42 94ZM120 94L135 116L137 105L151 107L144 98L156 97L137 88Z",
};
const horns = "M39 41L20 17L44 31Q46 35 39 41ZM119 32L140 15L126 42Q120 41 119 32Z";
const antennae = "M51 47Q43 18 22 13M111 46Q119 18 140 12";
const star = "M0 -7L2 -2L7 -2L3 1L5 7L0 4L-5 7L-3 1L-7 -2L-2 -2Z";
const band = "M16 82C13 51 33 22 61 18Q84 12 103 20C126 28 143 50 145 79L137 82C135 53 119 31 96 25Q70 18 48 31Q23 45 23 83Z";
const cups = "M28 77C23 67 14 65 9 72C2 81 9 100 20 105Q32 110 34 97Q34 87 28 77ZM132 78C137 68 147 65 152 72C158 81 151 100 140 104Q128 109 128 97Q127 87 132 78Z";
const lenses = "M38 80C42 73 57 75 69 83C78 89 79 98 73 102C65 108 48 103 41 96Q35 89 38 80ZM85 89C89 81 101 74 112 74C124 73 129 82 124 91C119 101 102 107 92 104Q81 101 85 89Z";
const eye = "M0 1C5 -5 17 -7 26 0Q29 3 30 8C25 1 22 1 21 1Q20 13 12 14Q1 14 2 2Z";
const eyeSpark = "M0 1C5 -5 18 -7 25 -2Q26 7 18 13Q7 20 2 12Q0 7 0 1Z";
const starEye = "M11 -1Q12 5 20 5Q13 8 12 14Q10 8 5 8Q10 5 11 -1Z";

function EarringStars({ color }: { color: string }) {
  return <g fill={color}><path d={antennae} fill="none"/><path d={star} transform="translate(20 12) rotate(-14) scale(1.42)"/><path d={star} transform="translate(141 11) rotate(7) scale(1.42)"/></g>;
}

function Headphones({ accent }: { accent: string }) {
  return <><path d={band} fill={accent}/><path d={cups} fill={accent}/><g fill={ink} strokeWidth="1"><path d={star} transform="translate(20 87) rotate(9) scale(1.5)"/><path d={star} transform="translate(141 86) rotate(-6) scale(1.42)"/></g></>;
}

function Glasses({ color }: { color: string }) {
  return <><path d="M40 84L27 77M121 83L137 73M74 89Q80 85 87 88" fill="none" strokeWidth="4"/><path d="M39 83L28 78M122 82L136 74M75 89Q80 86 86 88" fill="none" stroke={color} strokeWidth="1.7"/><path d={lenses} fill={color}/><g fill={ink} stroke="none"><ellipse cx="57" cy="90" rx="16" ry="9.3" transform="rotate(23 57 90)"/><ellipse cx="105" cy="89" rx="17.3" ry="9.4" transform="rotate(-24 105 89)"/></g></>;
}

function Barrette({ accent }: { accent: string }) {
  return <><g transform="translate(42 43) rotate(-39)" strokeWidth="1.6"><rect x="-3" y="-5" width="4.8" height="9" rx="1" fill={accent}/><rect x="4" y="-6" width="2.8" height="8" rx="1" fill="#f69dcb"/></g><path d={star} transform="translate(122 43) rotate(12) scale(.82)" fill="#ffe464" strokeWidth="1.9"/></>;
}

function SparkEye({ x, y, angle = 0 }: { x: number; y: number; angle?: number }) {
  return <g transform={`translate(${x} ${y}) rotate(${angle})`}><path d={eyeSpark} fill={ink}/><path d={starEye} fill="white" stroke="none"/></g>;
}

function Expression({ design }: { design: FaceDesign }) {
  const closed = design === "devil";
  const wink = design === "silver" || design === "orange";
  const shades = design === "cap" || design === "shades";
  const spikes = design === "spikes";
  const glitter = design === "clips" || spikes;
  return <>
    <path fill="none" d={spikes ? "M68 79l5 3M91 81l6 -4" : shades ? "M68 76l5 3M91 79l6 -4" : closed || wink || glitter ? "M68 78l5 3M91 79l5 -3" : "M64 78q5 -2 9 1M94 79q4 -4 9 -3"}/>
    <g className="fs-eyes" style={{ transformOrigin:"center", transformBox:"fill-box" }}>
      {closed ? <path fill="none" d="M48 90Q52 78 62 83Q69 86 72 92M92 91Q94 81 105 81Q113 81 116 86"/> :
        wink ? <><path fill="none" d="M47 88Q60 84 75 93Q62 89 56 93"/><SparkEye x={93} y={85} angle={-12}/></> :
        glitter ? <><SparkEye x={50} y={spikes ? 88 : 85} angle={spikes ? 21 : 9}/><SparkEye x={94} y={87} angle={spikes ? -20 : -12}/>{spikes && <path fill="none" strokeWidth="2.8" d="M48 82l30 15M92 95l24 -17"/>}</> :
        shades ? null : <g fill={ink}><path d={eye} transform="translate(44 84) rotate(9)"/><path d={eye} transform="translate(120 82) scale(-1 1) rotate(8)"/></g>}
    </g>
    {closed || design === "orange" ? <><path d="M80 103q4 4 8 -1" fill="none"/><path d="M86 103q4 -6 6 -1q1 4 -4 3Z" fill="#ef749c" strokeWidth="1.5"/></> :
      design === "clips" || design === "beanie" ? <path d="M79 101q3 8 7 0" fill="none"/> :
      design === "lime" ? <path d="M79 101q1 4 4 1q3 2 7 0" fill="none"/> :
      design === "cap" ? <path d="M79 103q3 -6 8 0" fill="none"/> :
      spikes ? <path d="M80 104l6 -1" fill="none"/> : <circle cx="82" cy="103" r=".95" fill={ink} stroke="none"/>}
  </>;
}

function peel(paper: Element | null, direction = 1, delay = 0) {
  if (!paper || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  paper.getAnimations().forEach(animation => animation.cancel());
  paper.animate([
    { transform: "none" },
    { transform: "translateY(2px) scale(1.025,.97)", offset: .12 },
    { transform: `translateY(-10px) rotate(${direction * 9}deg) skewX(${direction * 3}deg) scale(1.045)`, offset: .42 },
    { transform: `translateY(-2px) rotate(${direction * -2}deg)`, offset: .74 },
    { transform: "none" },
  ], { duration: 670, delay, easing: "cubic-bezier(.26,.61,.38,1)" });
}

/** A single resolution-independent sticker. Its palette and size belong to this instance. */
export function FaceSticker({ design = "lime", hair, skin, accent, size = "100%", style, decorative = false }: {
  design?: FaceDesign; hair?: string; skin?: string; accent?: string;
  size?: number | string; style?: CSSProperties; decorative?: boolean;
}) {
  const defaults = faces.find(face => face.id === design)!;
  const colors = { hair: hair ?? defaults.hair, skin: skin ?? defaults.skin, accent: accent ?? defaults.accent };
  const headphones = design === "lime" || design === "beanie";
  const aerials = design === "silver" || design === "orange";
  const horned = design === "devil" || design === "shades";
  const tailsPath = tails[design];
  const svg = useRef<SVGSVGElement>(null);

  function emote() {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const eyes = svg.current?.querySelector(design === "cap" || design === "shades" ? ".fs-glasses" : ".fs-eyes");
    if (!eyes || eyes.getAnimations().length) return;
    const poses = design === "devil" ? ["translateY(0)", "translateY(-2px)", "translateY(0)"] :
      design === "cap" || design === "shades" ? ["rotate(0deg)", "rotate(-5deg)", "rotate(0deg)"] :
      ["scaleY(1)", "scaleY(.16)", "scaleY(1)"];
    eyes.animate(poses.map(transform => ({ transform })), { duration: 370, easing: "ease-in-out" });
  }
  return <svg ref={svg} xmlns="http://www.w3.org/2000/svg" viewBox="0 -3 160 128" width={size}
    role={decorative ? undefined : "img"} aria-hidden={decorative || undefined} aria-label={decorative ? undefined : defaults.name}
    onPointerEnter={emote} onPointerDown={emote} onClick={decorative ? undefined : () => peel(svg.current?.firstElementChild ?? null)}
    style={{ display: "block", maxWidth: "100%", overflow: "visible", ...style }}>
    <g data-fs-paper="" strokeLinecap="round" strokeLinejoin="round" style={{ transformBox: "fill-box", transformOrigin: "50% 85%" }}>
      <g fill="#fffefa" stroke="#fffefa" strokeWidth="7">
        {tailsPath && <path d={tailsPath}/>}<path d={head}/><path d={haircuts[design]}/>
        {aerials && <EarringStars color="#fffefa"/>}{horned && <path d={horns}/>}
        {headphones && <><path d={band}/><path d={cups}/></>}{design === "beanie" && <ellipse cx="80" cy="13" rx="5.5" ry="2.8"/>}
      </g>
      <g stroke={ink} strokeWidth="2.1">
        {tailsPath && <path d={tailsPath} fill={design === "cap" ? ink : colors.hair}/>}
        <path d={head} fill={colors.skin}/><path d={earCreases} fill="none" strokeWidth="1.65"/>
        <path d={haircuts[design]} fill={colors.hair}/>
        {design === "beanie" && <><ellipse cx="80" cy="13" rx="5.5" ry="2.8" fill={colors.hair}/><path d="M28 61Q82 44 134 59" fill="none"/></>}
        {aerials && <EarringStars color={colors.accent}/>}
        {horned && <path d={horns} fill={design === "shades" ? "#f34863" : colors.accent}/>}
        {(design === "clips" || design === "spikes") && <Barrette accent={colors.accent}/>}
        <g style={{ transformOrigin: "center", transformBox: "fill-box" }}><Expression design={design}/></g>
        {(design === "shades" || design === "cap") && <g className="fs-glasses" style={{transformOrigin:"center",transformBox:"fill-box"}}><Glasses color={colors.accent}/></g>}
        {headphones && <Headphones accent={colors.accent}/>}
      </g>
    </g>
  </svg>;
}

type Position = { x: number; y: number };
type FaceInstance = Palette & Position & { id: FaceDesign };

const clamp = (value: number) => Math.min(1, Math.max(0, value));
const initialInstances: FaceInstance[] = faces.map((face, i) => ({
  id: face.id, hair: face.hair, skin: face.skin, accent: face.accent,
  x: [.16, .5, .84][i % 3], y: [.04, .50, .96][Math.floor(i / 3)],
}));

const sheetStyle = `
.fs-sheet {display:flex;flex-direction:column;width:100%;height:100%;min-width:0;min-height:0;color:#282323;background:#faf6ef;overflow:hidden;isolation:isolate}
.fs-board {position:relative;flex:1;min-height:0;container-type:size;overflow:hidden;background-color:#f5f0e8;background-image:radial-gradient(#d8cfc2 .75px,transparent .95px);background-size:13px 13px}
.fs-piece {position:absolute;display:block;width:min(26cqw,37cqh);aspect-ratio:160/128;margin:0;padding:2px;box-sizing:border-box;user-select:none;-webkit-user-select:none;-webkit-tap-highlight-color:transparent}
button.fs-piece {font:inherit;touch-action:none;cursor:grab;background:none;border:0;border-radius:18%;outline-offset:-1px}
button.fs-piece:active {cursor:grabbing}
button.fs-piece:focus-visible {outline:2px dashed #77546b}
.fs-piece svg {width:100%;height:100%;filter:drop-shadow(0 1.5px 1.4px #503e322b);transition:filter .16s ease}
button.fs-piece[aria-pressed=true] svg {filter:drop-shadow(0 2px 1.4px #49312655)}
.fs-eyes,.fs-glasses {transform-box:fill-box;transform-origin:center}
.fs-tools {display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:4px 12px;padding:6px clamp(8px,2%,18px);background:#fcf9f4;border-top:1px solid #ddd6cc;color:#302923;text-align:left;line-height:1.25}
.fs-tools select {max-width:100%;min-height:28px;background:transparent;border:0;color:inherit;font:inherit;font-size:12px;font-weight:600;cursor:pointer}
.fs-peel {background:transparent;border:1px solid #d6cbc1;border-radius:5px;color:inherit;cursor:pointer;font:inherit;font-size:11px;padding:4px 8px;white-space:nowrap}
.fs-swatches {display:flex;align-items:center;gap:10px}
.fs-swatches label {display:inline-flex;align-items:center;gap:4px;font:inherit;font-size:11px;cursor:pointer}
.fs-swatches input {appearance:none;width:20px;height:20px;padding:0;border:1px solid #0002;border-radius:50%;overflow:hidden;background:transparent;cursor:pointer}
.fs-swatches input::-webkit-color-swatch-wrapper {padding:0}
.fs-swatches input::-webkit-color-swatch,.fs-swatches input::-moz-color-swatch {border:0;border-radius:50%}
.fs-tools :focus-visible {outline:2px solid #77546b;outline-offset:2px}
@media (prefers-reduced-motion: reduce){.fs-piece svg {transition:none}}
`;

export function FaceStickers({ fullSize = false }: { fullSize?: boolean }) {
  const [instances, setInstances] = useState(initialInstances);
  const [selected, setSelected] = useState<FaceDesign>("lime");
  const [order, setOrder] = useState(() => faces.map(face => face.id));
  const board = useRef<HTMLDivElement>(null);
  const gesture = useRef<{ id: FaceDesign; pointer: number; offsetX: number; offsetY: number; startX: number; startY: number; dragged: boolean } | null>(null);
  const current = instances.find(piece => piece.id === selected)!;

  function update(id: FaceDesign, change: Partial<Omit<FaceInstance, "id">>) {
    setInstances(pieces => pieces.map(piece => piece.id === id ? { ...piece, ...change } : piece));
  }
  function pick(id: FaceDesign) {
    setSelected(id);
    setOrder(previous => previous[previous.length - 1] === id ? previous : [...previous.filter(key => key !== id), id]);
  }
  function start(event: PointerEvent<HTMLButtonElement>, id: FaceDesign) {
    if (event.button !== 0 || gesture.current) return;
    const rect = event.currentTarget.getBoundingClientRect();
    gesture.current = { id, pointer: event.pointerId, offsetX: event.clientX - rect.left, offsetY: event.clientY - rect.top,
      startX: event.clientX, startY: event.clientY, dragged: false };
    event.currentTarget.setPointerCapture(event.pointerId);
    pick(id);
  }
  function move(event: PointerEvent<HTMLButtonElement>) {
    const active = gesture.current;
    if (!active || active.pointer !== event.pointerId || !board.current) return;
    if (!active.dragged && Math.hypot(event.clientX - active.startX, event.clientY - active.startY) < 3) return;
    active.dragged = true;
    const bounds = board.current.getBoundingClientRect();
    const piece = event.currentTarget.getBoundingClientRect();
    update(active.id, {
      x: clamp((event.clientX - active.offsetX - bounds.left) / Math.max(1, bounds.width - piece.width)),
      y: clamp((event.clientY - active.offsetY - bounds.top) / Math.max(1, bounds.height - piece.height)),
    });
  }
  function stop(event: PointerEvent<HTMLButtonElement>) {
    const active = gesture.current;
    if (!active || active.pointer !== event.pointerId) return;
    if (event.type === "pointerup" && !active.dragged) peel(event.currentTarget.querySelector("[data-fs-paper]"));
    gesture.current = null;
  }
  function nudge(event: KeyboardEvent<HTMLButtonElement>, piece: FaceInstance) {
    const steps: Record<string, [number, number]> = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
    const direction = steps[event.key];
    if (!direction || !board.current) return;
    event.preventDefault();
    pick(piece.id);
    const rect = event.currentTarget.getBoundingClientRect();
    const bounds = board.current.getBoundingClientRect();
    const amount = event.shiftKey ? 18 : 4;
    update(piece.id, {
      x: clamp(piece.x + direction[0] * amount / Math.max(1, bounds.width - rect.width)),
      y: clamp(piece.y + direction[1] * amount / Math.max(1, bounds.height - rect.height)),
    });
  }
  return <div className="fs-sheet" role={fullSize ? "group" : "img"} aria-label={fullSize ? "Face sticker editor" : "Nine illustrated character stickers"}>
    <style>{sheetStyle}</style>
    <div ref={board} className="fs-board" role={fullSize ? "group" : undefined} aria-label={fullSize ? "Drag to place a sticker. Use arrow keys for small adjustments, or Shift and arrows for larger moves." : undefined}>
      {instances.map((piece, i) => {
        const x = piece.x * 100, y = piece.y * 100;
        const position: CSSProperties = { left: x + "%", top: y + "%", transform: `translate(${-x}%, ${-y}%)`, zIndex: order.indexOf(piece.id) + 1 };
        const drawing = <FaceSticker design={piece.id} hair={piece.hair} skin={piece.skin} accent={piece.accent} decorative style={{ transform: `rotate(${faces[i].tilt}deg)` }}/>;
        if (!fullSize) return <div key={piece.id} className="fs-piece" style={{...position, pointerEvents:"none"}}>{drawing}</div>;
        return <button type="button" key={piece.id} className="fs-piece" aria-label={faces[i].name} aria-pressed={piece.id === selected} style={position}
          onPointerDown={event => start(event, piece.id)} onPointerMove={move} onPointerUp={stop} onPointerCancel={stop} onLostPointerCapture={stop}
          onClick={event => {
            pick(piece.id);
            if (event.detail === 0) peel(event.currentTarget.querySelector("[data-fs-paper]"));
          }} onFocus={() => pick(piece.id)} onKeyDown={event => nudge(event, piece)}>{drawing}</button>;
      })}
    </div>
    {fullSize && <div className="fs-tools">
      <select aria-label="Selected sticker" value={selected} onChange={event => pick(event.target.value as FaceDesign)}>
        {faces.map(face => <option key={face.id} value={face.id}>{face.name}</option>)}
      </select>
      <div className="fs-swatches" role="group" aria-label="Selected sticker colors">
        {(["hair", "skin", "accent"] as const).map(channel => <label key={channel}>
          <input type="color" value={current[channel]} onChange={event => update(selected, { [channel]: event.target.value })}/>
          {channel[0].toUpperCase() + channel.slice(1)}
        </label>)}
      </div>
      <button type="button" className="fs-peel" onClick={() => board.current?.querySelectorAll("[data-fs-paper]").forEach((paper, i) => peel(paper, i % 2 ? 1 : -1, i * 55))}>Peel all</button>
    </div>}
  </div>;
}
