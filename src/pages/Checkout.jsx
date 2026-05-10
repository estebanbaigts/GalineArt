import { useState } from 'react'
import { motion } from 'framer-motion'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import PageTransition from '../components/PageTransition.jsx'
import Canvas from '../components/Canvas.jsx'
import { useCart } from '../context/CartContext.jsx'
import { formatDimensions, formatPrice } from '../utils/format.js'

const SHIPPING = 90

export default function Checkout() {
  const { items, subtotal, completeOrder } = useCart()
  const navigate = useNavigate()
  const [step, setStep] = useState('details')
  const total = subtotal + (items.length ? SHIPPING : 0)

  if (items.length === 0 && step !== 'processing') return <Navigate to="/galerie" replace />

  const onSubmit = (e) => {
    e.preventDefault()
    if (step === 'details') return setStep('payment')
    setStep('processing')
    window.setTimeout(() => { completeOrder(); navigate('/merci') }, 1700)
  }

  return (
    <PageTransition>
      <section className="bg-bone pb-24 pt-32 sm:pt-44">
        <div className="mx-auto max-w-[1600px] px-[var(--gutter)]">
          <div className="mb-12">
            <span className="text-[10px] uppercase tracking-editorial text-ink/45">Caisse</span>
            <h1 className="mt-3 font-display text-display-md">Finaliser votre commande</h1>
            <Steps current={step} />
          </div>

          <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">
            <form onSubmit={onSubmit} className="lg:col-span-7 space-y-10">
              {step === 'details' && (
                <motion.section key="d" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }} className="space-y-8">
                  <SectionHeader index="01" title="Coordonnées" />
                  <div className="grid gap-5 sm:grid-cols-2">
                    <Field label="Prénom" name="firstName" required />
                    <Field label="Nom" name="lastName" required />
                  </div>
                  <Field label="Email" name="email" type="email" required />
                  <Field label="Téléphone" name="phone" type="tel" />

                  <SectionHeader index="02" title="Livraison" />
                  <Field label="Adresse" name="address" required />
                  <div className="grid gap-5 sm:grid-cols-3">
                    <Field label="Code postal" name="zip" required />
                    <Field label="Ville" name="city" required className="sm:col-span-2" />
                  </div>
                  <Field label="Pays" name="country" defaultValue="France" required />

                  <button type="submit" className="cursor-target group inline-flex items-center gap-3 rounded-full bg-ink px-9 py-4 text-xs uppercase tracking-editorial text-bone transition hover:bg-ash-700">
                    Continuer vers le paiement
                    <span className="text-gold transition group-hover:translate-x-0.5">→</span>
                  </button>
                </motion.section>
              )}

              {step === 'payment' && (
                <motion.section key="p" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }} className="space-y-8">
                  <SectionHeader index="03" title="Paiement sécurisé" />
                  <p className="text-sm text-ink/65">
                    Démonstration — aucun paiement réel n'est traité. Branchez Stripe
                    ou Mollie pour la production.
                  </p>
                  <Field label="Numéro de carte" name="card" inputMode="numeric" required defaultValue="4242 4242 4242 4242" />
                  <div className="grid gap-5 sm:grid-cols-3">
                    <Field label="MM/AA" name="expiry" required defaultValue="12/29" />
                    <Field label="CVC" name="cvc" required defaultValue="123" />
                    <Field label="Code postal" name="zip" required />
                  </div>
                  <div className="flex items-center gap-4">
                    <button type="button" onClick={() => setStep('details')} className="cursor-target text-[11px] uppercase tracking-editorial text-ink/55 hover:text-ink">
                      ← Retour
                    </button>
                    <button type="submit" className="cursor-target group inline-flex items-center gap-3 rounded-full bg-ink px-9 py-4 text-xs uppercase tracking-editorial text-bone transition hover:bg-ash-700">
                      Régler {formatPrice(total)}
                      <span className="text-gold transition group-hover:translate-x-0.5">→</span>
                    </button>
                  </div>
                </motion.section>
              )}

              {step === 'processing' && (
                <motion.section key="proc" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.4 }} className="flex h-72 flex-col items-center justify-center">
                  <motion.span className="block h-10 w-10 rounded-full border border-ink/20 border-t-ink" animate={{ rotate: 360 }} transition={{ duration: 1.1, repeat: Infinity, ease: 'linear' }} />
                  <p className="mt-6 text-[11px] uppercase tracking-editorial text-ink/55">Paiement en cours…</p>
                </motion.section>
              )}
            </form>

            <aside className="lg:col-span-5">
              <div className="sticky top-32 rounded-2xl border border-ink/10 bg-cream p-7">
                <span className="text-[10px] uppercase tracking-editorial text-ink/45">Récapitulatif</span>
                <ul className="mt-5 divide-y divide-ink/10">
                  {items.map((it) => (
                    <li key={it.id} className="flex gap-4 py-4">
                      <Canvas artwork={it} className="h-20 w-16 flex-none" />
                      <div className="flex flex-1 flex-col">
                        <Link to={`/oeuvre/${it.slug}`} className="cursor-target font-display text-lg leading-tight hover:underline underline-offset-4">
                          {it.title}
                        </Link>
                        <span className="text-[10px] uppercase tracking-editorial text-ink/50">
                          {formatDimensions(it.dimensions)} · {it.year}
                        </span>
                      </div>
                      <span className="self-start text-sm">{formatPrice(it.price)}</span>
                    </li>
                  ))}
                </ul>
                <div className="mt-6 space-y-2 border-t border-ink/10 pt-5 text-sm">
                  <Row label="Sous-total" value={formatPrice(subtotal)} />
                  <Row label="Livraison muséale" value={formatPrice(SHIPPING)} />
                  <div className="mt-2 flex items-baseline justify-between border-t border-ink/10 pt-3">
                    <span className="text-[10px] uppercase tracking-editorial text-ink/55">Total</span>
                    <span className="font-display text-2xl">{formatPrice(total)}</span>
                  </div>
                </div>
                <p className="mt-5 text-xs text-ink/50">
                  Emballage en caisse-bois sur mesure, suivi en temps réel, assurance incluse.
                </p>
              </div>
            </aside>
          </div>
        </div>
      </section>
    </PageTransition>
  )
}

function Steps({ current }) {
  const order = ['details', 'payment', 'processing']
  const idx = order.indexOf(current)
  const labels = ['Coordonnées', 'Paiement', 'Confirmation']
  return (
    <ol className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-2 text-[10px] uppercase tracking-editorial text-ink/45">
      {labels.map((l, i) => (
        <li key={l} className={i <= idx ? 'text-ink' : ''}>
          <span className="mr-2">0{i + 1}</span>{l}
          {i < labels.length - 1 && <span className="ml-6 text-ink/25">/</span>}
        </li>
      ))}
    </ol>
  )
}

function SectionHeader({ index, title }) {
  return (
    <div className="flex items-baseline gap-3 border-b border-ink/10 pb-2">
      <span className="text-[10px] uppercase tracking-editorial text-ink/45">{index}</span>
      <h2 className="font-display text-2xl">{title}</h2>
    </div>
  )
}

function Row({ label, value }) {
  return (
    <div className="flex items-center justify-between text-sm">
      <span className="text-ink/65">{label}</span>
      <span>{value}</span>
    </div>
  )
}

function Field({ label, name, type = 'text', required, defaultValue, className = '', inputMode }) {
  return (
    <label className={`relative block ${className}`}>
      <input id={name} name={name} type={type} inputMode={inputMode} defaultValue={defaultValue} placeholder={label} required={required}
        className="peer w-full bg-transparent border-0 border-b border-ink/20 py-3 text-ink placeholder-transparent focus:border-ink focus:outline-none transition" />
      <span className="pointer-events-none absolute left-0 top-3 text-sm text-ink/55 transition-all peer-placeholder-shown:translate-y-0 peer-placeholder-shown:text-base peer-focus:-translate-y-5 peer-focus:text-[10px] peer-focus:uppercase peer-focus:tracking-editorial peer-focus:text-ink peer-[:not(:placeholder-shown)]:-translate-y-5 peer-[:not(:placeholder-shown)]:text-[10px] peer-[:not(:placeholder-shown)]:uppercase peer-[:not(:placeholder-shown)]:tracking-editorial">
        {label}
      </span>
    </label>
  )
}
