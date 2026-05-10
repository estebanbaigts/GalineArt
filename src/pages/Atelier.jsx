import { motion } from 'framer-motion'
import { Link } from 'react-router-dom'
import PageTransition from '../components/PageTransition.jsx'
import { MaskReveal } from '../components/Reveal.jsx'

export default function Atelier() {
  return (
    <PageTransition>
      {/* HEADER */}
      <section className="relative bg-bone pb-20 pt-32 sm:pt-44">
        <div className="mx-auto max-w-[1600px] px-[var(--gutter)]">
          <span className="text-[10px] uppercase tracking-editorial text-ink/45">Atelier — portrait</span>
          <MaskReveal>
            <h1 className="mt-4 max-w-5xl font-display text-display-lg leading-[0.92] text-balance">
              Galine,<br/>
              <span className="italic text-ink/55">peintre.</span>
            </h1>
          </MaskReveal>
        </div>
      </section>

      {/* PORTRAIT + BIO */}
      <section className="bg-bone pb-24">
        <div className="mx-auto grid max-w-[1600px] gap-14 px-[var(--gutter)] lg:grid-cols-12 lg:gap-20">
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true, margin: '-80px' }}
            transition={{ duration: 1, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-5"
          >
            <div className="relative aspect-[4/5] overflow-hidden bg-ash-100">
              <div className="absolute inset-0" style={{
                background: 'radial-gradient(60% 60% at 50% 35%, #e8d8c2 0%, #b89c7c 45%, #5e4a35 80%, #1a1410 100%)',
              }}/>
              <div className="absolute inset-0 mix-blend-overlay opacity-40" style={{
                backgroundImage: `url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='400' height='500'><filter id='n'><feTurbulence baseFrequency='0.6' numOctaves='3'/></filter><rect width='100%' height='100%' filter='url(%23n)'/></svg>")`,
                backgroundSize: 'cover',
              }}/>
              <div className="absolute inset-0 bg-gradient-to-t from-ink/40 via-transparent" />
              <div className="absolute bottom-5 left-5 text-bone">
                <span className="block text-[10px] uppercase tracking-editorial text-bone/70">Atelier · Boulogne-Billancourt</span>
                <span className="mt-1 block font-display text-2xl italic">Galine</span>
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-80px' }}
            transition={{ duration: 0.95 }}
            className="lg:col-span-7"
          >
            <p className="lead text-ink/85">
              Galine peint depuis l'enfance. Elle a traversé les Beaux-Arts de Paris,
              et une carrière brève qui ne
              lui ressemblait pas. Elle est revenue à la peinture en 2019 pour ne plus
              s'en éloigner.
            </p>
            <div className="mt-8 grid grid-cols-2 gap-x-8 gap-y-5 border-y border-ink/10 py-6 text-sm">
              <div><span className="block text-[10px] uppercase tracking-editorial text-ink/45">Né·e</span><span className="mt-1 block">1989 . Paris</span></div>
              <div><span className="block text-[10px] uppercase tracking-editorial text-ink/45">Vit & travaille</span><span className="mt-1 block">Boulogne-Billancourt</span></div>
              <div><span className="block text-[10px] uppercase tracking-editorial text-ink/45">Formation</span><span className="mt-1 block">ENSBA Paris (2008–2013)</span></div>
              <div><span className="block text-[10px] uppercase tracking-editorial text-ink/45">Représentée par</span><span className="mt-1 block">Atelier Galine . privé</span></div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* DÉMARCHE */}
      <section className="relative bg-cream py-24 sm:py-32">
        <div className="mx-auto grid max-w-[1600px] gap-14 px-[var(--gutter)] lg:grid-cols-12 lg:gap-24">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-80px' }}
            transition={{ duration: 0.95, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-4"
          >
            <span className="text-[10px] uppercase tracking-editorial text-ink/45">Démarche</span>
            <h2 className="mt-4 font-display text-display-md text-balance leading-tight">
              Peindre ce qui<br/>
              <span className="italic">précède le visible.</span>
            </h2>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-80px' }}
            transition={{ duration: 0.95, delay: 0.15 }}
            className="space-y-6 text-base leading-relaxed text-ink/80 lg:col-span-8 lg:text-lg"
          >
            <p>
              Le travail de Galine s'organise autour de trois séries en cours :
              <em> Lumières</em>, <em>Silences</em>, <em>Floraisons</em>. Chacune
              répond à une obsession précise : la lumière qui se retire, la matière
              qui respire, la couleur qui persiste.
            </p>
            <p>
              Les toiles sont peintes à plat, par couches successives. Chaque pièce
              demande entre trois semaines et trois mois de travail. La dernière étape
              consiste presque toujours à retirer plutôt qu'à ajouter : gratter,
              essuyer, faire ressortir le geste premier.
            </p>
            <p className="font-display italic text-2xl text-ink">
              « Je ne peins pas un sujet. Je peins l'espace que ce sujet laisse
              quand il s'en va. »
            </p>
          </motion.div>
        </div>
      </section>

      {/* CHIFFRES */}
      <section className="border-y border-ink/10 bg-bone py-16">
        <div className="mx-auto grid max-w-[1600px] grid-cols-2 gap-8 px-[var(--gutter)] md:grid-cols-4">
          {[
            ['14', 'années de pratique'],
            ['3',  'séries en cours'],
            ['13+', 'collectionneurs'],
            ['2', 'pays livrés'],
          ].map(([n, l], i) => (
            <motion.div key={l}
              initial={{ opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.7, delay: i * 0.08 }}
            >
              <div className="font-display text-5xl">{n}</div>
              <div className="mt-1 text-[10px] uppercase tracking-editorial text-ink/55">{l}</div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* PULL QUOTE / CTA */}
      <section className="bg-bone py-28 text-center">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.95 }}
          className="mx-auto max-w-3xl px-[var(--gutter)]"
        >
          <p className="font-display text-display-sm leading-tight text-balance">
            « La toile la plus juste est celle où l'on se reconnaît
            <span className="italic"> sans s'attendre à se trouver. </span>»
          </p>
          <Link to="/galerie" className="cursor-target mt-10 inline-flex items-center gap-2 border-b border-ink pb-1 text-xs uppercase tracking-editorial hover:gap-3 transition-all">
            Voir les œuvres disponibles →
          </Link>
        </motion.div>
      </section>
    </PageTransition>
  )
}
