import type { Metadata, Viewport } from 'next';
import localFont from 'next/font/local';
import { Nav } from '@/components/site/Nav';
import { Pied } from '@/components/site/Pied';
import { site } from '@/content/site';
import './globals.css';

// Instrument Serif (titres, italique pour les œuvres ; une seule graisse) et
// Instrument Sans (textes, graisse variable 400 à 700) : licence OFL,
// hébergées avec le site (app/fonts/OFL.txt).
const titre = localFont({
  src: [
    { path: './fonts/instrument-serif-latin-400-normal.woff2', style: 'normal' },
    { path: './fonts/instrument-serif-latin-400-italic.woff2', style: 'italic' },
  ],
  variable: '--font-instrument-serif',
  weight: '400',
  display: 'swap',
});

const texte = localFont({
  src: './fonts/instrument-sans-latin-wght-normal.woff2',
  variable: '--font-instrument-sans',
  weight: '400 700',
  display: 'swap',
});

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: `${site.nom} · Galine`, template: `%s · ${site.nom}` },
  description: site.description,
  authors: [{ name: `${site.artiste} (${site.signatureArtiste})` }],
  formatDetection: { telephone: false },
  openGraph: { type: 'website', locale: 'fr_FR', siteName: site.nom },
};

export const viewport: Viewport = {
  themeColor: '#0c0b0a',
  colorScheme: 'dark',
};

// Marque la page comme animable avant le premier affichage. Sans JavaScript,
// rien n'est masqué ; si le script de l'intro n'a pas démarré au bout de 4 s,
// .intro-off rend tout visible (voir globals.css).
const boot = `(function(d){d.classList.add('js');setTimeout(function(){if(!window.__galine)d.classList.add('intro-off')},4000)})(document.documentElement)`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr" className={`${titre.variable} ${texte.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: boot }} />
      </head>
      <body>
        <a
          href="#contenu"
          className="sr-only z-50 bg-ivoire px-4 py-2 text-nuit focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
        >
          Aller au contenu
        </a>
        <Nav />
        <main id="contenu" tabIndex={-1} className="outline-none">
          {children}
        </main>
        <Pied />
      </body>
    </html>
  );
}
