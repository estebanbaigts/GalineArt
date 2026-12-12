import type { Oeuvre } from '@/content/oeuvres';
import { photo, srcSet, url } from '@/lib/photos';

type Props = {
  oeuvre: Oeuvre;
  /** Attribut sizes, pour que le navigateur choisisse la bonne variante. */
  sizes: string;
  className?: string;
  imgClassName?: string;
  style?: React.CSSProperties;
  /** Image visible au premier affichage : chargement immédiat et prioritaire. */
  priorite?: boolean;
  /** Texte alternatif vide quand le titre et la description sont juste à côté. */
  decorative?: boolean;
  /** Image secondaire (vignette, gros plan pas encore visible) : ne doit pas retarder l’image principale. */
  secondaire?: boolean;
};

/**
 * Photographie d'une œuvre, en AVIF ou WebP selon le navigateur.
 * Largeur et hauteur réelles : le navigateur réserve la place exacte,
 * aux proportions de la photographie, sans jamais l'étirer.
 */
export function Photo({ oeuvre, sizes, className, imgClassName, style, priorite, decorative, secondaire }: Props) {
  const p = photo(oeuvre);
  return (
    <picture className={className}>
      <source type="image/avif" srcSet={srcSet(oeuvre.slug, p, 'avif')} sizes={sizes} />
      <source type="image/webp" srcSet={srcSet(oeuvre.slug, p, 'webp')} sizes={sizes} />
      <img
        src={url(oeuvre.slug, p.largeurs[p.largeurs.length - 1]!, 'webp')}
        alt={decorative ? '' : oeuvre.alt}
        width={p.largeur}
        height={p.hauteur}
        loading={priorite ? 'eager' : 'lazy'}
        fetchPriority={priorite ? 'high' : secondaire ? 'low' : undefined}
        decoding="async"
        draggable={false}
        className={imgClassName}
        style={style}
      />
    </picture>
  );
}
