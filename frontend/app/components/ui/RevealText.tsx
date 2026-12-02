"use client"

import { motion } from "framer-motion"
import type { ElementType } from "react"

// Word-by-word staggered reveal for headlines -- each word is its own
// motion span, clipped by its wrapper so it rises into place rather than
// just fading, which is what makes a headline feel "composed" instead of
// just appearing.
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

  return (
    <Tag className={className}>
      {words.map((word, i) => (
        <span key={i} className="inline-block overflow-hidden align-bottom">
          <motion.span
            className="inline-block"
            initial={{ y: "110%" }}
            animate={{ y: "0%" }}
            transition={{
              duration: 0.6,
              delay: delay + i * 0.05,
              ease: [0.16, 1, 0.3, 1],
            }}
          >
            {word}
            {i < words.length - 1 ? " " : ""}
          </motion.span>
        </span>
      ))}
    </Tag>
  )
}
