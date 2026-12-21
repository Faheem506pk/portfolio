"use client"

import { useEffect, useRef } from "react"
import { gsap } from "gsap"

// Counts up to `value` once, then shows the exact number. Reduced-motion visitors just see the number.
// The text node is updated in place (not replaced), so React can keep managing it.
export function CountUp({ value, suffix = "", className }) {
  const ref = useRef(null)

  useEffect(() => {
    const node = ref.current?.firstChild
    if (!node || typeof value !== "number") return

    const mm = gsap.matchMedia()
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const state = { n: 0 }
      const tween = gsap.to(state, {
        n: value,
        duration: 1.2,
        ease: "power2.out",
        onUpdate: () => {
          node.nodeValue = `${Math.round(state.n)}${suffix}`
        },
        onComplete: () => {
          node.nodeValue = `${value}${suffix}`
        },
      })
      return () => tween.kill()
    })

    return () => {
      mm.revert()
      node.nodeValue = `${value}${suffix}`
    }
  }, [value, suffix])

  return (
    <span ref={ref} className={className}>
      {`${value}${suffix}`}
    </span>
  )
}
