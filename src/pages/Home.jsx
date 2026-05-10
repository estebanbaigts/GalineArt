import { useRef } from 'react'
import { motion, useScroll, useTransform } from 'framer-motion'
import { Link } from 'react-router-dom'
import PageTransition from '../components/PageTransition.jsx'
import { MaskReveal } from '../components/Reveal.jsx'
import Canvas from '../components/Canvas.jsx'
import { artworks, seriesList } from '../data/artworks.js'
import { formatDimensions, formatPrice } from '../utils/format.js'

export default function Home() {
  const heroRef = useRef(null)
  const { scrollYProgress: heroProgress } = useScroll({
    target: heroRef, offset: ['start start', 'end start'],
  })
  const heroScale = useTransform(heroProgress, [0, 1], [1, 1.15])
  const heroY     = useTransform(heroProgress, [0, 1], ['0%', '12%'])
  const heroFade  = useTransform(heroProgress, [0, 0.6, 1], [1, 0.85, 0.4])

  const hero = artworks[3]            // Aurora basse
  const featured = [artworks[0], artworks[5], artworks[9]]
  const stripWorks = [artworks[2], artworks[7], artworks[11], artworks[1], artworks[10]]

  return (
    <PageTransition>
      {/* ───────────────── HERO — full-bleed cinematic ───────────────── */}
      <section ref={heroRef} className="relative isolate min-h-[110vh] overflow-hidden bg-ink">
        <motion.div style={{ scale: heroScale, y: heroY, opacity: heroFade }} className="absolute inset-0">
          <Canvas artwork={hero} className="h-full w-full" />
        </motion.div>
        <div className="absolute inset-0 bg-gradient-to-b from-ink/35 via-ink/15 to-ink/65" />

        {/* HUD-like top meta */}
        <motion.div
          initial={{ opacity: 0 }} animate={{ opacity: 1 }}
          transition={{ delay: 0.7, duration: 0.8 }}
          className="absolute left-[var(--gutter)] right-[var(--gutter)] top-28 flex items-center justify-between text-[10px] uppercase tracking-editorial text-bone/65"
        >
          <span>◇ Galine — Atelier</span>
          <span className="hidden md:inline">Œuvre présentée  <em className="font-display italic text-bone normal-case tracking-normal">{hero.title}</em></span>
          <span>{hero.year} · {formatDimensions(hero.dimensions)}</span>
        </motion.div>

        {/* Title block — bottom anchored */}
        <div className="absolute inset-x-0 bottom-0 px-[var(--gutter)] pb-16 sm:pb-24">
          <div className="mx-auto max-w-[1600px]">
            <motion.span
              initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5, duration: 0.7 }}
              className="inline-flex w-fit items-center gap-3 rounded-full border border-bone/30 bg-bone/10 px-3.5 py-1.5 text-[10px] uppercase tracking-editorial text-bone backdrop-blur"
            >
              <span className="h-1.5 w-1.5 rounded-full bg-gold" />
              Nouvelle collection · Printemps MMXXVI
            </motion.span>

            <MaskReveal delay={0.2} className="mt-7 max-w-5xl">
              <h1 className="font-display text-display-xl text-balance text-bone">
                L'émotion<br/>
                <span className="italic font-light text-bone/85">capturée</span> sur toile.
              </h1>
            </MaskReveal>

            <motion.div
              initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 1.4, duration: 0.7 }}
              className="mt-12 flex flex-col items-start gap-6 md:flex-row md:items-end md:justify-between"
            >
              <p className="lead max-w-md text-bone/75">
                Atelier de l'artiste peintre Galine. Chaque toile est unique,
                peinte à la main, signée et numérotée.
              </p>
              <div className="flex items-center gap-6">
                <Link to="/galerie" className="cursor-target group inline-flex items-center gap-3 rounded-full bg-bone px-8 py-4 text-xs uppercase tracking-editorial text-ink shadow-[0_20px_60px_-20px_rgba(0,0,0,0.5)] transition hover:bg-cream">
                  Découvrir les œuvres
                  <span className="text-gold transition group-hover:translate-x-1">→</span>
                </Link>
                <Link to="/atelier" className="cursor-target text-sm text-bone/70 underline-offset-4 transition hover:text-bone hover:underline">
                  L'atelier
                </Link>
              </div>
            </motion.div>
          </div>
        </div>

        {/* Scroll cue */}
        <motion.div
          initial={{ opacity: 0 }} animate={{ opacity: 1 }}
          transition={{ delay: 1.8, duration: 1 }}
          className="absolute bottom-6 left-1/2 -translate-x-1/2 text-[10px] uppercase tracking-editorial text-bone/55"
        >
          ↓  Scroll
        </motion.div>
      </section>

      {/* ───────────────── MARQUEE — running statement ───────────────── */}
      <section aria-hidden className="relative overflow-hidden border-y border-ink/10 bg-bone py-8">
        <div className="marquee-track flex w-max gap-12 whitespace-nowrap font-display italic text-display-sm text-ink/85">
          {Array.from({ length: 4 }).flatMap((_, k) =>
            ['Lumières', '·', 'Silences', '·', 'Floraisons', '·', ' Galine-Atelier', '·']
              .map((w, i) => <span key={`${k}-${i}`} className="px-2">{w}</span>)
          )}
        </div>
      </section>

      {/* ───────────────── MANIFESTO ───────────────── */}
      <section className="bg-bone py-28 sm:py-36">
        <div className="mx-auto max-w-3xl px-[var(--gutter)] text-center">
          <motion.span
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7 }}
            className="text-[10px] uppercase tracking-editorial text-ink/45"
          >
            Manifeste
          </motion.span>
          <MaskReveal>
            <p className="mt-6 font-display text-display-sm leading-tight text-balance">
              Une peinture n'est pas une décoration.<br/>
              <span className="italic text-ink/55">C'est un endroit où l'on peut s'arrêter.</span>
            </p>
          </MaskReveal>
        </div>
      </section>

      {/* ───────────────── FEATURED — three breathing pieces ───────────────── */}
      <section className="relative bg-ink py-24 text-bone sm:py-36">
        <div className="grain absolute inset-0 grain-dark" />
        <div className="relative mx-auto max-w-[1600px] px-[var(--gutter)]">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-80px' }}
            transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
            className="mb-16 grid items-end gap-6 md:grid-cols-12"
          >
            <div className="md:col-span-7">
              <span className="text-[10px] uppercase tracking-editorial text-bone/55">§01 — Sélection</span>
              <h2 className="mt-4 font-display text-display-lg text-balance">
                Trois œuvres,<br/>
                <span className="italic text-bone/75">trois respirations.</span>
              </h2>
            </div>
            <Link to="/galerie" className="cursor-target md:col-span-4 md:col-start-9 inline-flex items-baseline gap-2 self-end text-[11px] uppercase tracking-editorial text-bone/70 hover:text-bone">
              Voir la galerie complète
              <span className="text-gold">→</span>
            </Link>
          </motion.div>

          <motion.ul
            initial="hidden" whileInView="show"
            viewport={{ once: true, margin: '-100px' }}
            variants={{ hidden: {}, show: { transition: { staggerChildren: 0.15 } } }}
            className="grid gap-8 md:grid-cols-3 md:gap-12"
          >
            {featured.map((art, i) => (
              <motion.li
                key={art.id}
                variants={{
                  hidden: { opacity: 0, y: 32 },
                  show: { opacity: 1, y: 0, transition: { duration: 1, ease: [0.16, 1, 0.3, 1] } },
                }}
                className={`group ${i === 1 ? 'md:translate-y-12' : ''}`}
              >
                <Link to={`/oeuvre/${art.slug}`} className="cursor-target block">
                  <div className="overflow-hidden">
                    <motion.div
                      whileHover={{ scale: 1.05 }}
                      transition={{ duration: 1, ease: [0.16, 1, 0.3, 1] }}
                      style={{ aspectRatio: art.dimensions.w / art.dimensions.h }}
                    >
                      <Canvas artwork={art} className="h-full w-full" />
                    </motion.div>
                  </div>
                  <div className="mt-5 flex items-baseline justify-between">
                    <span className="font-display text-2xl text-bone">{art.title}</span>
                    <span className="text-sm text-bone/65">{formatPrice(art.price)}</span>
                  </div>
                  <span className="mt-1 block text-[10px] uppercase tracking-editorial text-bone/45">
                    {formatDimensions(art.dimensions)} · {art.year}
                  </span>
                </Link>
              </motion.li>
            ))}
          </motion.ul>
        </div>
      </section>

      {/* ───────────────── HORIZONTAL STRIP — silent gallery ───────────────── */}
      <section className="bg-bone py-20 sm:py-28">
        <div className="px-[var(--gutter)]">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-80px' }}
            transition={{ duration: 0.85 }}
            className="mb-10 flex items-baseline justify-between"
          >
            <span className="text-[10px] uppercase tracking-editorial text-ink/45">§02 — Glanes</span>
            <span className="text-[10px] uppercase tracking-editorial text-ink/45">Glissez ↦</span>
          </motion.div>
        </div>

        <div className="no-scrollbar overflow-x-auto pl-[var(--gutter)]">
          <ul className="flex gap-6 pr-[var(--gutter)] sm:gap-8">
            {stripWorks.map((art) => (
              <motion.li
                key={art.id}
                initial={{ opacity: 0, y: 32 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-80px' }}
                transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
                className="flex-none"
              >
                <Link to={`/oeuvre/${art.slug}`} className="cursor-target group block">
                  <div className="relative overflow-hidden bg-ink/5" style={{ width: 'clamp(260px, 32vw, 520px)', aspectRatio: art.dimensions.w / art.dimensions.h }}>
                    <motion.div whileHover={{ scale: 1.05 }} transition={{ duration: 1, ease: [0.16, 1, 0.3, 1] }} className="h-full w-full">
                      <Canvas artwork={art} className="h-full w-full" />
                    </motion.div>
                  </div>
                  <div className="mt-4 flex items-baseline justify-between gap-6">
                    <span className="font-display text-xl">{art.title}</span>
                    <span className="text-[11px] uppercase tracking-editorial text-ink/55">{formatDimensions(art.dimensions)}</span>
                  </div>
                </Link>
              </motion.li>
            ))}
          </ul>
        </div>
      </section>

      {/* ───────────────── ATELIER ───────────────── */}
      <section className="relative bg-bone py-24 sm:py-36">
        <div className="mx-auto grid max-w-[1600px] gap-14 px-[var(--gutter)] md:grid-cols-12 md:gap-20">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-80px' }}
            transition={{ duration: 0.9 }}
            className="md:col-span-5"
          >
            <span className="text-[10px] uppercase tracking-editorial text-ink/45">§03 — L'atelier</span>
            <h2 className="mt-4 font-display text-display-md text-balance">
              Trois séries,<br/>
              <span className="italic text-ink/55">une obsession.</span>
            </h2>
            <p className="lead mt-8 text-ink/75 max-w-md">
              Le travail s'organise autour de trois séries en cours. Chacune répond
              à une obsession précise : la lumière qui se retire, la matière qui
              respire, la couleur qui persiste.
            </p>
            <Link to="/atelier" className="cursor-target mt-8 inline-flex items-baseline gap-2 border-b border-ink pb-1 text-[11px] uppercase tracking-editorial hover:gap-3 transition-all">
              Lire la démarche
              <span className="text-gold">→</span>
            </Link>
          </motion.div>

          <ul className="md:col-span-7 grid gap-6 sm:grid-cols-3">
            {seriesList.map((s, i) => (
              <motion.li
                key={s.slug}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-80px' }}
                transition={{ duration: 0.85, ease: [0.16, 1, 0.3, 1], delay: i * 0.1 }}
                className={`flex flex-col ${i === 1 ? 'sm:translate-y-10' : ''}`}
              >
                <div className="aspect-[3/4] overflow-hidden">
                  <Canvas artwork={artworks.find((a) => a.series === s.slug)} className="h-full w-full" />
                </div>
                <span className="mt-4 font-display text-2xl">{s.title}</span>
                <span className="mt-1 text-[10px] uppercase tracking-editorial text-ink/55">
                  Série en cours · {artworks.filter((a) => a.series === s.slug).length} pièces
                </span>
              </motion.li>
            ))}
          </ul>
        </div>
      </section>

      {/* ───────────────── FINAL CTA ───────────────── */}
      <section className="relative isolate overflow-hidden bg-ink py-28 text-bone sm:py-40">
        <div className="grain absolute inset-0 grain-dark" />
        <div className="relative mx-auto max-w-4xl px-[var(--gutter)] text-center">
          <MaskReveal>
            <h2 className="font-display text-display-lg leading-[0.95] text-balance">
              Faites entrer une œuvre<br/>
              <span className="italic text-gold">dans votre histoire.</span>
            </h2>
          </MaskReveal>
          <motion.p
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="lead mx-auto mt-7 max-w-xl text-bone/70"
          >
            Parcourez la galerie, choisissez la toile qui vous parle, recevez-la chez vous.
            Aucun intermédiaire juste l'artiste, la peinture et vous.
          </motion.p>
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7, delay: 0.4 }}
            className="mt-12"
          >
            <Link to="/galerie" className="cursor-target group inline-flex items-center gap-3 rounded-full bg-bone px-9 py-4 text-xs uppercase tracking-editorial text-ink transition hover:bg-cream">
              Voir la galerie
              <span className="text-gold transition group-hover:translate-x-1.5">→</span>
            </Link>
          </motion.div>
        </div>
      </section>
    </PageTransition>
  )
}
