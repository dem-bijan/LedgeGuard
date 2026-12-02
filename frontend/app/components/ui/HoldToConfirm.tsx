"use client"

import { useRef, useState, type ReactNode } from "react"

const HOLD_MS = 650

// Money-moving actions (send, cancel, confirm-flagged-recipient) get a
// deliberate hold instead of a single click -- the fill sweeping across
// the button *is* the confirmation, so there's no separate "are you
// sure?" dialog to dismiss on autopilot.
export default function HoldToConfirm({
  onConfirm,
  children,
  disabled = false,
  className = "",
}: {
  onConfirm: () => void
  children: ReactNode
  disabled?: boolean
  className?: string
}) {
  const [holding, setHolding] = useState(false)
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  function start() {
    if (disabled || timerRef.current) return
    setHolding(true)
    timerRef.current = setTimeout(() => {
      setHolding(false)
      timerRef.current = null
      onConfirm()
    }, HOLD_MS)
  }

  function cancel() {
    setHolding(false)
    if (timerRef.current) {
      clearTimeout(timerRef.current)
      timerRef.current = null
    }
  }

  function onKeyDown(e: React.KeyboardEvent) {
    if ((e.key === "Enter" || e.key === " ") && !e.repeat) start()
  }

  return (
    <button
      type="button"
      disabled={disabled}
      onMouseDown={start}
      onMouseUp={cancel}
      onMouseLeave={cancel}
      onTouchStart={start}
      onTouchEnd={cancel}
      onKeyDown={onKeyDown}
      onKeyUp={cancel}
      className={`relative select-none overflow-hidden ${className}`}
    >
      <span
        aria-hidden
        className="absolute inset-0 origin-left bg-black/20"
        style={{
          transform: `scaleX(${holding ? 1 : 0})`,
          transitionProperty: "transform",
          transitionDuration: holding ? `${HOLD_MS}ms` : "150ms",
          transitionTimingFunction: holding ? "linear" : "ease-out",
        }}
      />
      <span className="relative z-10">{children}</span>
    </button>
  )
}
