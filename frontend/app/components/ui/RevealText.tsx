"use client"

import { motion, type Transition } from "framer-motion"
import type { ElementType } from "react"

// Word-by-word blur-and-rise reveal for headlines -- adapted from ReactBits'
// BlurText (text-animations/blur-text), trimmed to the one effect/direction
// this app uses (blur-from-top with a spring settle), since the original
// also ships zoom/tilt/focus/drift variants, loop playback and hover/click
// replay that nothing here needs.
export default function RevealText({
  text,
  as: Tag = "span",
  className = "",
  delay = 0,
}: {
  text: string
  as?: ElementType
  className?: string
  delay?: number
}) {
  const words = text.split(" ")
  const fadeDuration = 0.6
  const settle: Transition = { type: "spring", visualDuration: fadeDuration * 0.5, bounce: 0.3 }

  return (
    <Tag className={className}>
      {words.map((word, i) => {
        const wordDelay = delay + i * 0.05
        return (
          <span key={i} className="inline-block overflow-hidden align-bottom">
            <motion.span
              className="inline-block will-change-[transform,filter,opacity]"
              initial={{ filter: "blur(10px)", opacity: 0, y: 50 }}
              animate={{ filter: "blur(0px)", opacity: 1, y: 0 }}
              transition={{
                filter: { duration: fadeDuration, delay: wordDelay, ease: "linear" },
                opacity: { duration: fadeDuration, delay: wordDelay, ease: "linear" },
                y: { ...settle, delay: wordDelay },
              }}
            >
              {word}
              {i < words.length - 1 ? " " : ""}
            </motion.span>
          </span>
        )
      })}
    </Tag>
  )
}
