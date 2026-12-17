"use client"

import { useEffect, useMemo, useRef, useState, type PointerEvent as ReactPointerEvent } from "react"
import { animate, motion } from "framer-motion"
import type { AccountDetail, AccountFlowEdge } from "../../types"
import api from "../../lib/api"
import CountUp from "./CountUp"

const VIEW_WIDTH = 900
const VIEW_HEIGHT = 480
const SIDE_X = 260
const ROW_HEIGHT = 46
const BASE_VISIBLE = 5
const MIN_SCALE = 0.5
const MAX_SCALE = 4.5
const FOCUS_SCALE = 3.4
const DRAG_THRESHOLD = 5

// Two decorative starfield layers behind the actual graph. They move and
// scale by only a fraction of the camera's own pan/zoom (parallax), and the
// far layer gains a touch of blur as you zoom in (a cheap depth-of-field
// cue) -- together that's what makes the scene read as 3D depth rather
// than a flat 2D plane that just scales uniformly.
const FAR_STARS = { count: 170, span: 3000, parallaxPos: 0.12, parallaxScale: 0.12, blurFactor: 1.1, rRange: [0.35, 1.1], opRange: [0.2, 0.55] }
const NEAR_STARS = { count: 80, span: 1700, parallaxPos: 0.32, parallaxScale: 0.3, blurFactor: 0.35, rRange: [0.6, 1.6], opRange: [0.35, 0.75] }

function clamp(value: number, lo: number, hi: number) {
  return Math.min(hi, Math.max(lo, value))
}

// Size encodes transaction count by area (sqrt), brightness encodes amount --
// two separate channels, like a real star's size vs. magnitude, instead of
// cramming both signals into one dimension.
function nodeRadius(count: number, maxCount: number) {
  return 5 + 7 * Math.sqrt(count / Math.max(1, maxCount))
}
function nodeBrightness(amount: number, maxAmount: number) {
  return 0.5 + 0.5 * (amount / Math.max(1, maxAmount))
}
function formatAmount(value: string) {
  return new Intl.NumberFormat(undefined, { maximumFractionDigits: 0 }).format(parseFloat(value) || 0)
}

// Deterministic pseudo-random float from a string, so each node's float
// animation gets a stable (but varied) duration/delay without needing to
// store it in state or re-roll it on every render.
function hashFloat(id: string, min: number, max: number) {
  let h = 0
  for (let i = 0; i < id.length; i++) h = (h * 31 + id.charCodeAt(i)) >>> 0
  return min + ((h % 1000) / 1000) * (max - min)
}

type Star = { x: number; y: number; r: number; op: number; dur: number; delay: number }
type Positioned = { edge: AccountFlowEdge; x: number; y: number }

function makeStars(count: number, span: number, rRange: [number, number], opRange: [number, number]): Star[] {
  return Array.from({ length: count }, () => ({
    x: (Math.random() - 0.5) * span,
    y: (Math.random() - 0.5) * span,
    r: rRange[0] + Math.random() * (rRange[1] - rRange[0]),
    op: opRange[0] + Math.random() * (opRange[1] - opRange[0]),
    dur: 2.5 + Math.random() * 4,
    delay: Math.random() * 5,
  }))
}

export default function FlowGraph({
  flows,
  centerLabel,
  centerSublabel,
}: {
  flows: AccountFlowEdge[]
  centerLabel: string
  centerSublabel?: string
}) {
  const svgRef = useRef<SVGSVGElement>(null)
  const dragRef = useRef<{ startClientX: number; startClientY: number; startX: number; startY: number } | null>(null)
  const lastMovedRef = useRef(0)

  const [camera, setCamera] = useState({ x: 0, y: 0, scale: 1 })
  const [isDragging, setIsDragging] = useState(false)
  const [hoveredId, setHoveredId] = useState<string | null>(null)
  const [panel, setPanel] = useState<{ edge: AccountFlowEdge; detail: AccountDetail | null; error: string } | null>(null)

  const farStars = useMemo(() => makeStars(FAR_STARS.count, FAR_STARS.span, FAR_STARS.rRange as [number, number], FAR_STARS.opRange as [number, number]), [])
  const nearStars = useMemo(() => makeStars(NEAR_STARS.count, NEAR_STARS.span, NEAR_STARS.rRange as [number, number], NEAR_STARS.opRange as [number, number]), [])

  const incoming = useMemo(
    () => [...flows.filter((f) => !f.isOutgoing)].sort((a, b) => parseFloat(b.totalAmount) - parseFloat(a.totalAmount)),
    [flows]
  )
  const outgoing = useMemo(
    () => [...flows.filter((f) => f.isOutgoing)].sort((a, b) => parseFloat(b.totalAmount) - parseFloat(a.totalAmount)),
    [flows]
  )
  const maxAmount = useMemo(() => Math.max(1, ...flows.map((f) => parseFloat(f.totalAmount))), [flows])
  const maxCount = useMemo(() => Math.max(1, ...flows.map((f) => f.transactionsCount)), [flows])
  const maxPerSide = Math.max(incoming.length, outgoing.length, 1)
  const visibleCount = clamp(Math.round(BASE_VISIBLE * camera.scale), 1, maxPerSide)

  // Single source of truth for where every node sits in world space -- both
  // rendering and click handling read from this, so they can never disagree
  // on a node's position.
  const positioned = useMemo<Positioned[]>(() => {
    const list: Positioned[] = []
    incoming.forEach((edge, i) => list.push({ edge, x: -SIDE_X, y: (i - (incoming.length - 1) / 2) * ROW_HEIGHT }))
    outgoing.forEach((edge, i) => list.push({ edge, x: SIDE_X, y: (i - (outgoing.length - 1) / 2) * ROW_HEIGHT }))
    return list
  }, [incoming, outgoing])

  // Wheel = zoom the canvas, never scroll the page. React's onWheel handler
  // is passive in modern browsers, so preventDefault() on it is silently
  // ignored -- the only reliable fix is a native listener registered with
  // { passive: false }.
  useEffect(() => {
    const el = svgRef.current
    if (!el) return

    function onWheel(e: WheelEvent) {
      e.preventDefault()
      const rect = el!.getBoundingClientRect()
      const px = ((e.clientX - rect.left) / rect.width) * VIEW_WIDTH
      const py = ((e.clientY - rect.top) / rect.height) * VIEW_HEIGHT

      setCamera((cam) => {
        const factor = Math.exp(-e.deltaY * 0.0015)
        const nextScale = clamp(cam.scale * factor, MIN_SCALE, MAX_SCALE)
        // Zoom toward the cursor: keep whatever world point is currently
        // under it fixed in place, rather than always zooming on center.
        const worldX = (px - VIEW_WIDTH / 2 - cam.x) / cam.scale
        const worldY = (py - VIEW_HEIGHT / 2 - cam.y) / cam.scale
        return {
          scale: nextScale,
          x: px - VIEW_WIDTH / 2 - worldX * nextScale,
          y: py - VIEW_HEIGHT / 2 - worldY * nextScale,
        }
      })
    }

    el.addEventListener("wheel", onWheel, { passive: false })
    return () => el.removeEventListener("wheel", onWheel)
  }, [])

  function flyTo(targetX: number, targetY: number, targetScale: number) {
    const from = { ...camera }
    const to = { x: -targetX * targetScale, y: -targetY * targetScale, scale: targetScale }
    animate(0, 1, {
      duration: 0.6,
      ease: "easeInOut",
      onUpdate: (t) => {
        setCamera({
          x: from.x + (to.x - from.x) * t,
          y: from.y + (to.y - from.y) * t,
          scale: from.scale + (to.scale - from.scale) * t,
        })
      },
    })
  }

  function openNode(edge: AccountFlowEdge, x: number, y: number) {
    flyTo(x, y, FOCUS_SCALE)
    setPanel({ edge, detail: null, error: "" })
    api
      .get(`/analyst/account/${edge.id}/transactions?limit=1&offset=0`)
      .then((res) => setPanel((p) => (p && p.edge.id === edge.id ? { ...p, detail: res.data } : p)))
      .catch((err) =>
        setPanel((p) => (p && p.edge.id === edge.id ? { ...p, error: err.response?.data?.detail ?? "Couldn't load this account" } : p))
      )
  }

  function closePanel() {
    setPanel(null)
    flyTo(0, 0, 1)
  }

  function handlePointerDown(e: ReactPointerEvent<SVGSVGElement>) {
    dragRef.current = { startClientX: e.clientX, startClientY: e.clientY, startX: camera.x, startY: camera.y }
    lastMovedRef.current = 0
    setIsDragging(true)
    e.currentTarget.setPointerCapture(e.pointerId)
  }
  function handlePointerMove(e: ReactPointerEvent<SVGSVGElement>) {
    const drag = dragRef.current
    if (!drag) return
    const dx = e.clientX - drag.startClientX
    const dy = e.clientY - drag.startClientY
    lastMovedRef.current = Math.max(lastMovedRef.current, Math.hypot(dx, dy))
    setCamera((cam) => ({ ...cam, x: drag.startX + dx, y: drag.startY + dy }))
  }
  // Once setPointerCapture (below) is active, pointerup's own e.target is
  // retargeted to the capturing <svg> itself, per the Pointer Events spec --
  // so it can never resolve to the node underneath the cursor. elementFromPoint
  // does a real visual hit-test instead, sidestepping that retargeting.
  function handlePointerUp(e: ReactPointerEvent<SVGSVGElement>) {
    if (dragRef.current && lastMovedRef.current <= DRAG_THRESHOLD) {
      const el = document.elementFromPoint(e.clientX, e.clientY)
      const nodeEl = el?.closest?.("[data-node-id]")
      const id = nodeEl?.getAttribute("data-node-id")
      const hit = id ? positioned.find((p) => p.edge.id === id) : undefined
      if (hit) openNode(hit.edge, hit.x, hit.y)
    }
    dragRef.current = null
    setIsDragging(false)
  }
  function zoomBy(factor: number) {
    setCamera((cam) => ({ ...cam, scale: clamp(cam.scale * factor, MIN_SCALE, MAX_SCALE) }))
  }
  function recenter() {
    setPanel(null)
    flyTo(0, 0, 1)
  }

  if (flows.length === 0) {
    return (
      <div className="rounded-lg border border-dashed border-border p-8 text-center text-sm text-muted">
        No counterparties yet.
      </div>
    )
  }

  const renderStarField = (stars: Star[], cfg: typeof FAR_STARS) => {
    const tx = VIEW_WIDTH / 2 + camera.x * cfg.parallaxPos
    const ty = VIEW_HEIGHT / 2 + camera.y * cfg.parallaxPos
    const sc = 1 + (camera.scale - 1) * cfg.parallaxScale
    const blur = clamp((camera.scale - 1) * cfg.blurFactor, 0, 3)
    return (
      <g
        transform={`translate(${tx} ${ty}) scale(${sc})`}
        style={blur > 0.05 ? { filter: `blur(${blur}px)` } : undefined}
      >
        {stars.map((s, i) => (
          <circle
            key={i}
            cx={s.x}
            cy={s.y}
            r={s.r}
            fill="#ffffff"
            className="lg-twinkle"
            style={{ opacity: s.op, "--lg-op": s.op, animationDuration: `${s.dur}s`, animationDelay: `${s.delay}s` } as React.CSSProperties}
          />
        ))}
      </g>
    )
  }

  const renderSide = (edges: AccountFlowEdge[], side: 1 | -1) =>
    edges.map((edge, i) => {
      const x = side * SIDE_X
      const y = (i - (edges.length - 1) / 2) * ROW_HEIGHT
      const visible = i < visibleCount
      const dimmed = panel !== null && panel.edge.id !== edge.id
      const hovered = hoveredId === edge.id
      const r = nodeRadius(edge.transactionsCount, maxCount)
      const brightness = nodeBrightness(parseFloat(edge.totalAmount), maxAmount)
      const gradientId = `edge-grad-${edge.id}`
      const floatDuration = hashFloat(edge.id, 3.5, 7)
      const floatDelay = hashFloat(edge.id + "d", 0, 4)
      const arrow = side === 1 ? "→" : "←"

      return (
        <motion.g
          key={edge.id}
          animate={{ opacity: visible ? (dimmed ? 0.12 : 1) : 0 }}
          transition={{ duration: 0.5, ease: "easeInOut" }}
          style={{ pointerEvents: visible && !dimmed ? "auto" : "none" }}
        >
          <defs>
            <linearGradient id={gradientId} gradientUnits="userSpaceOnUse" x1={0} y1={0} x2={x} y2={y}>
              <stop offset="0%" stopColor="#ffffff" stopOpacity={0.8} />
              <stop offset="100%" stopColor="#ffffff" stopOpacity={0.04} />
            </linearGradient>
          </defs>
          <line x1={0} y1={0} x2={x} y2={y} stroke={`url(#${gradientId})`} strokeWidth={0.6 + 1.4 * brightness} />

          <g
            className="lg-float cursor-pointer"
            data-node-id={edge.id}
            style={{ animationDuration: `${floatDuration}s`, animationDelay: `${floatDelay}s` } as React.CSSProperties}
            onPointerEnter={() => setHoveredId(edge.id)}
            onPointerLeave={() => setHoveredId((h) => (h === edge.id ? null : h))}
          >
            <title>{edge.rib}</title>
            <circle cx={x} cy={y} r={r * 1.6} fill="#ffffff" opacity={0.1 * brightness} filter="url(#starGlow)" />
            <motion.circle
              cx={x}
              cy={y}
              fill="url(#starCore)"
              animate={{ r: hovered ? r * 1.2 : r, opacity: hovered ? Math.min(1, brightness + 0.2) : brightness }}
              transition={{ duration: 0.2 }}
            />
            <text x={x} y={y + r + 13} textAnchor="middle" fill="#c4c4cc" fontSize={10.5} fontWeight={500}>
              {arrow} {formatAmount(edge.totalAmount)}
            </text>
          </g>
        </motion.g>
      )
    })

  return (
    <div className="card-shadow relative overflow-hidden rounded-lg" style={{ overscrollBehavior: "contain" }}>
      <div
        className="flex items-center justify-between px-4 pt-3 text-xs"
        style={{ background: "radial-gradient(ellipse at 50% 0%, #15151d 0%, #08080b 60%)", color: "#8a8a94" }}
      >
        <span>
          Showing {visibleCount} of {maxPerSide} per side
        </span>
        <div className="flex gap-1 pb-2">
          <button
            type="button"
            onClick={() => zoomBy(1 / 1.3)}
            aria-label="Zoom out"
            className="h-7 w-7 rounded-md border border-white/10 text-white/70 transition hover:bg-white/10"
          >
            −
          </button>
          <button
            type="button"
            onClick={() => zoomBy(1.3)}
            aria-label="Zoom in"
            className="h-7 w-7 rounded-md border border-white/10 text-white/70 transition hover:bg-white/10"
          >
            +
          </button>
          <button
            type="button"
            onClick={recenter}
            aria-label="Recenter"
            className="h-7 w-7 rounded-md border border-white/10 text-white/70 transition hover:bg-white/10"
          >
            ⟲
          </button>
        </div>
      </div>

      <svg
        ref={svgRef}
        viewBox={`0 0 ${VIEW_WIDTH} ${VIEW_HEIGHT}`}
        className="w-full touch-none select-none"
        style={{
          height: 480,
          cursor: isDragging ? "grabbing" : "grab",
          background: "#060608",
        }}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerLeave={handlePointerUp}
      >
        <defs>
          <radialGradient id="starCore" cx="35%" cy="35%" r="65%">
            <stop offset="0%" stopColor="#ffffff" />
            <stop offset="55%" stopColor="#e4e4ea" />
            <stop offset="100%" stopColor="#6f6f7a" />
          </radialGradient>
          <filter id="starGlow" x="-200%" y="-200%" width="500%" height="500%">
            <feGaussianBlur stdDeviation="3.5" />
          </filter>
          <style>{`
            @keyframes lg-twinkle { 0%, 100% { opacity: var(--lg-op); } 50% { opacity: calc(var(--lg-op) * 0.3); } }
            .lg-twinkle { animation-name: lg-twinkle; animation-iteration-count: infinite; animation-timing-function: ease-in-out; }
            @keyframes lg-float { 0%, 100% { transform: translateY(0px); } 50% { transform: translateY(-4px); } }
            .lg-float { animation-name: lg-float; animation-iteration-count: infinite; animation-timing-function: ease-in-out; }
          `}</style>
        </defs>

        {renderStarField(farStars, FAR_STARS)}
        {renderStarField(nearStars, NEAR_STARS)}

        <g transform={`translate(${VIEW_WIDTH / 2 + camera.x} ${VIEW_HEIGHT / 2 + camera.y}) scale(${camera.scale})`}>
          {renderSide(incoming, -1)}
          {renderSide(outgoing, 1)}

          <motion.g animate={{ opacity: panel ? 0.12 : 1 }} transition={{ duration: 0.5 }}>
            <circle r={26} fill="#ffffff" opacity={0.16} filter="url(#starGlow)" />
            <circle r={16} fill="url(#starCore)" />
            <text y={38} textAnchor="middle" fill="#e8e8ee" fontSize={12} fontWeight={600}>
              {centerLabel}
            </text>
            {centerSublabel && (
              <text y={53} textAnchor="middle" fill="#8a8a94" fontSize={10}>
                {centerSublabel}
              </text>
            )}
          </motion.g>
        </g>
      </svg>

      {panel && (
        <motion.div
          initial={{ opacity: 0, x: 24 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: 24 }}
          transition={{ duration: 0.3 }}
          className="absolute inset-y-0 right-0 flex w-72 flex-col gap-4 overflow-y-auto border-l border-white/10 bg-[#0a0a0e] p-5"
        >
          <div className="flex items-start justify-between">
            <div>
              <p className="text-xs tabular-nums text-white/50">{panel.edge.rib}</p>
              <p className="text-sm font-medium text-white/90">{panel.detail?.label ?? "Account"}</p>
            </div>
            <button
              type="button"
              onClick={closePanel}
              aria-label="Close"
              className="h-6 w-6 shrink-0 rounded-md text-white/50 transition hover:bg-white/10 hover:text-white/80"
            >
              ×
            </button>
          </div>

          <div>
            <p className="text-[11px] uppercase tracking-wide text-white/40">
              {panel.edge.isOutgoing ? "Sent to this account" : "Received from this account"}
            </p>
            <CountUp value={panel.edge.totalAmount} className="text-2xl font-semibold text-white" />
            <p className="mt-0.5 text-xs text-white/50">
              across {panel.edge.transactionsCount} transaction{panel.edge.transactionsCount === 1 ? "" : "s"}
            </p>
          </div>

          <div className="border-t border-white/10 pt-4">
            {panel.error && <p className="text-sm text-danger">{panel.error}</p>}
            {!panel.error && !panel.detail && <p className="text-sm text-white/50">Loading account...</p>}
            {panel.detail && (
              <>
                <p className="text-xs uppercase tracking-wide text-white/40">Account holder</p>
                <p className="mt-1 text-sm text-white/90">{panel.detail.ownerName}</p>
                <p className="text-xs text-white/50">{panel.detail.ownerEmail}</p>

                <p className="mt-4 text-xs uppercase tracking-wide text-white/40">Balance</p>
                <CountUp value={panel.detail.balance} className="text-lg font-medium text-white/90" />

                {panel.detail.flagged && (
                  <div className="mt-4 rounded-md bg-danger-soft px-3 py-2 text-xs text-danger">
                    Flagged{panel.detail.flaggingReason ? ` — ${panel.detail.flaggingReason}` : ""}
                  </div>
                )}
              </>
            )}
          </div>
        </motion.div>
      )}
    </div>
  )
}
