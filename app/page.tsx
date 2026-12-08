import { Ouverture } from '@/components/accueil/Ouverture';
import { Galerie } from '@/components/galerie/Galerie';
import { oeuvreParSlug } from '@/content/oeuvres';

/** Œuvre de l'ouverture : seule au centre du mur, dans le faisceau. */
const OUVERTURE = 'l-origine-du-cercle';

export default function Accueil() {
  return (
    <>
      <Ouverture oeuvre={oeuvreParSlug(OUVERTURE)!} />
      <Galerie />
    </>
  );
}
