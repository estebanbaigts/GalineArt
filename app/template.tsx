/**
 * Transition entre les pages : chaque nouvelle page monte du noir (fondu
 * court, 0,7 s), comme une salle dont on allume la lumière. Rien avec
 * « mouvement réduit » (voir .entree dans globals.css).
 */
export default function Template({ children }: { children: React.ReactNode }) {
  return <div className="entree">{children}</div>;
}
