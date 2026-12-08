'use client';

import { useEffect } from 'react';
import type { Oeuvre } from '@/content/oeuvres';
import { photo, url } from '@/lib/photos';

/**
 * Préchargement de l'œuvre suivante : une fois la page au repos, la
 * photographie de l'œuvre suivante est demandée en tâche de fond
 * (rel="prefetch", priorité la plus basse). Quand le visiteur avance, elle
 * est déjà en cache. Les pages elles-mêmes sont préchargées par les liens de
 * Next.js.
 *
 * Variante 960 px en AVIF : celle que choisit la page d'une œuvre sur la
 * plupart des écrans.
 */
export function PrechargerSuivante({ oeuvre }: { oeuvre: Oeuvre }) {
  useEffect(() => {
    const p = photo(oeuvre);
    const largeur = p.largeurs.find((l) => l >= 960) ?? p.largeur;
    const lien = document.createElement('link');
    lien.rel = 'prefetch';
    lien.as = 'image';
    lien.href = url(oeuvre.slug, largeur, 'avif');
    const attendre = window.requestIdleCallback ?? ((f: () => void) => window.setTimeout(f, 1200));
    const id = attendre(() => document.head.append(lien));
    return () => {
      (window.cancelIdleCallback ?? window.clearTimeout)(id);
      lien.remove();
    };
  }, [oeuvre]);
  return null;
}
