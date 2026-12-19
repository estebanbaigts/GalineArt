import type * as T from 'three';
import { cameraDeFace, type Cadrage } from './cadrage';

/**
 * La salle de l'ouverture, en 3D (Three.js, chargé à la demande).
 *
 * Unités : le centimètre. Le mur est le plan z = 0 ; le sol est 155 cm plus
 * bas. Un projecteur, accroché en haut à gauche devant le mur, éclaire la
 * salle à travers une brume légère : on voit son faisceau dans l'air, et la
 * tache qu'il pose sur le mur. Le nom GALINE est gravé dans le mur (taille
 * en V), centré à l'origine : on ne le voit que là où passe la lumière.
 *
 * Tout est calculé pixel par pixel, dans un seul shader, comme le ferait la
 * lumière : rayon de la caméra jusqu'au mur ou au sol, éclairement du
 * projecteur (ovale au bord net, décroissance en 1/d², angle d'incidence),
 * relief du plâtre et des lettres, puis la lumière diffusée par la brume le
 * long du rayon. Le noir hors de la lumière est exactement celui du site.
 *
 * Aucune œuvre dans cette salle (décision du 18 décembre 2026 : « pas de
 * tableau au lancement ») : le faisceau ne révèle que le nom. La caméra se
 * règle sur le titre HTML (même police, même approche, même place), qui
 * prend le relais des lettres gravées à la fin de l'intro.
 */

export type EtatScene = {
  /**
   * Cadrage du nom vu de face (voir cadrage.ts) : son centre à l'écran et,
   * comme largeur de référence, la taille de corps du titre HTML en pixels.
   */
  cadrage: Cadrage;
  /** Écart à la vue de face : lacet et tangage en radians, recul (1 = distance de face). */
  orbite: { lacet: number; tangage: number; recul: number };
  /**
   * L'ovale de lumière que le projecteur pose sur le mur : centre (cm,
   * origine au centre du nom), demi-largeur et demi-hauteur (cm).
   */
  lumiere: { x: number; y: number; rx: number; ry: number };
  /** Netteté de son bord : largeur du flou, en cm (mise au point de la lentille). */
  flou: number;
  /** Intensité de la lampe (0 à 1). */
  intensite: number;
  /** Lampe qui chauffe : 1 = filament encore orangé, 0 = lumière établie. */
  chaleur: number;
  /** Brume visible dans le faisceau (0 à 1). */
  faisceau: number;
  /** Relief des lettres gravées (0 à 1) : à 0, le mur est lisse. */
  lettres: number;
  /** Horloge de la brume, en secondes (elle dérive lentement, même au repos). */
  temps: number;
};

export type Vue3D = { l: number; h: number; dpr: number };

export interface Scene3D {
  /** Largeur du mot GALINE gravé, en cm. */
  motCm: number;
  /** Taille de corps des lettres gravées, en cm (CORPS_CM) : avec le cadrage, l'échelle de l'écran. */
  corpsCm: number;
  dessiner(e: EtatScene, vue: Vue3D): void;
  detruire(): void;
}

export const FOV = 30;

/** Texture des lettres : 2048 × 512 px sur une plaque de 560 × 140 cm. */
const PLAQUE_CM = 560;
const TEXTURE_PX = 2048;
const CORPS_PX = 330;
/** Taille de corps des lettres gravées, en cm : la référence du cadrage. */
export const CORPS_CM = (CORPS_PX * PLAQUE_CM) / TEXTURE_PX;

/** Position du projecteur (cm) : en haut à gauche, devant le mur. */
const SOURCE: [number, number, number] = [-640, 430, 520];

/** Couleur de la lampe (linéaire) : à l'allumage, filament encore orangé ; puis lumière établie, un peu plus chaude que l'ivoire du site. */
const LAMPE_ALLUMAGE: [number, number, number] = [1, 0.6, 0.3];
const LAMPE: [number, number, number] = [1, 0.9, 0.76];

/** Bruit 3D (64³, périodique) : brume dans l'air et grain du plâtre. */
const BRUIT_N = 64;

/** Flou du trait des lettres (écart type, px de texture) : le creux en V, environ un demi-fût. */
const FLOU_PX = 6.5;

const vertex = /* glsl */ `
  varying vec2 vNdc;
  void main() {
    vNdc = position.xy;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`;

const fragment = /* glsl */ `
  #define MAX_PAS 32
  uniform mat4 uInvVP;
  uniform vec3 uCam;
  uniform vec3 uSource;
  uniform vec2 uVise;
  uniform vec2 uDemi;
  uniform float uFlou;
  uniform float uCmPx;
  uniform float uIntensite;
  uniform vec3 uCouleur;
  uniform float uBrume;
  uniform float uLettres;
  uniform float uTemps;
  uniform float uPas;
  uniform sampler2D uGravure;
  uniform vec2 uTexel;
  uniform highp sampler3D uBruit;
  varying vec2 vNdc;

  const vec2 PLAQUE = vec2(${PLAQUE_CM.toFixed(1)}, ${(PLAQUE_CM / 4).toFixed(1)});
  const float SOL = -155.0;
  // #0c0b0a, le noir du site, en valeurs linéaires.
  const vec3 NUIT = vec3(0.003677, 0.003354, 0.003035);
  const vec3 ALBEDO_MUR = vec3(0.42, 0.405, 0.38);
  const vec3 ALBEDO_SOL = vec3(0.16, 0.152, 0.145);
  // Intensité de la lampe : l'éclairement vaut PUISSANCE / d² (d en cm) fois
  // le cosinus d'incidence. Réglée pour une tache de luminance 0,05 au repos.
  const float PUISSANCE = 1.55e5;
  // Brume : coefficient de diffusion (par cm), à multiplier par sa densité locale.
  const float DENSITE = 0.0085;
  // Lettres taillées en V : profondeur au cœur du trait (cm).
  const float PROFONDEUR = 3.2;

  // Bruit de tramage (interleaved gradient noise), contre les paliers des dégradés sombres.
  float tramage(vec2 p) {
    return fract(52.9829189 * fract(dot(p, vec2(0.06711056, 0.00583715))));
  }

  // Le faisceau. Le projecteur pose un ovale sur le mur : on suit le rayon
  // de la lampe qui passe par x jusqu'au plan du mur, et on regarde où il
  // tombe par rapport à cet ovale (distance signée au bord, en cm, d'après
  // l'approximation d'Inigo Quilez). Bord net ou flou selon la mise au
  // point ; le champ faiblit un peu vers les bords.
  float bordTache(vec2 p) {
    vec2 q = p - uVise;
    float k1 = length(q / uDemi);
    if (k1 < 0.5) return -1e3;
    return k1 * (k1 - 1.0) / length(q / (uDemi * uDemi));
  }

  float tache(vec3 x, out vec3 v, out float d2, out float bord) {
    v = x - uSource;
    d2 = dot(v, v);
    if (v.z > -1.0) {
      bord = 1e4;
      return 0.0;
    }
    vec2 p = uSource.xy - v.xy * (uSource.z / v.z);
    bord = bordTache(p);
    vec2 r = (p - uVise) / uDemi;
    return (1.0 - smoothstep(-uFlou, uFlou, bord)) * (1.0 - 0.4 * min(dot(r, r), 1.0));
  }

  // Portion du rayon (ro, rd) qui traverse le faisceau, bornée par l'ovale qui
  // contient la tache : |S.z v.xy + v.z (vise - S.xy)| <= |v.z| (en unités de
  // l'ovale), une inéquation du second degré en t.
  vec2 traversee(vec3 ro, vec3 rd, vec2 borne) {
    vec3 o = ro - uSource;
    vec2 c = uVise - uSource.xy;
    vec2 w0 = (uSource.z * o.xy + o.z * c) / borne;
    vec2 w1 = (uSource.z * rd.xy + rd.z * c) / borne;
    float a = dot(w1, w1) - rd.z * rd.z;
    float b = dot(w0, w1) - o.z * rd.z;
    float k = dot(w0, w0) - o.z * o.z;
    float disc = b * b - a * k;
    if (a <= 0.0) return vec2(0.0, 1e7);
    if (disc <= 0.0) return vec2(1.0, 0.0);
    float r = sqrt(disc);
    return vec2((-b - r) / a, (-b + r) / a);
  }

  // Densité de la brume : deux échelles de bruit qui montent lentement.
  float brume(vec3 x) {
    vec3 derive = vec3(2.5, 6.0, -1.5) * uTemps;
    float b = texture(uBruit, (x - derive) / 420.0).r * 0.6 + texture(uBruit, (x - derive * 1.8) / 150.0).r * 0.4;
    return 0.5 + smoothstep(0.25, 0.8, b);
  }

  // Lettres : la texture porte le trait (vert) et sa version floutée (rouge),
  // dont on tire un creux en V nul au bord du trait, maximal en son cœur.
  float creux(vec2 uv) {
    return clamp(texture(uGravure, uv).r * 2.0 - 1.0, 0.0, 1.0);
  }

  vec3 versSRGB(vec3 c) {
    c = clamp(c, 0.0, 1.0);
    return mix(c * 12.92, 1.055 * pow(c, vec3(1.0 / 2.4)) - 0.055, step(0.0031308, c));
  }

  void main() {
    vec4 a = uInvVP * vec4(vNdc, -1.0, 1.0);
    vec4 b = uInvVP * vec4(vNdc, 1.0, 1.0);
    vec3 ro = uCam;
    vec3 rd = normalize(b.xyz / b.w - a.xyz / a.w);

    // Le mur, puis le sol devant lui.
    float tMur = rd.z < -1e-5 ? -ro.z / rd.z : 1e7;
    float tSol = rd.y < -1e-5 ? (SOL - ro.y) / rd.y : 1e7;
    float t = min(tMur, tSol);

    vec3 surface = vec3(0.0);
    if (t < 1e6) {
      vec3 p = ro + rd * t;
      vec3 n = vec3(0.0, 0.0, 1.0);
      vec3 albedo = ALBEDO_SOL;
      float ao = 1.0;
      if (tMur <= tSol) {
        // Plâtre : un relief très faible, que seule la lumière rasante montre ;
        // effacé quand son grain deviendrait plus fin que les pixels.
        vec2 q = p.xy / 41.0;
        const float e = 0.025;
        float g0 = texture(uBruit, vec3(q, 0.31)).r;
        float gx = texture(uBruit, vec3(q + vec2(e, 0.0), 0.31)).r;
        float gy = texture(uBruit, vec3(q + vec2(0.0, e), 0.31)).r;
        float lisible = clamp((2.6 / (uCmPx * t / uCam.z) - 2.0) * 0.5, 0.0, 1.0);
        vec2 pente = -vec2(gx - g0, gy - g0) / (e * 41.0) * 0.16 * lisible;
        albedo = ALBEDO_MUR * (0.96 + 0.08 * g0);
        vec2 uv = p.xy / PLAQUE + 0.5;
        if (uLettres > 0.001 && uv.x > 0.0 && uv.x < 1.0 && uv.y > 0.0 && uv.y < 1.0) {
          vec2 du = vec2(uTexel.x * 1.5, 0.0);
          vec2 dv = vec2(0.0, uTexel.y * 1.5);
          float c = creux(uv);
          vec2 dc = vec2(creux(uv + du) - creux(uv - du), creux(uv + dv) - creux(uv - dv)) / (2.0 * vec2(du.x, dv.y) * PLAQUE);
          pente += dc * PROFONDEUR * uLettres;
          ao = 1.0 - 0.4 * c * uLettres;
        }
        n = normalize(vec3(pente, 1.0));
      } else {
        n = vec3(0.0, 1.0, 0.0);
      }
      vec3 v;
      float d2;
      float bord;
      float m = tache(p, v, d2, bord);
      // Hors de la tache, un halo à peine visible : la lumière que la
      // lentille diffuse autour du faisceau.
      m += 0.028 * exp(-max(bord, 0.0) / 22.0);
      surface = albedo * ao * m * max(dot(n, -v * inversesqrt(d2)), 0.0) * PUISSANCE / d2;
    }

    // Brume : la lumière diffusée vers la caméra le long du rayon, seulement
    // là où il traverse le faisceau. Départ tramé : pas de strates visibles.
    vec3 air = vec3(0.0);
    vec2 seg = traversee(ro, rd, uDemi + 2.0 * uFlou);
    float tDebut = max(seg.x, ro.z > uSource.z ? (uSource.z - ro.z) / rd.z : 0.0);
    float tFin = min(seg.y, min(t, 1e5));
    if (uBrume > 0.001 && rd.z < 0.0 && tFin > tDebut) {
      float pas = (tFin - tDebut) / uPas;
      float j = tramage(gl_FragCoord.xy + vec2(23.0, 7.0));
      float somme = 0.0;
      // Diffusion un peu vers l'avant (Henyey-Greenstein, g = 0,3).
      const float g = 0.3;
      for (int i = 0; i < MAX_PAS; i++) {
        if (float(i) >= uPas) break;
        vec3 x = ro + rd * (tDebut + (float(i) + j) * pas);
        vec3 v;
        float d2;
        float bord;
        float m = tache(x, v, d2, bord);
        if (m > 0.002) {
          float ct = -dot(v, rd) * inversesqrt(d2);
          float phase = (1.0 - g * g) / (12.566 * pow(1.0 + g * g - 2.0 * g * ct, 1.5));
          somme += m * phase * brume(x) / d2;
        }
      }
      air = vec3(somme * pas * DENSITE * PUISSANCE * uBrume);
    }

    vec3 ajout = (surface + air) * uCouleur * uIntensite;
    // Épaule douce : les hautes lumières s'arrondissent au lieu de saturer.
    ajout = 1.0 - exp(-ajout);
    vec3 c = versSRGB(NUIT + ajout) + (tramage(gl_FragCoord.xy) - 0.5) / 255.0;
    gl_FragColor = vec4(c, 1.0);
  }
`;

/** Générateur pseudo-aléatoire déterministe (même brume à chaque visite). */
function aleatoire(graine: number) {
  let s = graine >>> 0;
  return () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

/**
 * Bruit de valeur 3D périodique (deux octaves), dans une texture 64³ : une
 * seule lecture par échantillon de brume, au lieu de calculs de hachage.
 * Les poids d'interpolation ne dépendent que d'une coordonnée à la fois :
 * calculés une fois par axe, ils rendent la génération rapide (~10 ms).
 */
export function bruit3D(THREE: typeof T) {
  const n = BRUIT_N;
  const hasard = aleatoire(20261218);
  const donnees = new Float32Array(n * n * n);
  for (const [g, poids] of [
    [8, 0.68],
    [16, 0.32],
  ] as const) {
    const grille = Float32Array.from({ length: g * g * g }, hasard);
    // Pour chaque coordonnée de texel : les deux nœuds voisins et le poids (lissé) du second.
    const i0 = new Int32Array(n);
    const i1 = new Int32Array(n);
    const w = new Float32Array(n);
    for (let x = 0; x < n; x++) {
      const f = (x * g) / n;
      const c = Math.floor(f);
      const t = f - c;
      i0[x] = c % g;
      i1[x] = (c + 1) % g;
      w[x] = t * t * (3 - 2 * t);
    }
    let i = 0;
    for (let z = 0; z < n; z++) {
      const z0 = i0[z]! * g * g;
      const z1 = i1[z]! * g * g;
      const wz = w[z]!;
      for (let y = 0; y < n; y++) {
        const y0 = i0[y]! * g;
        const y1 = i1[y]! * g;
        const wy = w[y]!;
        for (let x = 0; x < n; x++) {
          const x0 = i0[x]!;
          const x1 = i1[x]!;
          const wx = w[x]!;
          const a = grille[z0 + y0 + x0]! + (grille[z0 + y0 + x1]! - grille[z0 + y0 + x0]!) * wx;
          const b = grille[z0 + y1 + x0]! + (grille[z0 + y1 + x1]! - grille[z0 + y1 + x0]!) * wx;
          const c = grille[z1 + y0 + x0]! + (grille[z1 + y0 + x1]! - grille[z1 + y0 + x0]!) * wx;
          const d = grille[z1 + y1 + x0]! + (grille[z1 + y1 + x1]! - grille[z1 + y1 + x0]!) * wx;
          const ab = a + (b - a) * wy;
          donnees[i++]! += (ab + (c + (d - c) * wy - ab) * wz) * poids;
        }
      }
    }
  }
  const octets = Uint8Array.from(donnees, (v) => Math.round(v * 255));
  const texture = new THREE.Data3DTexture(octets, n, n, n);
  texture.format = THREE.RedFormat;
  texture.type = THREE.UnsignedByteType;
  texture.minFilter = THREE.LinearFilter;
  texture.magFilter = THREE.LinearFilter;
  texture.wrapS = texture.wrapT = texture.wrapR = THREE.RepeatWrapping;
  texture.unpackAlignment = 1;
  texture.needsUpdate = true;
  return texture;
}

/** Flou gaussien approché (trois flous en boîte), sur place, d'une image en niveaux de gris. */
function flouter(v: Float32Array, l: number, h: number, rayon: number) {
  const tampon = new Float32Array(Math.max(l, h));
  const passe = (longueur: number, nombre: number, index: (ligne: number, k: number) => number) => {
    const largeur = 2 * rayon + 1;
    for (let ligne = 0; ligne < nombre; ligne++) {
      let somme = 0;
      for (let k = -rayon; k <= rayon; k++) somme += v[index(ligne, Math.min(longueur - 1, Math.max(0, k)))]!;
      for (let k = 0; k < longueur; k++) {
        tampon[k] = somme / largeur;
        somme += v[index(ligne, Math.min(longueur - 1, k + rayon + 1))]! - v[index(ligne, Math.max(0, k - rayon))]!;
      }
      for (let k = 0; k < longueur; k++) v[index(ligne, k)] = tampon[k]!;
    }
  };
  for (let fois = 0; fois < 3; fois++) {
    passe(l, h, (y, x) => y * l + x);
    passe(h, l, (x, y) => y * l + x);
  }
}

/**
 * Lettres GALINE dessinées dans la police du site : le trait (canal vert)
 * et sa version floutée (rouge), d'où le shader tire la taille en V. Même
 * approche que le titre HTML (`approcheEm`, lue sur sa feuille de style).
 * Renvoie aussi la largeur du mot, en pixels de la texture.
 */
async function texteGrave(THREE: typeof T, police: string, approcheEm: number) {
  const canvas = document.createElement('canvas');
  canvas.width = TEXTURE_PX;
  canvas.height = TEXTURE_PX / 4;
  const ctx = canvas.getContext('2d', { willReadFrequently: true })!;
  const taille = CORPS_PX;
  const font = `400 ${taille}px ${police}`;
  try {
    await document.fonts.load(font, 'GALINE');
  } catch {
    // Police indisponible : le navigateur dessine avec la police de repli.
  }
  ctx.font = font;
  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = '#fff';
  // Le centre de la boîte de texte (ascendante + descendante de la police,
  // comme la boîte d'un élément en ligne en CSS) au centre de la texture :
  // c'est le point que vise le cadrage (centre du titre HTML).
  const m = ctx.measureText('GALINE');
  const ligne = canvas.height / 2 + (m.fontBoundingBoxAscent - m.fontBoundingBoxDescent) / 2;
  const lettres = [...'GALINE'];
  const approche = taille * approcheEm;
  const largeurs = lettres.map((l) => ctx.measureText(l).width);
  const total = largeurs.reduce((a, b) => a + b, 0) + approche * (lettres.length - 1);
  let x = (canvas.width - total) / 2;
  lettres.forEach((l, i) => {
    ctx.fillText(l, x, ligne);
    x += largeurs[i]! + approche;
  });

  // Trait net (vert) et trait flouté (rouge) : environ la moitié d'un fût.
  // Le flou du navigateur (filtre de canvas, écart type FLOU_PX) est bien plus
  // rapide ; sans lui (anciens Safari), trois flous en boîte équivalents.
  const { width: l, height: h } = canvas;
  const image = ctx.getImageData(0, 0, l, h);
  const flou = new Float32Array(l * h);
  const autre = document.createElement('canvas');
  autre.width = l;
  autre.height = h;
  const ca = autre.getContext('2d', { willReadFrequently: true });
  if (ca && 'filter' in ca) {
    ca.filter = `blur(${FLOU_PX}px)`;
    ca.drawImage(canvas, 0, 0);
    const floue = ca.getImageData(0, 0, l, h).data;
    for (let i = 0; i < flou.length; i++) flou[i] = floue[i * 4 + 3]! / 255;
  } else {
    for (let i = 0; i < flou.length; i++) flou[i] = image.data[i * 4 + 3]! / 255;
    flouter(flou, l, h, 6);
  }
  for (let i = 0; i < flou.length; i++) {
    image.data[i * 4 + 1] = image.data[i * 4 + 3]!;
    image.data[i * 4] = Math.round(flou[i]! * 255);
    image.data[i * 4 + 2] = 0;
    image.data[i * 4 + 3] = 255;
  }
  ctx.putImageData(image, 0, 0);

  const texture = new THREE.CanvasTexture(canvas);
  texture.generateMipmaps = true;
  texture.minFilter = THREE.LinearMipmapLinearFilter;
  return { texture, largeurPx: total };
}

export async function creerScene3D(
  canvas: HTMLCanvasElement,
  options: { police: string; approche: number; source?: readonly [number, number, number] },
  surPerte: () => void,
): Promise<Scene3D> {
  const THREE = await import('three');

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: false, powerPreference: 'high-performance' });
  // #0c0b0a, le noir du site (couleur sRGB, convertie par Three.js à l'écriture).
  renderer.setClearColor(0x0c0b0a, 1);

  const { texture: gravure, largeurPx } = await texteGrave(THREE, options.police, options.approche);
  gravure.anisotropy = renderer.capabilities.getMaxAnisotropy();
  const bruit = bruit3D(THREE);

  const camera = new THREE.PerspectiveCamera(FOV, 1, 1, 9000);
  const monde = new THREE.Scene();
  const source = new THREE.Vector3(...(options.source ?? SOURCE));
  const uniforms = {
    uInvVP: { value: new THREE.Matrix4() },
    uCam: { value: new THREE.Vector3() },
    uSource: { value: source },
    uVise: { value: new THREE.Vector2() },
    uDemi: { value: new THREE.Vector2(50, 50) },
    uFlou: { value: 3 },
    uCmPx: { value: 1 },
    uIntensite: { value: 0 },
    uCouleur: { value: new THREE.Vector3(...LAMPE) },
    uBrume: { value: 0 },
    uLettres: { value: 0 },
    uTemps: { value: 0 },
    uPas: { value: 22 },
    uGravure: { value: gravure },
    uTexel: { value: new THREE.Vector2(1 / TEXTURE_PX, 4 / TEXTURE_PX) },
    uBruit: { value: bruit },
  };
  const geometrie = new THREE.PlaneGeometry(2, 2);
  const materiau = new THREE.ShaderMaterial({ vertexShader: vertex, fragmentShader: fragment, uniforms, depthTest: false, depthWrite: false });
  const ecran = new THREE.Mesh(geometrie, materiau);
  ecran.frustumCulled = false;
  monde.add(ecran);

  const perte = (e: Event) => {
    e.preventDefault();
    surPerte();
  };
  canvas.addEventListener('webglcontextlost', perte);

  let taille = { l: 0, h: 0, dpr: 0 };
  const cible = new THREE.Vector3();
  const decalage = new THREE.Vector3();
  const axeX = new THREE.Vector3(1, 0, 0);
  const axeY = new THREE.Vector3(0, 1, 0);

  return {
    motCm: (largeurPx * PLAQUE_CM) / TEXTURE_PX,
    corpsCm: CORPS_CM,
    dessiner(e, vue) {
      if (vue.l !== taille.l || vue.h !== taille.h || vue.dpr !== taille.dpr) {
        taille = { ...vue };
        renderer.setPixelRatio(vue.dpr);
        renderer.setSize(vue.l, vue.h, false);
        camera.aspect = vue.l / vue.h;
        camera.updateProjectionMatrix();
        // Moins de pas de brume sur les grands écrans denses et les petits appareils.
        const pixels = vue.l * vue.h * vue.dpr * vue.dpr;
        uniforms.uPas.value = vue.l < 700 ? 14 : pixels > 2.6e6 ? 16 : 22;
      }
      // La caméra de face vise le plan des lettres.
      const face = cameraDeFace(e.cadrage, CORPS_CM, vue, FOV);
      cible.set(face.x, face.y, 0);
      decalage.set(0, 0, face.z * e.orbite.recul).applyAxisAngle(axeX, -e.orbite.tangage).applyAxisAngle(axeY, e.orbite.lacet);
      camera.position.copy(cible).add(decalage);
      camera.lookAt(cible);
      camera.near = Math.max(0.5, face.z * 0.02);
      camera.updateProjectionMatrix();
      camera.updateMatrixWorld();
      uniforms.uInvVP.value.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse).invert();
      uniforms.uCam.value.copy(camera.position);

      // Le projecteur : la forme qu'il pose sur le mur.
      uniforms.uVise.value.set(e.lumiere.x, e.lumiere.y);
      uniforms.uDemi.value.set(Math.max(1, e.lumiere.rx), Math.max(1, e.lumiere.ry));
      uniforms.uFlou.value = Math.max(0.5, e.flou);
      // Taille d'un pixel sur le mur vu de face (cm), pour le grain du plâtre.
      uniforms.uCmPx.value = CORPS_CM / (e.cadrage.largeur * vue.dpr);
      uniforms.uIntensite.value = e.intensite;
      const k = Math.min(1, Math.max(0, e.chaleur));
      uniforms.uCouleur.value.set(
        LAMPE[0] + (LAMPE_ALLUMAGE[0] - LAMPE[0]) * k,
        LAMPE[1] + (LAMPE_ALLUMAGE[1] - LAMPE[1]) * k,
        LAMPE[2] + (LAMPE_ALLUMAGE[2] - LAMPE[2]) * k,
      );
      uniforms.uBrume.value = e.faisceau;
      uniforms.uLettres.value = e.lettres;
      uniforms.uTemps.value = e.temps;
      renderer.render(monde, camera);
    },
    detruire() {
      canvas.removeEventListener('webglcontextlost', perte);
      gravure.dispose();
      bruit.dispose();
      materiau.dispose();
      geometrie.dispose();
      renderer.dispose();
    },
  };
}
