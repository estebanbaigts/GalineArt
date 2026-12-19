import { describe, expect, it } from 'vitest';
import { oeuvres } from '@/content/oeuvres';
import { largeurCm, photo } from '@/lib/photos';
import { accrocherSalle, CENTRE_OEUVRES, EPAISSEUR, HAUTEUR, LARGEUR, MURS, ordreSalle, PORTE, PROFONDEUR } from './plan';

const tailles = oeuvres.map((o) => {
  const p = photo(o);
  const l = largeurCm(o, p);
  return { slug: o.slug, l, h: (l * p.hauteur) / p.largeur, rond: o.format.type === 'tondo' };
});
const places = accrocherSalle(tailles);

/** Position le long du mur (cm depuis son origine) du centre d'une place. */
const le_long = (slug: string) => {
  const p = places.find((x) => x.slug === slug)!;
  const mur = MURS.find((m) => m.nom === p.mur)!;
  return (p.centre[0] - mur.origine[0]) * mur.droite[0] + (p.centre[2] - mur.origine[2]) * mur.droite[2];
};

describe('salle d’exposition', () => {
  it('accroche chaque œuvre publiée, une fois', () => {
    expect([...ordreSalle()].sort()).toEqual(oeuvres.map((o) => o.slug).sort());
  });

  it('garde la taille réelle et la proportion des photographies', () => {
    for (const p of places) {
      const o = oeuvres.find((x) => x.slug === p.slug)!;
      const ph = photo(o);
      expect(p.l).toBeCloseTo(largeurCm(o, ph), 5);
      expect(p.l / p.h).toBeCloseTo(ph.largeur / ph.hauteur, 5);
    }
  });

  it('accroche à hauteur de regard, contre le mur, sous le plafond', () => {
    for (const p of places) {
      expect(p.centre[1]).toBe(CENTRE_OEUVRES);
      expect(p.centre[1] + p.h / 2).toBeLessThan(HAUTEUR - 100);
      expect(p.centre[1] - p.h / 2).toBeGreaterThan(40);
      const mur = MURS.find((m) => m.nom === p.mur)!;
      const profondeur = (p.centre[0] - mur.origine[0]) * mur.normale[0] + (p.centre[2] - mur.origine[2]) * mur.normale[2];
      expect(profondeur).toBeCloseTo(EPAISSEUR, 5);
    }
  });

  it('laisse de l’air entre les œuvres, aux angles et autour de la porte', () => {
    for (const mur of MURS) {
      const longueur = mur.nom === 'gauche' || mur.nom === 'droite' ? PROFONDEUR : LARGEUR;
      const surLeMur = places
        .filter((p) => p.mur === mur.nom)
        .map((p) => ({ debut: le_long(p.slug) - p.l / 2, fin: le_long(p.slug) + p.l / 2 }))
        .sort((a, b) => a.debut - b.debut);
      expect(surLeMur[0]!.debut).toBeGreaterThan(60);
      expect(surLeMur.at(-1)!.fin).toBeLessThan(longueur - 60);
      for (let i = 1; i < surLeMur.length; i++) expect(surLeMur[i]!.debut - surLeMur[i - 1]!.fin).toBeGreaterThan(60);
      if (mur.nom === 'devant') {
        const porte = [LARGEUR / 2 - PORTE.largeur / 2, LARGEUR / 2 + PORTE.largeur / 2];
        for (const s of surLeMur) expect(s.fin < porte[0]! - 30 || s.debut > porte[1]! + 30).toBe(true);
      }
    }
  });
});
