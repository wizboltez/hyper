"use client";

import { useId, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";

const expressions = ["Happy", "Sad", "Wink", "Surprised", "Neutral"] as const;
type Expression = typeof expressions[number];
type Point = { x: number; y: number };
type Edge = "top" | "bottom" | "left" | "right";
type Clip = Point & { expression: Expression; angle: number; edge?: Edge; offset: number };
const paperSize = { x: 265, y: 174 };
const startPaper = { x: 75, y: 78 };
const startClips: Clip[] = [
  { x: 0, y: 0, edge: "top", offset: .24, angle: -9, expression: "Happy" },
  { x: 409, y: 94, offset: 0, angle: -24, expression: "Sad" },
  { x: 520, y: 123, offset: 0, angle: 20, expression: "Wink" },
  { x: 465, y: 197, offset: 0, angle: 9, expression: "Surprised" },
  { x: 574, y: 238, offset: 0, angle: -16, expression: "Neutral" },
  { x: 408, y: 270, offset: 0, angle: 26, expression: "Happy" },
  { x: 378, y: 166, offset: 0, angle: -15, expression: "Wink" },
];
const clamp = (value: number, min: number, max: number) => Math.max(min, Math.min(max, value));
const mouth: Record<Expression, string> = {
  Happy: "M6 14h2v2H6zm2 2h2v1H8zm2 1h5v1h-5zm5-1h2v1h-2zm2-2h2v2h-2z",
  Wink: "M7 15h2v1H7zm2 1h6v1H9zm6-1h2v1h-2zm2-2h1v2h-1z",
  Sad: "M6 17h2v2H6zm2-1h2v1H8zm2-1h5v1h-5zm5 1h2v1h-2zm2 1h2v2h-2z",
  Neutral: "M8 16h9v2H8z",
  Surprised: "M10 14h5v1h-5zm-1 1h2v3H9zm5 0h2v3h-2zm-4 3h5v1h-5z",
};

export function MoodClip({ expression = "Happy", lime = false }: { expression?: Expression; lime?: boolean }) {
  const id = useId();
  const highlight = lime ? "#e8ff92" : "#ff9ecf";
  const face = lime ? "#b2fa27" : "#ff348b";
  const shade = lime ? "#648900" : "#8f174e";
  return <g>
    <defs><linearGradient id={id} x2=".7" y2="1" gradientUnits="objectBoundingBox">
      <stop stopColor={highlight}/><stop offset=".33" stopColor={face}/><stop offset=".84" stopColor={face}/><stop offset="1" stopColor={shade}/>
    </linearGradient></defs>
    <path d="M-9 14v33q0 12 9 12t9-12V14" fill="none" stroke={shade} strokeWidth="5"/>
    <path d="M-9 14v32q0 12 8 12" fill="none" stroke={highlight} strokeWidth="1.8"/>
    <ellipse cy="4" rx="35" ry="33" fill={shade}/>
    <ellipse rx="35" ry="33" fill={`url(#${id})`} stroke={highlight} strokeWidth="1"/>
    <g transform="translate(-28 -27) scale(2.25)" fill="#271327">
      <path d="M9 1h7v1H9zM6 2h3v1H6zm-2 1h2v2H4zM3 5h1v2H3zM2 7h1v2H2zM1 9h1v7H1zm1 7h1v2H2zm1 2h1v2H3zm1 2h2v2H4zm2 2h3v1H6zm3 1h7v1H9zm7-1h3v1h-3zm3-2h2v2h-2zm2-2h1v2h-1zm1-2h1v2h-1zm1-7h1v7h-1zm-1-2h1v2h-1zm-1-2h1v2h-1zm-2-2h2v2h-2zm-3-1h3v1h-3z"/>
      <path d={expression === "Wink" ? "M6 9h4v1H6z" : "M7 8h2v3H7z"}/>
      <path d="M16 8h2v3h-2z"/><path d={mouth[expression]}/>
    </g>
  </g>;
}

function edgePoint(edge: Edge, offset: number, paper: Point): Point {
  if (edge === "top" || edge === "bottom") return { x: paper.x + paperSize.x * offset, y: paper.y + (edge === "bottom" ? paperSize.y : 0) };
  return { x: paper.x + (edge === "right" ? paperSize.x : 0), y: paper.y + paperSize.y * offset };
}

function nearestEdge(point: Point, paper: Point) {
  const edges: Edge[] = ["top", "right", "bottom", "left"];
  return edges.map(edge => {
    const axis = edge === "top" || edge === "bottom" ? "x" : "y";
    const offset = clamp((point[axis] - paper[axis]) / paperSize[axis], .06, .94);
    const at = edgePoint(edge, offset, paper);
    return { edge, offset, distance: Math.hypot(at.x - point.x, at.y - point.y) };
  }).sort((a, b) => a.distance - b.distance)[0];
}

export function MoodClips({ fullSize = false }: { fullSize?: boolean }) {
  const [paper, setPaper] = useState(startPaper);
  const [clips, setClips] = useState(startClips);
  const [selected, select] = useState(6);
  const svg = useRef<SVGSVGElement>(null);
  const drag = useRef<{ id: number; index: number; offset: Point; start: Point; moved: boolean } | null>(null);
  const position = (clip: Clip) => clip.edge ? edgePoint(clip.edge, clip.offset, paper) : clip;
  const update = (index: number, patch: Partial<Clip>) => setClips(prev => prev.map((clip, i) => i === index ? { ...clip, ...patch } : clip));
  function local(event: PointerEvent) {
    const matrix = svg.current?.getScreenCTM();
    return matrix ? new DOMPoint(event.clientX, event.clientY).matrixTransform(matrix.inverse()) : null;
  }
  function begin(event: PointerEvent<SVGGElement>, index: number) {
    const p = local(event);
    if (!fullSize || event.button !== 0 || drag.current || !p) return;
    if (index >= 0) select(index);
    const pos = index < 0 ? paper : position(clips[index]);
    drag.current = { id: event.pointerId, index, start: p, moved: false, offset: { x: pos.x - p.x, y: pos.y - p.y } };
    svg.current?.setPointerCapture(event.pointerId);
  }
  function moveItem(index: number, x: number, y: number) {
    if (index < 0) setPaper({ x: clamp(x, 40, 355), y: clamp(y, 40, 125) });
    else update(index, { x: clamp(x, 40, 620), y: clamp(y, 40, 300), edge: undefined });
  }
  function move(event: PointerEvent) {
    const d = drag.current, p = local(event);
    if (!d || d.id !== event.pointerId || !p) return;
    if (!d.moved && Math.hypot(p.x - d.start.x, p.y - d.start.y) < 2) return;
    d.moved = true;
    moveItem(d.index, p.x + d.offset.x, p.y + d.offset.y);
  }
  function finish(event: PointerEvent) {
    const d = drag.current, p = local(event);
    if (!d || d.id !== event.pointerId) return;
    if (d.index >= 0 && d.moved && event.type === "pointerup" && p) {
      const near = nearestEdge({ x: p.x + d.offset.x, y: p.y + d.offset.y }, paper);
      if (near.distance < 24) update(d.index, { edge: near.edge, offset: near.offset });
    }
    drag.current = null;
  }
  function key(event: KeyboardEvent, index: number) {
    if (!fullSize) return;
    const steps: Record<string, [number, number]> = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
    const step = steps[event.key];
    if (!step) return;
    event.preventDefault();
    const p = index < 0 ? paper : position(clips[index]);
    moveItem(index, p.x + step[0] * 8, p.y + step[1] * 8);
  }
  function toggleClip() {
    const clip = clips[selected], at = position(clip);
    if (clip.edge) moveItem(selected, at.x + 16, at.y - 16);
    else {
      const near = nearestEdge(at, paper);
      update(selected, { edge: near.edge, offset: near.offset });
    }
  }
  const item = clips[selected];
  const paperRules = [61, 83, 105, 127, 149];
  return <div style={{ width: "100%", background: "#ece8df", color: "#282923" }}>
    <svg ref={svg} viewBox="0 0 660 360" style={{ display: "block", width: "100%", maxHeight: fullSize ? 430 : 230, userSelect: "none" }}
      aria-label="Mood clips and movable paper" onPointerMove={move} onPointerUp={finish} onPointerCancel={finish} onLostPointerCapture={finish}>
      <g transform={`translate(${paper.x} ${paper.y})`} role={fullSize ? "button" : undefined} tabIndex={fullSize ? 0 : undefined}
        aria-label="Move paper with arrow keys" style={{ cursor: "grab", touchAction: "none" }}
        onPointerDown={e => begin(e, -1)} onKeyDown={e => key(e, -1)}>
        <rect width="265" height="174" transform="rotate(-3 130 85) translate(-3 4)" fill="#ddd8c9" stroke="#d7d1c1"/>
        <rect width="265" height="174" fill="#fffdf5" stroke="#d7d1c1"/>
        <text x="24" y="40" fontSize="22" fontFamily="Georgia, serif" fontStyle="italic" fill="#66675c">Notes</text>
        {paperRules.map(y => <path key={y} d={`M24 ${y}h215`} stroke="#d6dbd4"/>)}
      </g>
      {clips.map((_, i) => i).sort((a,b) => Number(a === selected) - Number(b === selected)).map(i => {
        const clip = clips[i], p = position(clip);
        const rotation = clip.edge ? { top: 0, right: 90, bottom: 180, left: -90 }[clip.edge] : clip.angle;
        return <g key={i} transform={`translate(${p.x} ${p.y}) rotate(${rotation})`}
          role={fullSize ? "button" : undefined} tabIndex={fullSize ? 0 : undefined} aria-pressed={i === selected}
          aria-label={`${i === 6 ? "Lime" : "Pink"} ${clip.expression.toLowerCase()} clip ${i+1}`}
          style={{ cursor: "grab", touchAction: "none" }} onFocus={() => select(i)}
          onPointerDown={e => begin(e, i)} onKeyDown={e => key(e, i)}>
          {fullSize && i === selected && <ellipse rx="41" ry="39" stroke="#796673" fill="none" strokeDasharray="2 4"/>}
          <MoodClip expression={clip.expression} lime={i === 6}/>
        </g>;
      })}
    </svg>
    {fullSize && <div style={{ padding: "12px 18px", borderTop: "1px solid #d4cfc4", display: "flex", flexWrap: "wrap", alignItems: "center", gap: 12, background: "#faf8f2", colorScheme: "light", fontSize: 14 }}>
      <label>Expression <select style={{ border: "1px solid #bbb8ac", padding: "4px 8px", borderRadius: 6 }} value={item.expression} onChange={e => update(selected, { expression: e.target.value as Expression })}>
        {expressions.map(face => <option key={face}>{face}</option>)}
      </select></label>
      <button type="button" style={{ background: "#36372e", color: "white", padding: "5px 12px", borderRadius: 6 }} onClick={toggleClip}>{item.edge ? "Unclip" : "Attach to paper"}</button>
      <span role="status">{item.edge ? `Clipped to the ${item.edge} edge` : "Loose clip"}</span>
    </div>}
  </div>;
}
