import { motion } from 'framer-motion'

// Editorial scroll-reveal. Type rises and unblurs. Use as a drop-in <Reveal>...</Reveal>.
export default function Reveal({ children, delay = 0, as = 'div', className = '', once = true }) {
  const Tag = motion[as] || motion.div
  return (
    <Tag
      initial={{ opacity: 0, y: 28, filter: 'blur(8px)' }}
      whileInView={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
      viewport={{ once, margin: '-80px' }}
      transition={{ duration: 1, ease: [0.16, 1, 0.3, 1], delay }}
      className={className}
    >
      {children}
    </Tag>
  )
}

// MaskReveal — clip-path mask going from bottom to top. Great for big titles.
export function MaskReveal({ children, delay = 0, className = '', once = true }) {
  return (
    <motion.div
      initial="hidden"
      whileInView="show"
      viewport={{ once, margin: '-80px' }}
      variants={{
        hidden: { clipPath: 'inset(100% 0 0 0)' },
        show: {
          clipPath: 'inset(0 0 0 0)',
          transition: { duration: 1.1, ease: [0.16, 1, 0.3, 1], delay },
        },
      }}
      className={className}
      style={{ willChange: 'clip-path' }}
    >
      {children}
    </motion.div>
  )
}
