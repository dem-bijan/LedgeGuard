"use client"

import { useEffect, useRef } from "react"
import { animate, cubicBezier, useInView } from "framer-motion"

// Parses "12480.50" into { intPart: 12480, decimals: 2 } once up front --
// the animation drives the numeric value, decimals are reapplied on render
// so trailing zeros never jitter independently of the integer part.
function parseAmount(value: string): { number: number; decimals: number } {
  const decimals = value.includes(".") ? value.split(".")[1].length : 0
  return { number: parseFloat(value.replace(/,/g, "")) || 0, decimals }
}

// Ease-out curve adapted from ReactBits' CountUp (text-animations/count-up)
// -- a decisive settle rather than a bouncy spring, which reads as precise
// rather than playful for a money figure.
const easeOut = cubicBezier(0.33, 1, 0.68, 1)

export default function CountUp({ value, className }: { value: string; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null)
  const inView = useInView(ref, { once: true, margin: "-10% 0px" })
  const { number, decimals } = parseAmount(value)

  useEffect(() => {
    if (!inView || !ref.current) return
    const node = ref.current
    const controls = animate(0, number, {
      duration: 1.2,
      ease: easeOut,
      onUpdate: (latest) => {
        node.textContent = latest.toLocaleString(undefined, {
          minimumFractionDigits: decimals,
          maximumFractionDigits: decimals,
        })
      },
    })
    return () => controls.stop()
  }, [inView, number, decimals])

  return (
    <span ref={ref} className={`tabular-nums ${className ?? ""}`}>
      {number.toLocaleString(undefined, { minimumFractionDigits: decimals, maximumFractionDigits: decimals })}
    </span>
  )
}
