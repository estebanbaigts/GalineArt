import { Galerie } from '@/components/galerie/Galerie';
import { Salle } from '@/components/galerie/salle/Salle';
import { Entree } from '@/components/scenes/entree/Entree';

/**
 * L'accueil : le nom seul dans la lumière, la matière, puis la galerie, une
 * salle d'exposition en 3D. Sans WebGL ni JavaScript, la galerie en salles
 * successives prend sa place.
 */
export default function Accueil() {
  return (
    <>
      <Entree />
      <Salle repli={<Galerie />} />
    </>
  );
}
