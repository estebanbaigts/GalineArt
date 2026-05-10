import { Link } from 'react-router-dom'
import { MaskReveal } from './Reveal.jsx'

export default function Footer() {
  return (
    <footer className="relative isolate overflow-hidden bg-ink text-bone">
      <div className="grain absolute inset-0 grain-dark" />
      <div className="relative mx-auto max-w-[1600px] px-[var(--gutter)] pt-24 sm:pt-32">
        {/* Massive mark */}
        <MaskReveal>
          <div className="font-display text-[clamp(5rem,18vw,18rem)] italic leading-[0.85] text-bone/95 tracking-[-0.04em]">
            Galine
          </div>
        </MaskReveal>

        <div className="mt-12 grid gap-12 border-t border-bone/10 pt-12 md:grid-cols-12">
          <div className="md:col-span-5">
            <p className="lead text-bone/75 max-w-md">
              Atelier de peinture contemporaine. Œuvres uniques, signées et numérotées,
              expédiées avec un soin muséal partout dans le monde.
            </p>
          </div>
          <div className="md:col-span-3">
            <span className="text-[10px] uppercase tracking-editorial text-bone/45">Visiter</span>
            <ul className="mt-4 space-y-2 text-sm">
              <li><Link to="/galerie" className="cursor-target text-bone/85 hover:text-bone">Galerie</Link></li>
              <li><Link to="/atelier" className="cursor-target text-bone/85 hover:text-bone">L'atelier</Link></li>
              <li><Link to="/contact" className="cursor-target text-bone/85 hover:text-bone">Contact</Link></li>
            </ul>
          </div>
          <div className="md:col-span-4">
            <span className="text-[10px] uppercase tracking-editorial text-bone/45">Atelier</span>
            <ul className="mt-4 space-y-2 text-sm text-bone/85">
              <li>contact@galine-atelier.fr</li>
              <li>Sur rendez-vous · Boulogne-Billancourt</li>
              <li className="flex gap-4 pt-2">
                <a href="#" className="cursor-target hover:text-bone">Instagram</a>
                <a href="#" className="cursor-target hover:text-bone">Pinterest</a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-16 flex flex-col items-start justify-between gap-3 border-t border-bone/10 py-8 text-[10px] uppercase tracking-editorial text-bone/45 md:flex-row md:items-center">
          <span>© Atelier Galine — Tous droits réservés</span>
        </div>
      </div>
    </footer>
  )
}
