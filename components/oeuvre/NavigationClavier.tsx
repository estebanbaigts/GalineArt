'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

/**
 * Flèches gauche et droite : œuvre précédente ou suivante.
 * Ignorées pendant une saisie, avec une touche de modification, ou quand une
 * fenêtre (la visionneuse) est ouverte : elle utilise les flèches pour se
 * déplacer dans l'image.
 */
export function NavigationClavier({ precedente, suivante }: { precedente: string; suivante: string }) {
  const router = useRouter();

  useEffect(() => {
    const touche = (e: KeyboardEvent) => {
      if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
      const cible = e.target as HTMLElement | null;
      if (cible?.closest('input, textarea, select, [contenteditable="true"], dialog[open]')) return;
      if (document.querySelector('dialog[open]')) return;
      if (e.key === 'ArrowLeft') router.push(precedente);
      else if (e.key === 'ArrowRight') router.push(suivante);
    };
    window.addEventListener('keydown', touche);
    return () => window.removeEventListener('keydown', touche);
  }, [router, precedente, suivante]);

  return null;
}
