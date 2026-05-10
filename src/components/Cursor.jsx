import { useEffect, useRef, useState } from 'react'
import { motion } from 'framer-motion'

// Editorial cursor — small dot + a soft halo that lags. On hover of `.cursor-target`
// it grows. Hidden on touch devices.
export default function Cursor() {
  const [visible, setVisible] = useState(false)
  const [hovering, setHovering] = useState(false)
  const dotRef = useRef(null)
  const haloRef = useRef(null)
  const pos = useRef({ x: -100, y: -100 })
  const halo = useRef({ x: -100, y: -100 })

  useEffect(() => {
    // Curseur personnalisé désactivé — on utilise le curseur par défaut
    return

    const onMove = (e) => { pos.current.x = e.clientX; pos.current.y = e.clientY }
    const onOver = (e) => {
      const t = e.target?.closest?.('.cursor-target, a, button, [role="button"]')
      setHovering(!!t)
    }

  }, [])

  if (!visible) return null

  return null
}
