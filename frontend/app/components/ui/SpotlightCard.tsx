"use client"

import { useRef, type ReactNode, type CSSProperties } from "react"

// A single radial highlight that tracks the pointer, confined to the card
// via overflow-hidden -- reads as "this surface is reactive" without a
// library dependency. Pointer-tracking only; untouched on touch devices.
export default function SpotlightCard({
  children,
  className = "",
  spotlightColor = "var(--amber)",
  style,
}: {
  children: ReactNode
  className?: string
  spotlightColor?: string
  style?: CSSProperties
}) {
  const ref = useRef<HTMLDivElement>(null)

  function handleMouseMove(e: React.MouseEvent<HTMLDivElement>) {
    const el = ref.current
    if (!el) return
    const rect = el.getBoundingClientRect()
    el.style.setProperty("--spot-x", `${e.clientX - rect.left}px`)
    el.style.setProperty("--spot-y", `${e.clientY - rect.top}px`)
  }

  return (
    <div
      ref={ref}
      onMouseMove={handleMouseMove}
      className={`group relative overflow-hidden ${className}`}
      style={{ ...style, "--spot-color": spotlightColor } as CSSProperties}
    >
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
        style={{
          background:
            "radial-gradient(360px circle at var(--spot-x, 50%) var(--spot-y, 50%), color-mix(in srgb, var(--spot-color) 14%, transparent), transparent 70%)",
        }}
      />
      <div className="relative z-10">{children}</div>
    </div>
  )
}
