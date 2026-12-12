'use client';

import { useEffect, useRef, useState, type FormEvent } from 'react';
import { oeuvres } from '@/content/oeuvres';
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

type Champ = keyof ContactSaisie;
type Valeurs = { objet: Objet | ''; nom: string; email: string; oeuvre: string; dimensions: string; message: string };
type Etat =
  | { type: 'repos' }
  | { type: 'envoi' }
  | { type: 'envoye'; email: string }
  | { type: 'erreur'; code: string };

const VIDE: Valeurs = { objet: '', nom: '', email: '', oeuvre: '', dimensions: '', message: '' };
const ORDRE: Champ[] = ['objet', 'oeuvre', 'dimensions', 'nom', 'email', 'message'];
const DELAI_MAX_MS = 15_000;

const ENDPOINT = site.contactEndpoint;
const EMAIL = site.contactEmail;

const ERREURS: Record<string, string> = {
  rate: 'Plusieurs messages viennent de partir depuis votre connexion. Patientez une minute avant de réessayer.',
  spam: 'L’envoi a été bloqué par la protection contre les robots.',
  invalid: 'Certains champs n’ont pas été acceptés. Vérifiez-les, puis réessayez.',
  unavailable: 'L’envoi en ligne est momentanément indisponible.',
  network: 'La connexion n’a pas abouti.',
};

/**
 * Formulaire de contact.
 *
 * - Validation au fil de la saisie, avec le même schéma que le Worker.
 * - Objet et œuvre pré-remplis depuis l'adresse (?objet=…&oeuvre=…), par
 *   exemple depuis la page d'une œuvre.
 * - Envoi : au Worker configuré (site.contactEndpoint). Le succès ne
 *   s'affiche que si le Worker confirme l'envoi de l'e-mail.
 * - Sans Worker configuré : avec une adresse confirmée, le message est
 *   préparé dans la messagerie du visiteur ; sans adresse, le formulaire
 *   l'annonce et n'envoie rien.
 */
export function Formulaire() {
  const [valeurs, setValeurs] = useState<Valeurs>(VIDE);
  const [piege, setPiege] = useState('');
  const [erreurs, setErreurs] = useState<Partial<Record<Champ, string>>>({});
  const [essaye, setEssaye] = useState(false);
  const [etat, setEtat] = useState<Etat>({ type: 'repos' });
  const affichage = useRef(0);
  const form = useRef<HTMLFormElement>(null);
  const merci = useRef<HTMLHeadingElement>(null);

  const ouvert = Boolean(ENDPOINT || EMAIL);

  // Horodatage d'affichage et pré-remplissage depuis l'adresse de la page.
  useEffect(() => {
    affichage.current = Date.now();
    const q = new URLSearchParams(window.location.search);
    const objet = q.get('objet');
    const oeuvre = q.get('oeuvre');
    const prerempli: Partial<Valeurs> = {};
    if (objet && objet in objets) prerempli.objet = objet as Objet;
    if (oeuvre && oeuvres.some((o) => o.slug === oeuvre)) prerempli.oeuvre = oeuvre;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- lecture unique de l'adresse au montage
    if (Object.keys(prerempli).length) setValeurs((v) => ({ ...v, ...prerempli }));
  }, []);

  useEffect(() => {
    if (etat.type === 'envoye') merci.current?.focus();
  }, [etat.type]);

  const valider = (v: Valeurs) => {
    const r = contactSchema.safeParse(v);
    return r.success ? {} : erreursParChamp(r.error);
  };

  const changer = (champ: Champ, valeur: string) => {
    const suivant = { ...valeurs, [champ]: valeur } as Valeurs;
    setValeurs(suivant);
    if (essaye || erreurs[champ]) setErreurs((e) => ({ ...e, [champ]: valider(suivant)[champ] }));
  };

  const verifier = (champ: Champ) => {
    if (valeurs[champ]) setErreurs((e) => ({ ...e, [champ]: valider(valeurs)[champ] }));
  };

  async function envoyer(event: FormEvent) {
    event.preventDefault();
    if (etat.type === 'envoi' || !ouvert) return;
    setEssaye(true);
    const trouvees = valider(valeurs);
    setErreurs(trouvees);
    const premiere = ORDRE.find((c) => trouvees[c]);
    if (premiere) {
      form.current?.querySelector<HTMLElement>(`[name="${premiere}"]`)?.focus();
      return;
    }

    // Pas de Worker : le message est préparé dans la messagerie du visiteur.
    if (!ENDPOINT) {
      window.location.href = mailto(valeurs);
      return;
    }

    setEtat({ type: 'envoi' });
    if (Date.now() - affichage.current > 23 * 3600_000) affichage.current = Date.now() - DELAI_MIN_MS;
    const attente = DELAI_MIN_MS - (Date.now() - affichage.current);
    if (attente > 0) await new Promise((r) => setTimeout(r, attente));

    const controle = new AbortController();
    const minuterie = setTimeout(() => controle.abort(), DELAI_MAX_MS);
    let code = 'network';
    try {
      const res = await fetch(ENDPOINT, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ ...valeurs, site_web: piege, t: affichage.current }),
        signal: controle.signal,
      });
      const data = (await res.json().catch(() => null)) as { ok?: boolean; error?: string } | null;
      if (res.ok && data?.ok === true) {
        setEtat({ type: 'envoye', email: valeurs.email.trim() });
        return;
      }
      code = data?.error ?? 'unavailable';
    } catch {
      code = 'network';
    } finally {
      clearTimeout(minuterie);
    }
    setEtat({ type: 'erreur', code });
  }

  const recommencer = () => {
    setValeurs(VIDE);
    setErreurs({});
    setEssaye(false);
    affichage.current = Date.now();
    setEtat({ type: 'repos' });
    requestAnimationFrame(() => form.current?.querySelector<HTMLElement>('[name="objet"]')?.focus());
  };

  if (etat.type === 'envoye') {
    return (
      <div role="status" className="formulaire-merci">
        <h2 ref={merci} tabIndex={-1} className="font-serif text-[clamp(2rem,3vw,2.8rem)] leading-tight font-light outline-none">
          Merci, votre message est bien parti.
        </h2>
        <p className="mt-5 max-w-[48ch] text-pierre">
          La réponse vous parviendra à l’adresse <b className="font-medium text-ivoire">{etat.email}</b>. Pensez à
          vérifier vos courriers indésirables.
        </p>
        <button type="button" className="lien mt-8 cursor-pointer" onClick={recommencer}>
          Écrire un autre message <span aria-hidden="true">→</span>
        </button>
      </div>
    );
  }

  const envoi = etat.type === 'envoi';
  const decrire = (champ: Champ, aide?: string) =>
    [aide, erreurs[champ] ? `${champ}-erreur` : null].filter(Boolean).join(' ') || undefined;
  const avecDimensions = valeurs.objet !== '' && objetsAvecDimensions.includes(valeurs.objet);

  return (
    <form ref={form} noValidate onSubmit={envoyer} aria-busy={envoi} className="formulaire">
      {!ouvert && (
        <p id="formulaire-ferme" className="formulaire-avis">
          L’envoi en ligne ouvrira dès que l’adresse de l’artiste aura été confirmée. D’ici là, aucun message ne peut
          partir depuis ce formulaire.
        </p>
      )}

      <fieldset>
        <legend className="formulaire-etiquette">Objet de la demande</legend>
        <div className="formulaire-choix" data-invalide={erreurs.objet ? '' : undefined}>
          {(Object.entries(objets) as [Objet, string][]).map(([valeur, libelle]) => (
            <label key={valeur} className="formulaire-pastille">
              <input
                type="radio"
                name="objet"
                value={valeur}
                checked={valeurs.objet === valeur}
                onChange={() => changer('objet', valeur)}
                aria-describedby={decrire('objet')}
              />
              <span>{libelle}</span>
            </label>
          ))}
        </div>
        <Erreur champ="objet" erreurs={erreurs} />
      </fieldset>

      <div className="grid gap-8 md:grid-cols-2">
        <div>
          <label htmlFor="contact-oeuvre" className="formulaire-etiquette">
            Œuvre concernée <span className="formulaire-facultatif">(facultatif)</span>
          </label>
          <select
            id="contact-oeuvre"
            name="oeuvre"
            className="formulaire-champ"
            value={valeurs.oeuvre}
            onChange={(e) => changer('oeuvre', e.target.value)}
          >
            <option value="">Aucune en particulier</option>
            {oeuvres.map((o) => (
              <option key={o.slug} value={o.slug}>
                {String(o.numero).padStart(2, '0')} — {o.titre}
              </option>
            ))}
          </select>
        </div>

        {avecDimensions && (
          <div>
            <label htmlFor="contact-dimensions" className="formulaire-etiquette">
              Dimensions souhaitées <span className="formulaire-facultatif">(facultatif)</span>
            </label>
            <input
              id="contact-dimensions"
              name="dimensions"
              type="text"
              maxLength={120}
              placeholder="Par exemple : 120 × 80 cm"
              className="formulaire-champ"
              value={valeurs.dimensions}
              onChange={(e) => changer('dimensions', e.target.value)}
              onBlur={() => verifier('dimensions')}
              aria-invalid={erreurs.dimensions ? true : undefined}
              aria-describedby={decrire('dimensions')}
            />
            <Erreur champ="dimensions" erreurs={erreurs} />
          </div>
        )}
      </div>

      <div className="grid gap-8 md:grid-cols-2">
        <Texte champ="nom" libelle="Nom" autoComplete="name" {...{ valeurs, erreurs, changer, verifier, decrire }} />
        <Texte
          champ="email"
          libelle="Adresse e-mail"
          type="email"
          autoComplete="email"
          inputMode="email"
          {...{ valeurs, erreurs, changer, verifier, decrire }}
        />
      </div>

      <div>
        <label htmlFor="contact-message" className="formulaire-etiquette">
          Message
        </label>
        <textarea
          id="contact-message"
          name="message"
          rows={6}
          required
          maxLength={5000}
          className="formulaire-champ"
          value={valeurs.message}
          onChange={(e) => changer('message', e.target.value)}
          onBlur={() => verifier('message')}
          aria-invalid={erreurs.message ? true : undefined}
          aria-describedby={decrire('message')}
        />
        <Erreur champ="message" erreurs={erreurs} />
      </div>

      {/* Piège à robots : invisible et ignoré par les personnes. */}
      <div className="formulaire-piege" aria-hidden="true">
        <label htmlFor="contact-site-web">Laissez ce champ vide</label>
        <input id="contact-site-web" name="site_web" tabIndex={-1} autoComplete="off" value={piege} onChange={(e) => setPiege(e.target.value)} />
      </div>

      {etat.type === 'erreur' && (
        <div role="alert" className="formulaire-alerte">
          <p className="text-ivoire">{ERREURS[etat.code] ?? 'Votre message n’a pas pu être envoyé.'}</p>
          <p className="mt-1">
            Vos réponses sont conservées ci-dessus : vous pouvez réessayer
            {EMAIL ? (
              <>
                {' '}
                ou écrire directement à{' '}
                <a href={mailto(valeurs)} className="underline underline-offset-4">
                  {EMAIL}
                </a>
              </>
            ) : null}
            .
          </p>
        </div>
      )}

      <div className="flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
        {/* aria-disabled plutôt que disabled : le bouton reste atteignable et s'explique. */}
        <button
          type="submit"
          className="bouton formulaire-envoyer"
          aria-disabled={envoi || !ouvert || undefined}
          aria-describedby={!ouvert ? 'formulaire-ferme' : undefined}
        >
          {envoi ? 'Envoi en cours…' : ENDPOINT ? 'Envoyer' : EMAIL ? 'Préparer l’e-mail' : 'Envoyer'}
        </button>
        <p className="text-sm text-pierre md:max-w-[38ch] md:text-right">
          Vos réponses servent uniquement à vous répondre : elles sont transmises par e-mail, sans être conservées
          sur le site.
        </p>
      </div>
    </form>
  );
}

type PropsTexte = {
  champ: 'nom' | 'email';
  libelle: string;
  type?: string;
  autoComplete: string;
  inputMode?: 'email';
  valeurs: Valeurs;
  erreurs: Partial<Record<Champ, string>>;
  changer: (champ: Champ, valeur: string) => void;
  verifier: (champ: Champ) => void;
  decrire: (champ: Champ, aide?: string) => string | undefined;
};

function Texte({ champ, libelle, type = 'text', autoComplete, inputMode, valeurs, erreurs, changer, verifier, decrire }: PropsTexte) {
  const id = `contact-${champ}`;
  return (
    <div>
      <label htmlFor={id} className="formulaire-etiquette">
        {libelle}
      </label>
      <input
        id={id}
        name={champ}
        type={type}
        autoComplete={autoComplete}
        inputMode={inputMode}
        required
        maxLength={champ === 'email' ? 200 : 120}
        spellCheck={champ === 'email' ? false : undefined}
        className="formulaire-champ"
        value={valeurs[champ]}
        onChange={(e) => changer(champ, e.target.value)}
        onBlur={() => verifier(champ)}
        aria-invalid={erreurs[champ] ? true : undefined}
        aria-describedby={decrire(champ)}
      />
      <Erreur champ={champ} erreurs={erreurs} />
    </div>
  );
}

function Erreur({ champ, erreurs }: { champ: Champ; erreurs: Partial<Record<Champ, string>> }) {
  if (!erreurs[champ]) return null;
  return (
    <p id={`${champ}-erreur`} className="formulaire-erreur">
      {erreurs[champ]}
    </p>
  );
}

/** E-mail prêt à partir depuis la messagerie du visiteur, avec ses réponses. */
function mailto(v: Valeurs) {
  const oeuvre = oeuvres.find((o) => o.slug === v.oeuvre)?.titre;
  const objet = `${v.objet ? objets[v.objet] : 'Demande'}${oeuvre ? ` : ${oeuvre}` : ''}`;
  const corps = [
    v.nom && `Nom : ${v.nom}`,
    v.dimensions && `Dimensions souhaitées : ${v.dimensions}`,
    v.message && `\n${v.message.slice(0, 1500)}`,
  ]
    .filter(Boolean)
    .join('\n');
  return `mailto:${EMAIL}?subject=${encodeURIComponent(objet)}&body=${encodeURIComponent(corps)}`;
}
