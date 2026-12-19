import type { Metadata } from 'next';
import { Salle } from '@/components/galerie/salle/Salle';

export const metadata: Metadata = {
  title: 'Maquette : la salle',
  robots: { index: false, follow: false },
};

/**
 * MAQUETTE, à montrer avant de construire (19 décembre 2026) : la galerie
 * comme une vraie salle d'exposition, à la demande de l'utilisateur
 * (« fais vraiment une pièce comme dans une galerie d'art ; quand on
 * touche une toile, on se rapproche, il y a les infos et on peut zoomer »).
 * Hors navigation, non indexée.
 */
export default function MaquetteGalerie() {
  return <Salle />;
}
