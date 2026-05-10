import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import PageTransition from '../components/PageTransition.jsx'
import { MaskReveal } from '../components/Reveal.jsx'

export default function Contact() {
  const [sent, setSent] = useState(false)
  const onSubmit = (e) => { e.preventDefault(); setSent(true) }

  return (
    <PageTransition>
      <section className="bg-bone pb-24 pt-32 sm:pt-44">
        <div className="mx-auto grid max-w-[1600px] gap-12 px-[var(--gutter)] lg:grid-cols-12 lg:gap-20">
          <motion.div
            initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.95, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-5"
          >
            <span className="text-[10px] uppercase tracking-editorial text-ink/45">Contact</span>
            <MaskReveal>
              <h1 className="mt-4 font-display text-display-lg leading-[0.92] text-balance">
                Écrire à<br/>
                <span className="italic text-ink/55">l'atelier.</span>
              </h1>
            </MaskReveal>
            <p className="lead mt-6 max-w-md text-ink/70">
              Une question sur une œuvre, une commande sur mesure, une visite à l'atelier ? N'hésitez pas à m'écrire.
              je réponds en personne, en général sous 48 heures.
            </p>

            <ul className="mt-12 space-y-5 text-sm">
              <li>
                <span className="block text-[10px] uppercase tracking-editorial text-ink/45">Email</span>
                <a href="mailto:contact@galine-atelier.fr" className="cursor-target mt-1 block text-ink hover:underline underline-offset-4">
                  contact@galine-atelier.fr
                </a>
              </li>
              <li>
                <span className="block text-[10px] uppercase tracking-editorial text-ink/45">Atelier</span>
                <span className="mt-1 block text-ink/85">Sur rendez-vous · Boulogne-Billancourt</span>
              </li>
              <li>
                <span className="block text-[10px] uppercase tracking-editorial text-ink/45">Suivre</span>
                <div className="mt-1 flex gap-5 text-ink/85">
                  <a href="#" className="cursor-target hover:text-ink">Instagram</a>
                  <a href="#" className="cursor-target hover:text-ink">Pinterest</a>
                </div>
              </li>
            </ul>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.95, ease: [0.16, 1, 0.3, 1], delay: 0.15 }}
            className="lg:col-span-7"
          >
            <div className="relative rounded-2xl border border-ink/10 bg-cream p-8 sm:p-12">
              <AnimatePresence mode="wait">
                {sent ? (
                  <motion.div key="thx" initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
                    transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
                    className="flex min-h-[24rem] flex-col items-center justify-center text-center"
                  >
                    <span className="text-[10px] uppercase tracking-editorial text-ink/45">Message envoyé</span>
                    <p className="mt-4 max-w-sm font-display text-3xl text-balance">Merci. Je vous écris très bientôt.</p>
                    <button onClick={() => setSent(false)} className="cursor-target mt-8 text-[11px] uppercase tracking-editorial text-ink/60 hover:text-ink">
                      Écrire un autre message →
                    </button>
                  </motion.div>
                ) : (
                  <motion.form key="form" onSubmit={onSubmit} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="space-y-5">
                    <div className="grid gap-5 sm:grid-cols-2">
                      <Field label="Nom" name="name" required />
                      <Field label="Email" name="email" type="email" required />
                    </div>
                    <Field label="Sujet" name="subject" />
                    <Field label="Message" name="message" textarea required />
                    <motion.button whileHover={{ y: -2 }} whileTap={{ scale: 0.97 }} type="submit"
                      className="cursor-target group inline-flex items-center gap-3 rounded-full bg-ink px-8 py-4 text-xs uppercase tracking-editorial text-bone transition hover:bg-ash-700"
                    >
                      Envoyer
                      <span className="text-gold transition group-hover:translate-x-0.5">→</span>
                    </motion.button>
                    <p className="text-xs text-ink/50">Vos informations ne sont jamais partagées. Réponse personnelle sous 48 h.</p>
                  </motion.form>
                )}
              </AnimatePresence>
            </div>
          </motion.div>
        </div>
      </section>
    </PageTransition>
  )
}

function Field({ label, name, type = 'text', required = false, textarea = false }) {
  const cls = 'peer w-full bg-transparent border-0 border-b border-ink/20 py-3 text-ink placeholder-transparent focus:border-ink focus:outline-none transition'
  return (
    <label className="relative block">
      {textarea
        ? <textarea id={name} name={name} rows={5} placeholder={label} required={required} className={`${cls} resize-none`} />
        : <input id={name} name={name} type={type} placeholder={label} required={required} className={cls} />}
      <span className="pointer-events-none absolute left-0 top-3 text-sm text-ink/55 transition-all peer-placeholder-shown:translate-y-0 peer-placeholder-shown:text-base peer-focus:-translate-y-5 peer-focus:text-[10px] peer-focus:uppercase peer-focus:tracking-editorial peer-focus:text-ink peer-[:not(:placeholder-shown)]:-translate-y-5 peer-[:not(:placeholder-shown)]:text-[10px] peer-[:not(:placeholder-shown)]:uppercase peer-[:not(:placeholder-shown)]:tracking-editorial">
        {label}
      </span>
    </label>
  )
}
