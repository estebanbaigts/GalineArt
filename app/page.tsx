import { Galerie } from '@/components/galerie/Galerie';
import { Entree } from '@/components/scenes/entree/Entree';
import { oeuvreParSlug } from '@/content/oeuvres';

/** Œuvre de l'ouverture : seule au centre du mur, dans le faisceau. Le premier détail de la matière en vient. */
const OUVERTURE = 'l-origine-du-cercle';

export default function Accueil() {
  return (
    <>
      <Entree oeuvre={oeuvreParSlug(OUVERTURE)!} />
      <Galerie />
    </>
  );
}
