import { useMemo, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Link } from 'react-router-dom'
import PageTransition from '../components/PageTransition.jsx'
import { MaskReveal } from '../components/Reveal.jsx'
import Canvas from '../components/Canvas.jsx'
import { artworks, seriesList } from '../data/artworks.js'
import { formatDimensions, formatPrice } from '../utils/format.js'
import { useCart } from '../context/CartContext.jsx'

const sizes = [
  { id: 'all',    label: 'Tous formats',   test: () => true },
  { id: 'small',  label: 'Petits',         test: (a) => a.dimensions.w * a.dimensions.h < 6000 },
  { id: 'medium', label: 'Moyens',         test: (a) => { const s = a.dimensions.w * a.dimensions.h; return s >= 6000 && s < 11000 } },
  { id: 'large',  label: 'Grands',         test: (a) => a.dimensions.w * a.dimensions.h >= 11000 },
]
const prices = [
  { id: 'all',         label: 'Tous prix',           test: () => true },
  { id: 'under-1500',  label: 'Moins de 1 500 €',    test: (a) => a.price < 1500 },
  { id: '1500-3000',   label: '1 500 — 3 000 €',     test: (a) => a.price >= 1500 && a.price < 3000 },
  { id: 'over-3000',   label: 'Plus de 3 000 €',     test: (a) => a.price >= 3000 },
]

export default function Gallery() {
  const [serie, setSerie] = useState('all')
  const [size, setSize] = useState('all')
  const [price, setPrice] = useState('all')

  const filtered = useMemo(() => {
    const s = sizes.find((b) => b.id === size)
    const p = prices.find((b) => b.id === price)
    return artworks.filter((a) =>
      (serie === 'all' || a.series === serie) && s.test(a) && p.test(a),
    )
  }, [serie, size, price])

  return (
    <PageTransition>
      <section className="relative bg-bone pb-12 pt-32 sm:pt-44">
        <div className="mx-auto max-w-[1600px] px-[var(--gutter)]">
          <div className="grid items-end gap-6 md:grid-cols-12">
            <div className="md:col-span-8">
              <span className="text-[10px] uppercase tracking-editorial text-ink/45">
                Galerie · {filtered.length} œuvre{filtered.length > 1 ? 's' : ''}
              </span>
              <MaskReveal>
                <h1 className="mt-4 font-display text-display-lg leading-[0.92] text-balance">
                  L'ensemble<br/>
                  <span className="italic text-ink/55">disponible.</span>
                </h1>
              </MaskReveal>
            </div>
            <p className="md:col-span-4 lead text-ink/70 max-w-md">
              Chaque toile est unique. Une œuvre vendue n'est jamais reproduite ni rééditée.
              c'est une promesse.
            </p>
          </div>

          {/* Filters */}
          <div className="mt-16 flex flex-col gap-6 border-y border-ink/10 py-6 lg:flex-row lg:items-center lg:gap-12">
            <FilterGroup label="Collection" value={serie} onChange={setSerie}
              options={[{ id: 'all', label: 'Toutes' }, ...seriesList.map((s) => ({ id: s.slug, label: s.title }))]} />
            <FilterGroup label="Format" value={size} onChange={setSize} options={sizes} />
            <FilterGroup label="Prix"   value={price} onChange={setPrice} options={prices} />
          </div>
        </div>
      </section>

      {/* Grid */}
      <section className="bg-bone pb-32">
        <div className="mx-auto max-w-[1600px] px-[var(--gutter)]">
          {filtered.length === 0 ? (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mx-auto mt-20 max-w-md text-center">
              <p className="font-display text-2xl text-balance text-ink/70">
                Aucune œuvre ne correspond à ces critères.
              </p>
              <button onClick={() => { setSerie('all'); setSize('all'); setPrice('all') }} className="cursor-target mt-6 text-[11px] uppercase tracking-editorial text-ink/70 hover:text-ink">
                Réinitialiser →
              </button>
            </motion.div>
          ) : (
            <AnimatePresence mode="wait">
              <motion.ul
                key={`${serie}-${size}-${price}`}
                initial="hidden" animate="show" exit={{ opacity: 0 }}
                variants={{ hidden: {}, show: { transition: { staggerChildren: 0.07 } } }}
                className="grid gap-x-6 gap-y-20 sm:grid-cols-2 lg:grid-cols-3 lg:gap-x-10"
              >
                {filtered.map((a, i) => (
                  <ArtworkCard key={a.id} artwork={a} index={i} />
                ))}
              </motion.ul>
            </AnimatePresence>
          )}
        </div>
      </section>
    </PageTransition>
  )
}

function FilterGroup({ label, value, onChange, options }) {
  return (
    <div className="flex flex-wrap items-center gap-3">
      <span className="text-[10px] uppercase tracking-editorial text-ink/45">{label}</span>
      <div className="flex flex-wrap gap-2">
        {options.map((o) => {
          const active = o.id === value
          return (
            <button key={o.id} onClick={() => onChange(o.id)}
              className={`cursor-target relative rounded-full border px-4 py-1.5 text-xs transition ${
                active ? 'border-ink bg-ink text-bone' : 'border-ink/15 text-ink/65 hover:border-ink/40 hover:text-ink'
              }`}
            >
              {o.label}
            </button>
          )
        })}
      </div>
    </div>
  )
}

function ArtworkCard({ artwork, index }) {
  const { stock } = useCart()
  const available = stock[artwork.id]
  const aspect = artwork.dimensions.w / artwork.dimensions.h

  // Slight vertical offset for editorial rhythm
  const offset = (index % 3 === 1) ? 'lg:translate-y-12' : (index % 3 === 2 ? 'lg:translate-y-6' : '')

  return (
    <motion.li
      variants={{
        hidden: { opacity: 0, y: 28 },
        show: { opacity: 1, y: 0, transition: { duration: 0.95, ease: [0.16, 1, 0.3, 1] } },
      }}
      className={`group flex flex-col ${offset}`}
    >
      <Link to={`/oeuvre/${artwork.slug}`} className="cursor-target block">
        <div className="relative overflow-hidden bg-ash-50">
          <motion.div
            whileHover={{ scale: 1.04 }}
            transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
            style={{ aspectRatio: aspect }}
            className="w-full"
          >
            <Canvas artwork={artwork} className="h-full w-full" />
          </motion.div>
          {!available && (
            <span className="absolute left-4 top-4 rounded-full bg-bone/90 px-3 py-1 text-[10px] uppercase tracking-editorial text-ink">
              Vendue
            </span>
          )}
          {/* Overlay caption on hover */}
          <div className="pointer-events-none absolute inset-0 flex items-end opacity-0 transition-opacity duration-500 group-hover:opacity-100">
            <div className="w-full bg-gradient-to-t from-ink/70 via-ink/20 to-transparent p-5">
              <div className="flex items-end justify-between text-bone">
                <div>
                  <span className="block text-[10px] uppercase tracking-editorial text-bone/70">
                    {formatDimensions(artwork.dimensions)} · {artwork.year}
                  </span>
                  <span className="mt-1 block font-display text-xl">{artwork.title}</span>
                </div>
                <span className="text-sm">{formatPrice(artwork.price)}</span>
              </div>
            </div>
          </div>
        </div>
      </Link>

      <div className="mt-5 flex items-baseline justify-between">
        <Link to={`/oeuvre/${artwork.slug}`} className="cursor-target font-display text-xl hover:underline underline-offset-4">
          {artwork.title}
        </Link>
        <span className="text-sm text-ink/70">{formatPrice(artwork.price)}</span>
      </div>
      <span className="mt-1 text-[10px] uppercase tracking-editorial text-ink/45">
        {formatDimensions(artwork.dimensions)} · {artwork.technique}
      </span>
    </motion.li>
  )
}
