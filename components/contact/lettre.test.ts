import { describe, expect, it } from 'vitest';
import { VIDE } from './envoi';
import { centimetres, CENTRE, composerDimensions, composerMur, PORTE, texteLettre } from './lettre';

describe('dimensions souhaitées', () => {
  it('ne garde que des centimètres entiers et plausibles', () => {
    expect(centimetres('120')).toBe(120);
    expect(centimetres(' 1 20 cm')).toBe(120);
    expect(centimetres('')).toBeNull();
    expect(centimetres('0')).toBeNull();
    expect(centimetres('5000')).toBeNull();
  });

  it('écrit la demande sans ambiguïté', () => {
    expect(composerDimensions('120', '80')).toBe('120 × 80 cm (hauteur × largeur)');
    expect(composerDimensions('120', '')).toBe('120 cm de haut');
    expect(composerDimensions('', '80')).toBe('80 cm de large');
    expect(composerDimensions('', '')).toBe('');
  });
});

describe('texte de la lettre', () => {
  it('reprend l’objet, l’œuvre, les dimensions, le message et la signature', () => {
    const texte = texteLettre(
      { ...VIDE, objet: 'sur-mesure', dimensions: '120 × 80 cm (hauteur × largeur)', message: 'Bonjour.', nom: 'Anne', email: 'a@b.fr' },
      'Nuit sombre',
    );
    expect(texte).toBe(
      [
        'Bonjour Galine,',
        'Je vous écris pour une création sur mesure, au sujet de « Nuit sombre ».\nDimensions souhaitées : 120 × 80 cm (hauteur × largeur).',
        'Bonjour.',
        'Anne\na@b.fr',
      ].join('\n\n'),
    );
  });

  it('se passe des parties vides', () => {
    expect(texteLettre({ ...VIDE, message: 'Une question.' })).toBe('Bonjour Galine,\n\nUne question.');
    expect(texteLettre({ ...VIDE, message: 'Une question.' }, 'Éclat')).toBe(
      'Bonjour Galine,\n\nJe vous écris au sujet de « Éclat ».\n\nUne question.',
    );
  });
});

describe('le mur', () => {
  const dedans = (mur: ReturnType<typeof composerMur>) =>
    [mur.porte, mur.oeuvre, mur.toile].filter(Boolean).every((p) => p!.x >= 0 && p!.y >= 0 && p!.x + p!.largeur <= mur.largeur && p!.y + p!.hauteur <= mur.hauteur);

  it('pose la porte au sol, seule quand rien n’est choisi', () => {
    const mur = composerMur({});
    expect(mur.porte).toMatchObject({ y: 0, ...PORTE });
    expect(mur.oeuvre).toBeUndefined();
    expect(dedans(mur)).toBe(true);
  });

  it('accroche l’œuvre et la toile centre à 1,50 m, côte à côte, sans chevauchement', () => {
    const mur = composerMur({ oeuvre: { largeur: 100, hauteur: 150 }, toile: { largeur: 80, hauteur: 120 } });
    expect(mur.oeuvre!.y + mur.oeuvre!.hauteur / 2).toBe(CENTRE);
    expect(mur.toile!.y + mur.toile!.hauteur / 2).toBe(CENTRE);
    expect(mur.oeuvre!.x).toBeGreaterThan(mur.porte.x + mur.porte.largeur);
    expect(mur.toile!.x).toBeGreaterThan(mur.oeuvre!.x + mur.oeuvre!.largeur);
    expect(dedans(mur)).toBe(true);
  });

  it('remonte une très grande toile au-dessus du sol et agrandit le mur', () => {
    const mur = composerMur({ toile: { largeur: 600, hauteur: 400 } });
    expect(mur.toile!.y).toBeGreaterThan(0);
    expect(dedans(mur)).toBe(true);
  });
});
