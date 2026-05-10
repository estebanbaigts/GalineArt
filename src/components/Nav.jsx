import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { useCart } from '../context/CartContext.jsx'

const links = [
  { to: '/galerie',  label: 'Galerie' },
  { to: '/atelier',  label: 'Atelier' },
  { to: '/contact',  label: 'Contact' },
]

export default function Nav() {
  const { open, count, justAdded } = useCart()
  const { pathname } = useLocation()
  const [scrolled, setScrolled] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => { setMenuOpen(false) }, [pathname])
  useEffect(() => {
    document.documentElement.classList.toggle('scroll-lock', menuOpen)
    return () => document.documentElement.classList.remove('scroll-lock')
  }, [menuOpen])

  return (
    <>
      <motion.header
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.4, ease: 'easeOut', delay: 0.1 }}
        className={`fixed inset-x-0 top-0 z-30 transition-[background,backdrop-filter,border-color] duration-500 ease-smooth ${
          scrolled ? 'bg-bone/75 backdrop-blur-md border-b border-ink/5' : 'bg-transparent'
        }`}
      >
        <div className="mx-auto flex h-16 max-w-[1600px] items-center justify-between px-[var(--gutter)] sm:h-20">
          <Link to="/" aria-label="Galine — Accueil" className="cursor-target font-display text-2xl tracking-tight text-ink">
            Galine
            <span className="ml-2 hidden text-[10px] uppercase tracking-editorial text-ink/45 align-middle md:inline">
              Atelier
            </span>
          </Link>

          <ul className="hidden items-center gap-9 md:flex">
            {links.map((l) => (
              <li key={l.to}>
                <NavLink
                  to={l.to}
                  className={({ isActive }) =>
                    `cursor-target text-sm transition ${isActive ? 'text-ink' : 'text-ink/60 hover:text-ink'}`
                  }
                >
                  {l.label}
                </NavLink>
              </li>
            ))}
          </ul>

          <div className="flex items-center gap-5">
            <button
              onClick={open}
              className="cursor-target group relative inline-flex items-center gap-2 text-sm text-ink/80 hover:text-ink"
              aria-label="Ouvrir le panier"
            >
              <span className="hidden text-[11px] uppercase tracking-editorial sm:inline">Panier</span>
              <span className="relative inline-flex h-9 w-9 items-center justify-center rounded-full border border-ink/15 transition group-hover:border-ink">
                <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M5 8h14l-1 12a2 2 0 0 1-2 1.8H8a2 2 0 0 1-2-1.8L5 8Z"/>
                  <path d="M9 8V6a3 3 0 1 1 6 0v2"/>
                </svg>
                {count > 0 && (
                  <motion.span
                    key={count}
                    initial={{ scale: 0.6, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ type: 'spring', stiffness: 400, damping: 20 }}
                    className="absolute -right-1 -top-1 inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-ink px-1 text-[10px] font-medium text-bone"
                  >
                    {count}
                  </motion.span>
                )}
              </span>
              <AnimatePresence>
                {justAdded && (
                  <motion.span
                    initial={{ opacity: 0, x: -6 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0 }}
                    className="absolute right-0 top-full mt-1 whitespace-nowrap text-[10px] uppercase tracking-editorial text-gold"
                  >
                    + Ajouté
                  </motion.span>
                )}
              </AnimatePresence>
            </button>

            {/* Burger — mobile */}
            <button
              onClick={() => setMenuOpen((v) => !v)}
              aria-pressed={menuOpen}
              aria-label={menuOpen ? 'Fermer le menu' : 'Ouvrir le menu'}
              className="cursor-target relative inline-flex h-9 w-9 items-center justify-center md:hidden"
            >
              <motion.span className="absolute h-px w-5 bg-ink" animate={menuOpen ? { rotate: 45, y: 0 } : { rotate: 0, y: -4 }} transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }} />
              <motion.span className="absolute h-px w-5 bg-ink" animate={menuOpen ? { rotate: -45, y: 0 } : { rotate: 0, y: 4 }} transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }} />
            </button>
          </div>
        </div>
      </motion.header>

      {/* Mobile fullscreen menu */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            key="m"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.4 }}
            className="fixed inset-0 z-20 bg-bone md:hidden"
          >
            <div className="grain absolute inset-0 pointer-events-none" />
            <div className="relative flex h-full flex-col px-[var(--gutter)] pb-12 pt-28">
              <ul className="space-y-6">
                {links.map((l, i) => (
                  <motion.li
                    key={l.to}
                    initial={{ opacity: 0, y: 14 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.15 + i * 0.07, duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
                  >
                    <NavLink to={l.to} className="font-display text-display-sm text-ink">
                      {l.label}
                    </NavLink>
                  </motion.li>
                ))}
              </ul>
              <div className="mt-auto pt-10 text-[11px] uppercase tracking-editorial text-ink/55">
                contact@galine-atelier.fr · Paris XI
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
