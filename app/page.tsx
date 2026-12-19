import { Galerie } from '@/components/galerie/Galerie';
import { Salle } from '@/components/galerie/salle/Salle';
import { Entree } from '@/components/scenes/entree/Entree';
import { site } from '@/content/site';

// Nom du site pour les moteurs de recherche (Google le lit sur l'accueil) :
// « Galine Art », comme l'onglet. Google n'affiche ce nom que pour un site à
// la racine d'un domaine ou d'un sous-domaine, pas sous /GalineArt.
const nomDuSite = JSON.stringify({
  '@context': 'https://schema.org',
  '@type': 'WebSite',
  name: site.nomCourt,
  alternateName: site.nom,
  url: `${site.url}/`,
});

/**
 * L'accueil : le nom seul dans la lumière, la matière, puis la galerie, une
 * salle d'exposition en 3D. Sans WebGL ni JavaScript, la galerie en salles
 * successives prend sa place.
 */
export default function Accueil() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: nomDuSite }} />
      <Entree />
      <Salle repli={<Galerie />} />
    </>
  );
}
