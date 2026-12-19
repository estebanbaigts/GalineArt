'use client';

import Link from 'next/link';
import { useEffect, useRef, useState, type CSSProperties, type FormEvent } from 'react';
import { arrivee, photoDe, photoPrete, rendre } from '@/components/oeuvre/lumiere';
import { Photo } from '@/components/oeuvre/Photo';
import { murClair } from '@/content/murs';
import { dimensions, oeuvreParSlug, oeuvres, type Oeuvre } from '@/content/oeuvres';
import { site } from '@/content/site';
import {
  contactSchema,
  DELAI_MIN_MS,
  erreursParChamp,
  objets,
  objetsAvecDimensions,
  type ContactSaisie,
  type Objet,
} from '@/lib/contact-schema';
import { largeurCm, photo } from '@/lib/photos';
import { envoyerAuWorker, ERREURS, lireAdresse, mailto, VIDE, type Valeurs } from './envoi';
import { centimetres, composerDimensions, composerMur, POUR, texteLettre, type Place, type Taille } from './lettre';

type Champ = keyof ContactSaisie;
type Etat =
  | { type: 'repos' }
  | { type: 'envoi' }
  | { type: 'envoye'; email: string }
  | { type: 'erreur'; code: string }
  | { type: 'copiee' }
  | { type: 'copie-impossible'; texte: string };

const ENDPOINT = site.contactEndpoint;
const EMAIL = site.contactEmail;
/** envoi : le Worker transmet ; messagerie : e-mail préparé ; ferme : ni l'un ni l'autre n'est encore configuré. */
const MODE = ENDPOINT ? 'envoi' : EMAIL ? 'messagerie' : 'ferme';
/** Ordre de la lettre, pour donner le focus au premier champ à revoir. */
const ORDRE: Champ[] = ['objet', 'oeuvre', 'dimensions', 'message', 'email', 'nom'];
/** Fermé : seule la lettre est copiée, elle doit au moins avoir un message. */
const SCHEMA = MODE === 'ferme' ? contactSchema.pick({ message: true }) : contactSchema;
/** Frise des œuvres : pixels par centimètre (une toile de 1,50 m fait 93 px). */
const FRISE = 0.62;

/** Taille de l'œuvre en centimètres, aux proportions exactes de sa photographie. */
function taille(o: Oeuvre): Taille {
  const p = photo(o);
  const largeur = largeurCm(o, p);
  return { largeur, hauteur: (largeur * p.hauteur) / p.largeur };
}

/**
 * « Écrire à Galine » : la page Contact, comme une lettre (maquette du
 * 19 décembre 2026, devenue la page Contact le même jour).
 *
 * Une feuille claire, « Bonjour Galine, » ; l'objet se choisit en mots, dans
 * la phrase ; l'œuvre, par son image, dans une frise à l'échelle. À côté, un
 * mur : l'œuvre choisie y arrive comme ailleurs sur le site (éteinte, puis
 * traversée par la lumière), près d'une porte de 2,04 m, et, pour une
 * création sur mesure, la toile demandée s'y dessine à la même échelle. La
 * ligne où l'on écrit est un peu plus éclairée que le reste de la feuille.
 *
 * Aucun faux envoi : tant que ni le Worker ni l'adresse de l'artiste ne sont
 * configurés (MODE « ferme »), la lettre se copie, pour l'envoyer sur
 * Instagram, et le téléphone est donné. La lettre ne « part » que si le
 * Worker confirme l'envoi.
 */
export function Lettre() {
  const [valeurs, setValeurs] = useState<Valeurs>(VIDE);
  const [haut, setHaut] = useState('');
  const [large, setLarge] = useState('');
  const [piege, setPiege] = useState('');
  const [erreurs, setErreurs] = useState<Partial<Record<Champ, string>>>({});
  const [essaye, setEssaye] = useState(false);
  const [etat, setEtat] = useState<Etat>({ type: 'repos' });
  const affichage = useRef(0);
  const form = useRef<HTMLFormElement>(null);
  const frise = useRef<HTMLDivElement>(null);
  const partie = useRef<HTMLHeadingElement>(null);

  // Le site anime lui-même ses œuvres (sinon .intro-off lève leurs états de
  // départ au bout de 4 s) ; horodatage d'affichage ; pré-remplissage.
  useEffect(() => {
    (window as unknown as { __galine?: boolean }).__galine = true;
    affichage.current = Date.now();
    const prerempli = lireAdresse(window.location.search);
    // eslint-disable-next-line react-hooks/set-state-in-effect -- lecture unique de l'adresse au montage
    if (Object.keys(prerempli).length) setValeurs((v) => ({ ...v, ...prerempli }));
  }, []);

  // L'œuvre choisie vient au milieu de la frise (sans faire défiler la page).
  useEffect(() => {
    const boite = frise.current;
    const choix = boite?.querySelector<HTMLElement>('input:checked')?.parentElement;
    if (!boite || !choix) return;
    const cible = choix.offsetLeft - (boite.clientWidth - choix.offsetWidth) / 2;
    const doux = matchMedia('(prefers-reduced-motion: no-preference)').matches;
    boite.scrollTo({ left: cible, behavior: doux ? 'smooth' : 'auto' });
  }, [valeurs.oeuvre]);

  // Lettre partie : la feuille revient sous la navigation, le focus sur l'annonce.
  useEffect(() => {
    const titre = partie.current;
    if (etat.type !== 'envoye' || !titre) return;
    titre.focus({ preventScroll: true });
    const doux = matchMedia('(prefers-reduced-motion: no-preference)').matches;
    titre.closest('.lettre-partie')?.scrollIntoView({ block: 'start', behavior: doux ? 'smooth' : 'auto' });
  }, [etat.type]);

  const avecDimensions = valeurs.objet !== '' && objetsAvecDimensions.includes(valeurs.objet);
  const complet: Valeurs = { ...valeurs, dimensions: avecDimensions ? composerDimensions(haut, large) : '' };
  const choisie = valeurs.oeuvre ? oeuvreParSlug(valeurs.oeuvre) : undefined;
  const h = avecDimensions ? centimetres(haut) : null;
  const l = avecDimensions ? centimetres(large) : null;

  const valider = (v: Valeurs) => {
    const r = SCHEMA.safeParse(v);
    return r.success ? {} : erreursParChamp(r.error);
  };

  const changer = (champ: Champ, valeur: string) => {
    const suivant = { ...valeurs, [champ]: valeur } as Valeurs;
    setValeurs(suivant);
    if (etat.type === 'copiee' || etat.type === 'copie-impossible') setEtat({ type: 'repos' });
    if (essaye || erreurs[champ]) setErreurs((e) => ({ ...e, [champ]: valider(suivant)[champ] }));
  };

  const verifier = (champ: Champ) => {
    if (valeurs[champ]) setErreurs((e) => ({ ...e, [champ]: valider(valeurs)[champ] }));
  };

  async function soumettre(event: FormEvent) {
    event.preventDefault();
    if (etat.type === 'envoi') return;
    setEssaye(true);
    const trouvees = valider(complet);
    setErreurs(trouvees);
    const premiere = ORDRE.find((c) => trouvees[c]);
    if (premiere) {
      form.current?.querySelector<HTMLElement>(`[name="${premiere}"]`)?.focus();
      return;
    }

    if (MODE === 'ferme') {
      const texte = texteLettre(complet, choisie?.titre);
      try {
        await navigator.clipboard.writeText(texte);
        setEtat({ type: 'copiee' });
      } catch {
        setEtat({ type: 'copie-impossible', texte });
      }
      return;
    }

    if (MODE === 'messagerie') {
      window.location.href = mailto(EMAIL, complet);
      return;
    }

    setEtat({ type: 'envoi' });
    if (Date.now() - affichage.current > 23 * 3600_000) affichage.current = Date.now() - DELAI_MIN_MS;
    const code = await envoyerAuWorker(ENDPOINT, complet, { piege, affichage: affichage.current, delaiMin: DELAI_MIN_MS });
    setEtat(code === null ? { type: 'envoye', email: complet.email.trim() } : { type: 'erreur', code });
  }

  const decrire = (champ: Champ, aide?: string) =>
    [aide, erreurs[champ] ? `lettre-${champ}-erreur` : null].filter(Boolean).join(' ') || undefined;
  const envoi = etat.type === 'envoi';
  const toile = h && l ? { hauteur: h, largeur: l } : undefined;

  const mur = <Mur oeuvre={choisie} toile={toile} />;

  // Même élément racine (le formulaire) et le mur au même rang : il n'est pas
  // remonté, l'œuvre ne s'éteint pas une seconde fois.
  if (etat.type === 'envoye') {
    return (
      <form ref={form} noValidate onSubmit={(e) => e.preventDefault()} className="lettre">
        <div role="status" className="lettre-feuille lettre-feuille--haut lettre-partie">
          <p className="lettre-salut">Bonjour Galine,</p>
          <h2 ref={partie} tabIndex={-1} className="mt-10 font-serif text-[clamp(1.6rem,2.2vw,2rem)] leading-tight outline-none">
            Votre lettre est partie.
          </h2>
          <p className="mt-5 max-w-[48ch] text-schiste">
            La réponse vous parviendra à l’adresse <b className="font-medium text-encre">{etat.email}</b>. Pensez à
            vérifier vos courriers indésirables.
          </p>
        </div>
        {mur}
      </form>
    );
  }

  return (
    <form ref={form} noValidate onSubmit={soumettre} aria-busy={envoi} className="lettre">
      <div className="lettre-feuille lettre-feuille--haut">
        <p className="lettre-salut">Bonjour Galine,</p>

        <div className="lettre-ligne mt-8">
          <fieldset>
            <legend className="lettre-amorce">
              Je vous écris pour
            </legend>
            <div className="lettre-mots" data-invalide={erreurs.objet ? '' : undefined}>
              {(Object.keys(objets) as Objet[]).map((valeur) => (
                <label key={valeur} className="lettre-mot">
                  <input
                    type="radio"
                    name="objet"
                    value={valeur}
                    className="lettre-radio"
                    checked={valeurs.objet === valeur}
                    onChange={() => changer('objet', valeur)}
                    aria-describedby={decrire('objet')}
                  />
                  <span>{POUR[valeur]}</span>
                </label>
              ))}
            </div>
            <Erreur champ="objet" erreurs={erreurs} />
          </fieldset>
        </div>

        <div className="lettre-ligne">
          <fieldset>
            <legend className="lettre-amorce">
              au sujet de <span className="lettre-facultatif">(facultatif)</span>
            </legend>
            <div ref={frise} className="lettre-frise">
              <label className="lettre-mot lettre-aucune">
                <input
                  type="radio"
                  name="oeuvre"
                  value=""
                  className="lettre-radio"
                  checked={valeurs.oeuvre === ''}
                  onChange={() => changer('oeuvre', '')}
                />
                <span>aucune œuvre en particulier</span>
              </label>
              {oeuvres.map((o) => (
                <label key={o.slug} className="lettre-vignette" style={{ '--h': taille(o).hauteur * FRISE } as CSSProperties}>
                  <input
                    type="radio"
                    name="oeuvre"
                    value={o.slug}
                    className="lettre-radio"
                    checked={valeurs.oeuvre === o.slug}
                    onChange={() => changer('oeuvre', o.slug)}
                  />
                  <Photo oeuvre={o} sizes="120px" decorative secondaire />
                  <span className="sr-only">
                    {o.titre}, {dimensions(o.format)}
                  </span>
                </label>
              ))}
            </div>
            <p className="lettre-choisie" aria-hidden="true">
              {choisie ? (
                <>
                  <span className="titre-oeuvre text-encre">{choisie.titre}</span> · {dimensions(choisie.format)}
                </>
              ) : (
                'Choisissez une œuvre par son image, ou aucune.'
              )}
            </p>
          </fieldset>
        </div>

        {avecDimensions && (
          <div className="lettre-ligne">
            <fieldset>
              <legend className="lettre-amorce">
                Dimensions souhaitées <span className="lettre-facultatif">(facultatif)</span>
              </legend>
              <p className="lettre-dimensions">
                <input
                  id="lettre-hauteur"
                  name="dimensions"
                  type="text"
                  inputMode="numeric"
                  autoComplete="off"
                  maxLength={4}
                  className="lettre-champ lettre-nombre"
                  value={haut}
                  onChange={(e) => setHaut(e.target.value.replace(/\D/g, ''))}
                  aria-label="Hauteur, en centimètres"
                />
                <span aria-hidden="true">cm de haut sur</span>
                <input
                  id="lettre-largeur"
                  type="text"
                  inputMode="numeric"
                  autoComplete="off"
                  maxLength={4}
                  className="lettre-champ lettre-nombre"
                  value={large}
                  onChange={(e) => setLarge(e.target.value.replace(/\D/g, ''))}
                  aria-label="Largeur, en centimètres"
                />
                <span aria-hidden="true">cm de large</span>
              </p>
            </fieldset>
          </div>
        )}
      </div>

      {mur}

      <div className="lettre-feuille lettre-feuille--bas">
        <div className="lettre-ligne">
          <label htmlFor="lettre-message" className="lettre-amorce">
            Votre message
          </label>
          <textarea
            id="lettre-message"
            name="message"
            rows={7}
            required
            maxLength={5000}
            className="lettre-champ lettre-message"
            value={valeurs.message}
            onChange={(e) => changer('message', e.target.value)}
            onBlur={() => verifier('message')}
            aria-invalid={erreurs.message ? true : undefined}
            aria-describedby={decrire('message')}
          />
          <Erreur champ="message" erreurs={erreurs} />
        </div>

        <div className="lettre-ligne">
          <p className="lettre-reponse">
            <label htmlFor="lettre-email" className="lettre-amorce">
              Vous pouvez me répondre à<span className="sr-only"> (votre adresse e-mail)</span>
              {MODE === 'ferme' && <span className="lettre-facultatif"> (facultatif)</span>}
            </label>
            <input
              id="lettre-email"
              name="email"
              type="email"
              autoComplete="email"
              inputMode="email"
              spellCheck={false}
              maxLength={200}
              placeholder="adresse e-mail"
              className="lettre-champ"
              value={valeurs.email}
              onChange={(e) => changer('email', e.target.value)}
              onBlur={() => verifier('email')}
              aria-invalid={erreurs.email ? true : undefined}
              aria-describedby={decrire('email')}
            />
          </p>
          <Erreur champ="email" erreurs={erreurs} />
        </div>

        <div className="lettre-ligne">
          <p className="lettre-amorce" aria-hidden="true">
            Bien à vous,
          </p>
          <label htmlFor="lettre-nom" className="sr-only">
            Votre nom
          </label>
          <input
            id="lettre-nom"
            name="nom"
            type="text"
            autoComplete="name"
            maxLength={120}
            placeholder="votre nom"
            className="lettre-champ lettre-signature"
            value={valeurs.nom}
            onChange={(e) => changer('nom', e.target.value)}
            onBlur={() => verifier('nom')}
            aria-invalid={erreurs.nom ? true : undefined}
            aria-describedby={decrire('nom')}
          />
          <Erreur champ="nom" erreurs={erreurs} />
        </div>

        {/* Piège à robots : invisible et ignoré par les personnes. */}
        <div className="lettre-piege" aria-hidden="true">
          <label htmlFor="lettre-site-web">Laissez ce champ vide</label>
          <input id="lettre-site-web" name="site_web" tabIndex={-1} autoComplete="off" value={piege} onChange={(e) => setPiege(e.target.value)} />
        </div>

        <Envoi etat={etat} envoi={envoi} valeurs={complet} />
      </div>
    </form>
  );
}

/** Le bas de la lettre : envoyer, préparer l'e-mail, ou (fermé) copier la lettre pour l'envoyer ailleurs. */
function Envoi({ etat, envoi, valeurs }: { etat: Etat; envoi: boolean; valeurs: Valeurs }) {
  return (
    <div className="lettre-envoi">
      {MODE === 'ferme' && (
        <p id="lettre-ferme" className="lettre-avis">
          L’envoi en ligne n’est pas encore ouvert. Copiez votre lettre et envoyez-la sur Instagram, ou appelez
          Galine.
        </p>
      )}

      {etat.type === 'erreur' && (
        <div role="alert" className="lettre-alerte">
          <p className="text-encre">{ERREURS[etat.code] ?? 'Votre lettre n’a pas pu partir.'}</p>
          <p className="mt-1">
            Elle est conservée ci-dessus : vous pouvez réessayer
            {EMAIL ? (
              <>
                {' '}
                ou écrire directement à{' '}
                <a href={mailto(EMAIL, valeurs)} className="underline underline-offset-4">
                  {EMAIL}
                </a>
              </>
            ) : null}
            .
          </p>
        </div>
      )}

      <div className="flex flex-wrap items-center gap-x-8 gap-y-4">
        {/* aria-disabled plutôt que disabled : le bouton reste atteignable. */}
        <button type="submit" className="bouton lettre-bouton" aria-disabled={envoi || undefined}>
          {MODE === 'ferme' ? 'Copier la lettre' : MODE === 'messagerie' ? 'Préparer l’e-mail' : envoi ? 'Envoi en cours…' : 'Envoyer la lettre'}
        </button>
        {MODE === 'ferme' && (
          <p className="flex flex-wrap gap-x-6 gap-y-2">
            <a href={site.instagram.lien} className="lien" rel="noopener" target="_blank">
              Instagram {site.instagram.compte}
              <span className="sr-only"> (nouvel onglet)</span>
            </a>
            <a href={site.telephone.lien} className="lien">
              <span className="sr-only">Téléphone : </span>
              {site.telephone.affiche}
            </a>
          </p>
        )}
      </div>

      <div role="status" className="lettre-statut">
        {etat.type === 'copiee' && <p>Votre lettre est copiée. Collez-la dans un message à {site.instagram.compte}.</p>}
      </div>
      {etat.type === 'copie-impossible' && (
        <div className="lettre-alerte" role="alert">
          <p className="text-encre">La copie n’a pas abouti. Sélectionnez la lettre ci-dessous pour la copier.</p>
          <label htmlFor="lettre-texte" className="sr-only">
            Votre lettre
          </label>
          <textarea id="lettre-texte" readOnly rows={8} value={etat.texte} className="lettre-champ lettre-message mt-4" onFocus={(e) => e.target.select()} />
        </div>
      )}

      {MODE !== 'ferme' && (
        <p className="text-sm text-schiste">
          {MODE === 'envoi'
            ? 'Vos réponses servent uniquement à vous répondre : elles sont transmises par e-mail, sans être conservées sur le site.'
            : `La lettre s’ouvrira dans votre messagerie, adressée à ${EMAIL}.`}
        </p>
      )}
    </div>
  );
}

/** Rectangle du mur, en pourcentages de sa largeur et de sa hauteur. */
function placer(p: Place, mur: Taille): CSSProperties {
  return {
    left: `${(p.x / mur.largeur) * 100}%`,
    bottom: `${(p.y / mur.hauteur) * 100}%`,
    width: `${(p.largeur / mur.largeur) * 100}%`,
    height: `${(p.hauteur / mur.hauteur) * 100}%`,
  };
}

/**
 * Le mur, à côté de la lettre : la porte de 2,04 m pour l'échelle, l'œuvre
 * choisie (sa photographie, aux proportions exactes) et la toile demandée
 * (un tracé). Mur clair pour les toiles sombres, comme dans la galerie.
 * L'œuvre y arrive à chaque choix : éteinte, son ombre se forme, puis la
 * lumière la traverse (components/oeuvre/lumiere.ts).
 */
function Mur({ oeuvre, toile }: { oeuvre?: Oeuvre; toile?: Taille }) {
  const cadre = useRef<HTMLDivElement>(null);
  const plan = composerMur({ oeuvre: oeuvre && taille(oeuvre), toile });
  const clair = !oeuvre || murClair(oeuvre.slug);
  const slug = oeuvre?.slug;

  useEffect(() => {
    const porteur = cadre.current?.querySelector<HTMLElement>('[data-porteur]');
    if (!porteur) return;
    if (!matchMedia('(prefers-reduced-motion: no-preference)').matches) {
      rendre(porteur);
      return;
    }
    let vivant = true;
    const tl = arrivee(porteur);
    void photoPrete(photoDe(porteur)).then(() => {
      if (vivant) tl.play();
    });
    return () => {
      vivant = false;
      tl.kill();
    };
  }, [slug]);

  const decrit = [
    'À l’échelle, sur un mur : une porte de 2,04 m',
    oeuvre && `${oeuvre.titre} (${dimensions(oeuvre.format)})`,
    toile && `la toile souhaitée (${toile.hauteur} × ${toile.largeur} cm)`,
  ]
    .filter(Boolean)
    .join(', ');

  return (
    <figure className="lettre-mur" data-clair={clair ? '' : undefined} data-vide={!oeuvre && !toile ? '' : undefined}>
      <div
        ref={cadre}
        role="img"
        aria-label={`${decrit}.`}
        className="lettre-mur-cadre"
        style={{ '--ratio': plan.largeur / plan.hauteur, '--total-cm': plan.largeur } as CSSProperties}
      >
        <span className="lettre-porte" style={placer(plan.porte, plan)} />
        {oeuvre && plan.oeuvre && (
          <div key={oeuvre.slug} data-porteur className="lettre-mur-oeuvre" style={placer(plan.oeuvre, plan)}>
            <Photo oeuvre={oeuvre} sizes="(min-width: 1024px) 30vw, 60vw" decorative />
          </div>
        )}
        {toile && plan.toile && (
          <span className="lettre-toile" style={placer(plan.toile, plan)}>
            <span>
              {toile.hauteur} × {toile.largeur}
            </span>
          </span>
        )}
      </div>
      <figcaption className="lettre-legende">
        {oeuvre ? (
          <p>
            <span className="titre-oeuvre lettre-legende-titre">{oeuvre.titre}</span>
            <span className="block">{dimensions(oeuvre.format)}</span>
            <Link href={`/oeuvres/${oeuvre.slug}/`} className="lien mt-2">
              Voir l’œuvre
            </Link>
          </p>
        ) : null}
        {toile ? <p>Votre toile : {toile.hauteur} × {toile.largeur} cm (hauteur × largeur).</p> : null}
        <p>
          {oeuvre || toile
            ? 'À gauche, une porte de 2,04 m, pour l’échelle.'
            : 'L’œuvre choisie viendra ici, à l’échelle d’une porte.'}
        </p>
      </figcaption>
    </figure>
  );
}

function Erreur({ champ, erreurs }: { champ: Champ; erreurs: Partial<Record<Champ, string>> }) {
  if (!erreurs[champ]) return null;
  return (
    <p id={`lettre-${champ}-erreur`} className="lettre-erreur">
      {erreurs[champ]}
    </p>
  );
}
