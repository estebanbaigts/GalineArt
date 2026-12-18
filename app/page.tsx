import { Galerie } from '@/components/galerie/Galerie';
import { Entree } from '@/components/scenes/entree/Entree';

/** L'accueil : le nom seul dans la lumière, la matière, puis la galerie. */
export default function Accueil() {
  return (
    <>
      <Entree />
      <Galerie />
    </>
  );
}
