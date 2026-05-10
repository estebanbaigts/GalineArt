import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'

// Editorial intro: counter ticks 000 → 100, then the screen splits in two
// (top up, bottom down) revealing the site. The counter is rendered inside
// each panel so it splits visually with them.
export default function LoadingScreen({ onDone }) {
  const [count, setCount] = useState(0)
  const [exit, setExit] = useState(false)

  useEffect(() => {
    let raf, holdT, doneT
    const start = performance.now()
    const duration = 1900
    const tick = (t) => {
      const p = Math.min((t - start) / duration, 1)
      const eased = 1 - Math.pow(1 - p, 3)
      setCount(Math.round(eased * 100))
      if (p < 1) raf = requestAnimationFrame(tick)
      else {
        holdT = window.setTimeout(() => setExit(true), 320)
        doneT = window.setTimeout(() => onDone?.(), 320 + 1200)
      }
    }
    raf = requestAnimationFrame(tick)
    return () => { cancelAnimationFrame(raf); clearTimeout(holdT); clearTimeout(doneT) }
  }, [onDone])

  useEffect(() => {
    document.documentElement.classList.add('scroll-lock')
    return () => document.documentElement.classList.remove('scroll-lock')
  }, [])

  const display = String(count).padStart(3, '0')
  const slide = { duration: 1.1, ease: [0.76, 0, 0.24, 1] }

  return (
    <div className="fixed inset-0 z-[90]" aria-label="Galine — chargement" role="status">
      {/* TOP PANEL */}
      <motion.div
        initial={{ y: 0 }}
        animate={{ y: exit ? '-100%' : 0 }}
        transition={slide}
        className="absolute inset-x-0 top-0 h-1/2 overflow-hidden bg-bone text-ink"
      >
        <div className="grain absolute inset-0" />
        {/* meta */}
        <div className="relative flex items-start justify-between px-[var(--gutter)] pt-7 text-[10px] uppercase tracking-editorial text-ink/55">
          <motion.span initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.5 }}>
            ◇ Galine — Atelier
          </motion.span>
        </div>
        <CounterHalf display={display} half="top" />
        {/* hairline drawn at the seam */}
        <motion.span
          aria-hidden
          className="absolute inset-x-[var(--gutter)] bottom-0 h-px origin-left bg-ink/30"
          initial={{ scaleX: 0 }}
          animate={{ scaleX: exit ? 1 : count / 100, opacity: exit ? 0 : 1 }}
          transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
        />
      </motion.div>

      {/* BOTTOM PANEL */}
      <motion.div
        initial={{ y: 0 }}
        animate={{ y: exit ? '100%' : 0 }}
        transition={slide}
        className="absolute inset-x-0 bottom-0 h-1/2 overflow-hidden bg-bone text-ink"
      >
        <div className="grain absolute inset-0" />
        <CounterHalf display={display} half="bottom" />
        {/* "Now opening" tag */}
        <motion.div
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: exit ? 0 : 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.45 }}
          className="absolute inset-x-0 top-[58%] text-center text-[10px] uppercase tracking-editorial text-ink/55"
        >
          Atelier de peinture · Now opening
        </motion.div>
        {/* progress bar */}
        <div className="absolute inset-x-[var(--gutter)] bottom-20">
          <div className="relative h-px w-full bg-ink/15">
            <div
              className="absolute inset-y-0 left-0 bg-ink transition-[width] duration-100 ease-linear"
              style={{ width: `${count}%` }}
            />
          </div>
        </div>
        <div className="absolute inset-x-[var(--gutter)] bottom-7 flex items-end justify-between text-[10px] uppercase tracking-editorial text-ink/55">
          <motion.span initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.2 }}>
            Paris · sur RDV
          </motion.span>
          <motion.span initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.3 }}>
            {String(count).padStart(3, '0')} / 100
          </motion.span>
        </div>
      </motion.div>
    </div>
  )
}

function CounterHalf({ display, half }) {
  const cls = half === 'top'
    ? 'absolute inset-x-0 bottom-0 translate-y-1/2'
    : 'absolute inset-x-0 top-0 -translate-y-1/2'
  return (
    <div className={`${cls} flex items-center justify-center`}>
      <span
        className="font-display select-none font-medium leading-[0.85] text-[clamp(7rem,26vw,20rem)] italic"
        style={{ fontVariantNumeric: 'tabular-nums', letterSpacing: '-0.04em' }}
      >
        {display}
      </span>
    </div>
  )
}
