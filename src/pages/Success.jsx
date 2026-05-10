import { motion } from 'framer-motion'
import { Link } from 'react-router-dom'
import PageTransition from '../components/PageTransition.jsx'

export default function Success() {
  return (
    <PageTransition>
      <section className="relative isolate min-h-screen overflow-hidden bg-ink text-bone">
        <div className="grain absolute inset-0 grain-dark" />
        <div className="relative mx-auto flex min-h-screen max-w-3xl flex-col items-center justify-center px-[var(--gutter)] text-center">
          <motion.span
            initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
            className="inline-flex h-16 w-16 items-center justify-center rounded-full border border-bone/30"
          >
            <motion.svg viewBox="0 0 24 24" className="h-7 w-7 text-gold" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
              <motion.path d="m4 12 5 5L20 6"
                initial={{ pathLength: 0 }} animate={{ pathLength: 1 }}
                transition={{ duration: 0.9, delay: 0.4, ease: [0.16, 1, 0.3, 1] }}
              />
            </motion.svg>
          </motion.span>

          <motion.span initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4, duration: 0.6 }}
            className="mt-10 text-[10px] uppercase tracking-editorial text-bone/60"
          >
            Commande confirmée
          </motion.span>

          <motion.h1
            initial={{ opacity: 0, y: 18, filter: 'blur(8px)' }} animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
            transition={{ delay: 0.55, duration: 1, ease: [0.16, 1, 0.3, 1] }}
            className="mt-6 font-display text-display-lg leading-[0.95] text-balance"
          >
            L'œuvre est<br/>
            <span className="italic text-gold">en route vers vous.</span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.85, duration: 0.7 }}
            className="lead mt-8 max-w-lg text-bone/70"
          >
            Un email de confirmation a été envoyé. L'atelier prépare votre œuvre dans
            les jours qui viennent : emballage muséal, certificat d'authenticité,
            suivi en temps réel.
          </motion.p>

          <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1.05, duration: 0.7 }} className="mt-12 flex flex-col items-center gap-4 sm:flex-row">
            <Link to="/galerie" className="cursor-target group inline-flex items-center gap-3 rounded-full bg-bone px-9 py-4 text-xs uppercase tracking-editorial text-ink transition hover:bg-cream">
              Continuer la visite
              <span className="text-gold transition group-hover:translate-x-0.5">→</span>
            </Link>
            <Link to="/" className="cursor-target text-sm text-bone/65 underline-offset-4 hover:text-bone hover:underline">
              Retour à l'accueil
            </Link>
          </motion.div>
        </div>
      </section>
    </PageTransition>
  )
}
