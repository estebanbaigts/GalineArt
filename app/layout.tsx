import type { Metadata, Viewport } from 'next';
import localFont from 'next/font/local';
import { Nav } from '@/components/site/Nav';
import { Pied } from '@/components/site/Pied';
import { site } from '@/content/site';
import './globals.css';

// Marcellus (titres, noms et titres d'œuvres ; une seule graisse, romain
// seul : rien n'y est en italique) et Jost (textes, graisse variable ; son
// italique sert aux titres d'œuvres cités dans le texte) : licence OFL,
// hébergées avec le site (app/fonts/OFL.txt). Marcellus remplace Bodoni Moda
// depuis le 18 décembre 2026 : son grand italique fatiguait la lecture.
const titre = localFont({
  src: './fonts/marcellus-latin-400-normal.woff2',
  variable: '--font-marcellus',
  weight: '400',
  display: 'swap',
});

const texte = localFont({
  src: [
    { path: './fonts/jost-latin-wght-normal.woff2', style: 'normal' },
    { path: './fonts/jost-latin-wght-italic.woff2', style: 'italic' },
  ],
  variable: '--font-jost',
  weight: '100 900',
  display: 'swap',
});

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  // Onglet : « Galine Art » sur l'accueil, « Contact · Galine Art » ailleurs.
  // Icônes : app/icon1.png, icon2.png, apple-icon.png (npm run icones).
  title: { default: site.nomCourt, template: `%s · ${site.nomCourt}` },
  applicationName: site.nomCourt,
  description: site.description,
  authors: [{ name: `${site.artiste} (${site.signatureArtiste})` }],
  formatDetection: { telephone: false },
  openGraph: { type: 'website', locale: 'fr_FR', siteName: site.nomCourt },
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
