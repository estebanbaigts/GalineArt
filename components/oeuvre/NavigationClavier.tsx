'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

/**
 * Clé de session : sens du dernier passage d'une œuvre à sa voisine, avec
 * son heure (« suivante:1765550000000 »), lu par Apparition. Une valeur de
 * plus de quelques secondes est ignorée : un clic ouvert dans un nouvel
 * onglet ne doit pas orienter la prochaine œuvre affichée ici.
 */
export const CLE_SENS = 'galine-sens';

export type Sens = 'suivante' | 'precedente';

function noterSens(sens: Sens) {
  try {
    sessionStorage.setItem(CLE_SENS, `${sens}:${Date.now()}`);
  } catch {
    // Stockage indisponible (navigation privée stricte) : l'œuvre apparaît sans direction.
  }
}

/**
 * Flèches gauche et droite : œuvre précédente ou suivante.
 * Ignorées pendant une saisie, avec une touche de modification, ou quand une
 * fenêtre (la visionneuse) est ouverte : elle utilise les flèches pour se
 * déplacer dans l'image.
 *
 * Note aussi le sens du passage (flèches, liens rel="next" / rel="prev"),
 * pour que la lumière entre du côté où l'on avance.
 */
export function NavigationClavier({ precedente, suivante }: { precedente: string; suivante: string }) {
  const router = useRouter();

  useEffect(() => {
    const touche = (e: KeyboardEvent) => {
      if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
      const cible = e.target as HTMLElement | null;
      if (cible?.closest('input, textarea, select, [contenteditable="true"], dialog[open]')) return;
      if (document.querySelector('dialog[open]')) return;
      if (e.key === 'ArrowLeft') {
        noterSens('precedente');
        router.push(precedente);
      } else if (e.key === 'ArrowRight') {
        noterSens('suivante');
        router.push(suivante);
      }
    };
    const clic = (e: MouseEvent) => {
      const lien = (e.target as HTMLElement | null)?.closest('a[rel="next"], a[rel="prev"]');
      if (lien) noterSens(lien.getAttribute('rel') === 'next' ? 'suivante' : 'precedente');
    };
    window.addEventListener('keydown', touche);
    document.addEventListener('click', clic);
    return () => {
      window.removeEventListener('keydown', touche);
      document.removeEventListener('click', clic);
    };
  }, [router, precedente, suivante]);

  return null;
}
