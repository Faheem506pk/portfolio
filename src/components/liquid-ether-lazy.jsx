"use client"

import { useEffect, useState } from "react"
import dynamic from "next/dynamic"

// three.js is large, and the effect is a full-screen shader. Loading it with the page cost every visitor a big
// download and long main-thread work (Google PageSpeed measured ~15 s of blocking time), for a decoration that
// reacts to a mouse. So it is split into its own chunk and only mounted when it can actually be enjoyed:
// a wide screen with a mouse, a reasonably powerful device, no data saver, and only after the first mouse move.
// Phones, tablets, low-end laptops and crawlers never download it, and the hero keeps its CSS background.
const LiquidEther = dynamic(() => import("@/components/liquid-ether").then((m) => m.LiquidEther), { ssr: false })

export function LiquidEtherLazy({ className }) {
  const [enabled, setEnabled] = useState(false)

  useEffect(() => {
    const capable =
      window.matchMedia("(min-width: 1024px) and (hover: hover) and (pointer: fine)").matches &&
      !navigator.connection?.saveData &&
      (navigator.hardwareConcurrency || 4) >= 4
    if (!capable) return

    const start = () => setEnabled(true)
    window.addEventListener("pointermove", start, { once: true, passive: true })
    return () => window.removeEventListener("pointermove", start)
  }, [])

  return enabled ? <LiquidEther className={`${className} animate-in fade-in duration-700`} /> : null
}
