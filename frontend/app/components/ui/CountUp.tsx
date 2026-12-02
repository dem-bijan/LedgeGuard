"use client"

import { useEffect, useRef } from "react"
import { useMotionValue, useSpring, useInView } from "framer-motion"

// Parses "12480.50" into { intPart: 12480, decimals: 2 } once up front --
// the spring animates the numeric value, decimals are reapplied on render
// so trailing zeros never jitter independently of the integer part.
function parseAmount(value: string): { number: number; decimals: number } {
  const decimals = value.includes(".") ? value.split(".")[1].length : 0
  return { number: parseFloat(value.replace(/,/g, "")) || 0, decimals }
}

export default function CountUp({ value, className }: { value: string; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null)
  const inView = useInView(ref, { once: true, margin: "-10% 0px" })
  const { number, decimals } = parseAmount(value)
  const motionValue = useMotionValue(0)
  const spring = useSpring(motionValue, { stiffness: 90, damping: 20, mass: 1 })

  useEffect(() => {
    if (inView) motionValue.set(number)
  }, [inView, number, motionValue])

  useEffect(() => {
    return spring.on("change", (latest) => {
      if (ref.current) {
        ref.current.textContent = latest.toLocaleString(undefined, {
          minimumFractionDigits: decimals,
          maximumFractionDigits: decimals,
        })
      }
    })
  }, [spring, decimals])

  return (
    <span ref={ref} className={className}>
      {number.toLocaleString(undefined, { minimumFractionDigits: decimals, maximumFractionDigits: decimals })}
    </span>
  )
}
