import { AnimatePresence, motion } from 'framer-motion'
import { Link, useNavigate } from 'react-router-dom'
import { useCart } from '../context/CartContext.jsx'
import Canvas from './Canvas.jsx'
import { formatDimensions, formatPrice } from '../utils/format.js'

export default function CartDrawer() {
  const { isOpen, close, items, removeItem, subtotal } = useCart()
  const navigate = useNavigate()

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            key="bd"
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            onClick={close}
            className="fixed inset-0 z-40 bg-ink/40 backdrop-blur-sm"
          />
          <motion.aside
            key="dw"
            initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }}
            transition={{ type: 'tween', duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
            className="fixed inset-y-0 right-0 z-50 flex w-full max-w-md flex-col bg-bone text-ink shadow-2xl"
            aria-label="Panier"
          >
            <div className="flex items-center justify-between border-b border-ink/10 px-7 py-6">
              <h2 className="font-display text-2xl">Votre sélection</h2>
              <button onClick={close} className="cursor-target text-xs uppercase tracking-editorial text-ink/60 hover:text-ink">
                Fermer
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-7 py-6">
              {items.length === 0 ? (
                <motion.div
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="flex h-full flex-col items-center justify-center text-center"
                >
                  <span className="mb-4 text-[10px] uppercase tracking-editorial text-ink/45">Panier vide</span>
                  <p className="font-display text-2xl text-balance">Aucune œuvre n'attend<br/>encore son mur.</p>
                  <Link to="/galerie" onClick={close} className="cursor-target mt-8 inline-flex items-center gap-2 border-b border-ink pb-1 text-xs uppercase tracking-editorial hover:gap-3 transition-all">
                    Découvrir la galerie →
                  </Link>
                </motion.div>
              ) : (
                <ul className="divide-y divide-ink/10">
                  <AnimatePresence initial={false}>
                    {items.map((it) => (
                      <motion.li
                        key={it.id}
                        layout
                        initial={{ opacity: 0, x: 30 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, height: 0, marginTop: 0, marginBottom: 0 }}
                        transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
                        className="flex gap-4 py-5"
                      >
                        <Canvas artwork={it} className="h-24 w-20 flex-none" />
                        <div className="flex flex-1 flex-col">
                          <Link to={`/oeuvre/${it.slug}`} onClick={close} className="cursor-target font-display text-lg leading-tight hover:underline underline-offset-4">
                            {it.title}
                          </Link>
                          <span className="mt-1 text-[10px] uppercase tracking-editorial text-ink/50">
                            {formatDimensions(it.dimensions)} · {it.year}
                          </span>
                          <span className="mt-auto text-sm">{formatPrice(it.price)}</span>
                        </div>
                        <button onClick={() => removeItem(it.id)} className="cursor-target self-start text-[10px] uppercase tracking-editorial text-ink/40 hover:text-oxblood">
                          Retirer
                        </button>
                      </motion.li>
                    ))}
                  </AnimatePresence>
                </ul>
              )}
            </div>

            {items.length > 0 && (
              <motion.div layout className="border-t border-ink/10 bg-bone px-7 py-6">
                <div className="flex items-baseline justify-between">
                  <span className="text-[10px] uppercase tracking-editorial text-ink/60">Sous-total</span>
                  <span className="font-display text-2xl">{formatPrice(subtotal)}</span>
                </div>
                <p className="mt-1 text-xs text-ink/50">Livraison & emballage muséal calculés à l'étape suivante.</p>
                <button
                  onClick={() => { close(); navigate('/checkout') }}
                  className="cursor-target mt-5 group flex w-full items-center justify-center gap-2 rounded-full bg-ink py-4 text-xs uppercase tracking-editorial text-bone transition hover:bg-ash-700"
                >
                  Passer à la caisse
                  <span className="transition group-hover:translate-x-0.5">→</span>
                </button>
              </motion.div>
            )}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  )
}
