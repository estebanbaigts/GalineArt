import { useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Link, Navigate, useParams } from 'react-router-dom'
import PageTransition from '../components/PageTransition.jsx'
import { MaskReveal } from '../components/Reveal.jsx'
import Canvas from '../components/Canvas.jsx'
import { getArtworkBySlug, relatedArtworks, series as seriesMap } from '../data/artworks.js'
import { formatDimensions, formatPrice } from '../utils/format.js'
import { useCart } from '../context/CartContext.jsx'

export default function Artwork() {
  const { slug } = useParams()
  const artwork = getArtworkBySlug(slug)
  if (!artwork) return <Navigate to="/galerie" replace />

  const { addItem, stock, items } = useCart()
  const inCart = items.some((i) => i.id === artwork.id)
  const available = stock[artwork.id]
  const sister = relatedArtworks(slug)
  const serie = seriesMap[artwork.series]

  const [zoomOpen, setZoomOpen] = useState(false)

  return (
    <PageTransition>
      {/* Breadcrumb */}
      <div className="border-b border-ink/10 bg-bone">
        <div className="mx-auto flex max-w-[1600px] items-center gap-2 px-[var(--gutter)] pb-4 pt-28 text-[10px] uppercase tracking-editorial text-ink/50 sm:pt-32">
          <Link to="/galerie" className="cursor-target hover:text-ink">Galerie</Link>
          <span>·</span>
          <Link to="/galerie" className="cursor-target hover:text-ink">{serie?.title}</Link>
          <span>·</span>
          <span className="text-ink">{artwork.title}</span>
        </div>
      </div>

      <section className="bg-bone py-12 sm:py-20">
        <div className="mx-auto grid max-w-[1600px] gap-12 px-[var(--gutter)] lg:grid-cols-12 lg:gap-20">
          {/* Image */}
          <motion.div
            initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-7"
          >
            <ZoomableArtwork artwork={artwork} onOpen={() => setZoomOpen(true)} />
            <button
              onClick={() => setZoomOpen(true)}
              className="cursor-target mt-4 inline-flex items-center gap-2 text-[11px] uppercase tracking-editorial text-ink/55 hover:text-ink"
            >
              <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="11" cy="11" r="7"/><path d="m20 20-3-3"/><path d="M11 8v6M8 11h6"/>
              </svg>
              Voir en plein écran
            </button>
          </motion.div>

          {/* Info */}
          <motion.div
            initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1, ease: [0.16, 1, 0.3, 1], delay: 0.15 }}
            className="lg:col-span-5"
          >
            <div className="lg:sticky lg:top-32">
              <span className="text-[10px] uppercase tracking-editorial text-ink/45">{serie?.title} · {artwork.year}</span>
              <MaskReveal>
                <h1 className="mt-3 font-display text-display-md leading-[0.95] text-balance">
                  {artwork.title}
                </h1>
              </MaskReveal>

              <p className="mt-6 inline-flex items-center gap-2 rounded-full border border-ink/15 px-3 py-1 text-[10px] uppercase tracking-editorial text-ink/65">
                <span className="h-1.5 w-1.5 rounded-full bg-gold" />
                Œuvre unique · signée et numérotée
              </p>

              <p className="lead mt-8 text-ink/75">{artwork.description}</p>

              <dl className="mt-10 grid grid-cols-2 gap-y-4 border-y border-ink/10 py-6 text-sm">
                <dt className="text-[10px] uppercase tracking-editorial text-ink/45">Technique</dt>
                <dd className="text-ink/85">{artwork.technique}</dd>
                <dt className="text-[10px] uppercase tracking-editorial text-ink/45">Dimensions</dt>
                <dd className="text-ink/85">{formatDimensions(artwork.dimensions)}</dd>
                <dt className="text-[10px] uppercase tracking-editorial text-ink/45">Année</dt>
                <dd className="text-ink/85">{artwork.year}</dd>
                <dt className="text-[10px] uppercase tracking-editorial text-ink/45">Disponibilité</dt>
                <dd className={available ? 'text-ink/85' : 'text-oxblood'}>
                  {available ? 'Disponible' : 'Vendue'}
                </dd>
              </dl>

              <div className="mt-8 flex items-baseline justify-between">
                <span className="text-[10px] uppercase tracking-editorial text-ink/45">Prix</span>
                <span className="font-display text-4xl">{formatPrice(artwork.price)}</span>
              </div>

              <motion.button
                whileHover={available ? { y: -2 } : undefined}
                whileTap={available ? { scale: 0.97 } : undefined}
                disabled={!available}
                onClick={() => addItem(artwork)}
                className={`cursor-target mt-6 group flex w-full items-center justify-center gap-3 rounded-full px-9 py-4 text-xs uppercase tracking-editorial transition ${
                  !available ? 'cursor-not-allowed border border-ink/15 text-ink/40'
                  : inCart   ? 'border border-ink bg-bone text-ink hover:bg-ink hover:text-bone'
                             : 'bg-ink text-bone hover:bg-ash-700'
                }`}
              >
                {!available ? 'Œuvre vendue' : inCart ? 'Dans votre panier' : 'Ajouter au panier'}
                {available && <span className="text-gold transition group-hover:translate-x-0.5">→</span>}
              </motion.button>

              <p className="mt-5 text-xs leading-relaxed text-ink/55">
                Paiement sécurisé · Emballage muséal · Livraison internationale assurée
                avec suivi. L'œuvre arrive prête à être accrochée, accompagnée de son
                certificat d'authenticité signé par l'artiste.
              </p>
            </div>
          </motion.div>
        </div>
      </section>

      {sister.length > 0 && (
        <section className="border-t border-ink/10 bg-bone py-24">
          <div className="mx-auto max-w-[1600px] px-[var(--gutter)]">
            <div className="mb-10 flex items-end justify-between">
              <div>
                <span className="text-[10px] uppercase tracking-editorial text-ink/45">Dans la même série</span>
                <h2 className="mt-2 font-display text-3xl">{serie?.title}</h2>
              </div>
              <Link to="/galerie" className="cursor-target text-[10px] uppercase tracking-editorial text-ink/65 hover:text-ink">
                Voir toute la galerie →
              </Link>
            </div>
            <ul className="grid gap-10 md:grid-cols-3">
              {sister.map((a) => (
                <li key={a.id}>
                  <Link to={`/oeuvre/${a.slug}`} className="cursor-target group block">
                    <div className="overflow-hidden bg-ink/5">
                      <motion.div whileHover={{ scale: 1.04 }} transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }} style={{ aspectRatio: a.dimensions.w / a.dimensions.h }}>
                        <Canvas artwork={a} className="h-full w-full" />
                      </motion.div>
                    </div>
                    <div className="mt-4 flex items-baseline justify-between">
                      <span className="font-display text-lg">{a.title}</span>
                      <span className="text-sm text-ink/65">{formatPrice(a.price)}</span>
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      <ZoomLightbox open={zoomOpen} onClose={() => setZoomOpen(false)} artwork={artwork} />
    </PageTransition>
  )
}

/* Mouse-track zoom on hover */
function ZoomableArtwork({ artwork, onOpen }) {
  const ref = useRef(null)
  const [hover, setHover] = useState(false)
  const [pos, setPos] = useState({ x: 50, y: 50 })

  const handleMove = (e) => {
    const rect = ref.current?.getBoundingClientRect()
    if (!rect) return
    setPos({
      x: ((e.clientX - rect.left) / rect.width) * 100,
      y: ((e.clientY - rect.top) / rect.height) * 100,
    })
  }

  return (
    <button
      type="button"
      onClick={onOpen}
      ref={ref}
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      onMouseMove={handleMove}
      className="cursor-target group relative block w-full overflow-hidden bg-ash-50"
      style={{ aspectRatio: artwork.dimensions.w / artwork.dimensions.h }}
      aria-label={`Zoom sur ${artwork.title}`}
    >
      <motion.div
        animate={{
          scale: hover ? 1.6 : 1,
          x: hover ? `${(50 - pos.x) * 0.6}%` : '0%',
          y: hover ? `${(50 - pos.y) * 0.6}%` : '0%',
        }}
        transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
        className="h-full w-full origin-center"
      >
        <Canvas artwork={artwork} className="h-full w-full" />
      </motion.div>
      <span className="pointer-events-none absolute right-4 top-4 inline-flex items-center gap-1.5 rounded-full bg-bone/85 px-3 py-1 text-[10px] uppercase tracking-editorial text-ink/75 opacity-0 transition group-hover:opacity-100">
        <svg viewBox="0 0 24 24" className="h-3 w-3" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="7"/><path d="m20 20-3-3"/></svg>
        Zoom
      </span>
    </button>
  )
}

function ZoomLightbox({ open, onClose, artwork }) {
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          key="lb"
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
          transition={{ duration: 0.4 }}
          className="fixed inset-0 z-[60] flex items-center justify-center bg-ink/95 px-6 py-10"
          onClick={onClose}
          role="dialog"
          aria-label={`${artwork.title} — vue plein écran`}
        >
          <button onClick={onClose} className="cursor-target absolute right-6 top-6 text-[11px] uppercase tracking-editorial text-bone/70 hover:text-bone">
            Fermer ✕
          </button>
          <motion.div
            initial={{ scale: 0.94, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.96, opacity: 0 }}
            transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="relative max-h-[88vh] w-full max-w-5xl"
            style={{ aspectRatio: artwork.dimensions.w / artwork.dimensions.h }}
          >
            <Canvas artwork={artwork} className="h-full w-full" />
          </motion.div>
          <motion.div
            initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="pointer-events-none absolute inset-x-0 bottom-6 text-center text-[10px] uppercase tracking-editorial text-bone/60"
          >
            {artwork.title} · {formatDimensions(artwork.dimensions)} · {artwork.year}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
