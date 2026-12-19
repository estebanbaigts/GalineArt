import { bruit3D } from '@/components/scenes/entree/scene-3d';

/**
 * La salle de la visite (Three.js, chargé à la demande) : le mur d'atelier,
 * le sol, le plafond et ses projecteurs, calculés pixel par pixel dans un
 * seul shader, comme la salle de l'ouverture (scene-3d.ts) dont elle reprend
 * le bruit de la brume et du plâtre.
 *
 * Les œuvres n'y sont pas : ce sont les photographies elles-mêmes (balises
 * img), posées par-dessus le canevas à la place exacte que leur donne la
 * même caméra. Celle-ci regarde toujours le mur de face : une œuvre n'est
 * jamais vue de biais, jamais déformée, seulement plus ou moins grande. Le
 * shader n'éclaire que le mur, le sol, le plafond et l'air ; aucune lumière
 * ne passe sur une œuvre.
 *
 * Unités : le centimètre. Mur : plan z = 0 ; sol : y = 0 ; plafond :
 * y = plafond. Chaque projecteur pend sous le plafond, 150 cm devant le
 * mur, à l'aplomb de son œuvre, et la vise : son cône pose sur le mur une
 * flaque de lumière qui déborde de l'œuvre, et se voit dans la brume.
 */

export type Projecteur = {
  /** Centre de l'œuvre visée (cm). */
  x: number;
  y: number;
  /** Rayon de la flaque, au bord du cône (cm). */
  rayon: number;
  /** 0 (éteint) à 1. */
  intensite: number;
};

export type EtatPiece = {
  /** Position de la caméra (cm) ; elle regarde vers le mur (−z). */
  camera: { x: number; y: number; z: number };
  /** Focale, en pixels CSS. */
  focale: number;
  plafond: number;
  /** Lumière d'ambiance de la salle (0 à 1 environ). */
  ambiance: number;
  /** Horloge de la brume (s). */
  temps: number;
  projecteurs: Projecteur[];
};

export type VuePiece = { l: number; h: number; echelle: number };

export interface Piece {
  dessiner(e: EtatPiece, vue: VuePiece): void;
  detruire(): void;
}

const MAX = 16;
/** Distance des projecteurs au mur, et leur hauteur sous le plafond (cm). */
export const RECUL_PROJECTEURS = 150;
const SOUS_PLAFOND = 16;
/** Intensité d'un projecteur au centre de sa flaque (éclairement relatif). */
const PUISSANCE = 2.3;

const vertex = /* glsl */ `
  void main() {
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`;

const fragment = /* glsl */ `
  #define MAX ${MAX}
  #define MAX_PAS 22
  uniform vec2 uTaille;
  uniform float uFocale;
  uniform vec3 uCam;
  uniform float uPlafond;
  uniform float uAmbiance;
  uniform float uTemps;
  uniform float uPas;
  uniform float uN;
  uniform vec2 uBornes;
  uniform vec4 uSpots[MAX];
  uniform vec4 uCibles[MAX];
  uniform highp sampler3D uBruit;

  // #0c0b0a, le noir du site, en valeurs linéaires.
  const vec3 NUIT = vec3(0.003677, 0.003354, 0.003035);
  // Plâtre clair, proche de la craie du site ; sol de béton ciré sombre.
  const vec3 ALBEDO_MUR = vec3(0.8, 0.772, 0.728);
  const vec3 ALBEDO_SOL = vec3(0.11, 0.103, 0.096);
  const vec3 ALBEDO_PLAFOND = vec3(0.55, 0.535, 0.51);
  const vec3 LAMPE = vec3(1.0, 0.93, 0.82);
  const vec3 JOUR = vec3(0.95, 0.96, 1.0);
  const float RECUL = ${RECUL_PROJECTEURS.toFixed(1)};
  const float DENSITE = 0.0016;

  float tramage(vec2 p) {
    return fract(52.9829189 * fract(dot(p, vec2(0.06711056, 0.00583715))));
  }

  vec3 versSRGB(vec3 c) {
    c = clamp(c, 0.0, 1.0);
    return mix(c * 12.92, 1.055 * pow(c, vec3(1.0 / 2.4)) - 0.055, step(0.0031308, c));
  }

  // Le cône d'un projecteur en x : 1 au cœur, 0 hors du bord, et le vecteur
  // source → x.
  float cone(int i, vec3 x, out vec3 v, out float d0) {
    vec4 s = uSpots[i];
    vec4 c = uCibles[i];
    vec3 axe = vec3(c.xy, 0.0) - s.xyz;
    d0 = length(axe);
    axe /= d0;
    v = x - s.xyz;
    float cosA = dot(normalize(v), axe);
    float bord = cos(atan(c.z / d0));
    float coeur = cos(atan(c.z * 0.45 / d0));
    return smoothstep(bord, coeur, cosA) * (0.82 + 0.18 * smoothstep(bord, 1.0, cosA));
  }

  // Éclairement d'une surface de normale n par les projecteurs : vaut
  // l'intensité du projecteur au centre de sa flaque.
  float projecteurs(vec3 x, vec3 n) {
    float e = 0.0;
    for (int i = 0; i < MAX; i++) {
      if (float(i) >= uN) break;
      float w = uSpots[i].w;
      if (w <= 0.0) continue;
      vec3 v;
      float d0;
      float k = cone(i, x, v, d0);
      if (k <= 0.0) continue;
      float d2 = dot(v, v);
      vec3 dir = v * inversesqrt(d2);
      vec3 axe = normalize(vec3(uCibles[i].xy, 0.0) - uSpots[i].xyz);
      float incidence = max(dot(n, -dir), 0.0) / max(-axe.z, 0.2);
      e += w * k * incidence * d0 * d0 / d2;
    }
    return e;
  }

  vec3 mur(vec3 x, bool grain) {
    float g = grain ? texture(uBruit, vec3(x.xy / 41.0, 0.31)).r : 0.5;
    // Le mur reçoit un peu plus de jour vers le haut.
    float jour = uAmbiance * (0.85 + 0.15 * clamp(x.y / uPlafond, 0.0, 1.0));
    return ALBEDO_MUR * (0.96 + 0.08 * g) * (JOUR * jour + LAMPE * projecteurs(x, vec3(0.0, 0.0, 1.0)));
  }

  float brume(vec3 x) {
    vec3 derive = vec3(2.5, 6.0, -1.5) * uTemps;
    float b = texture(uBruit, (x - derive) / 420.0).r * 0.6 + texture(uBruit, (x - derive * 1.8) / 150.0).r * 0.4;
    return 0.45 + smoothstep(0.25, 0.8, b);
  }

  void main() {
    vec2 p = gl_FragCoord.xy - 0.5 * uTaille;
    vec3 ro = uCam;
    vec3 rd = normalize(vec3(p / uFocale, -1.0));

    float tMur = -ro.z / rd.z;
    float tSol = rd.y < -1e-5 ? -ro.y / rd.y : 1e7;
    float tPlafond = rd.y > 1e-5 ? (uPlafond - ro.y) / rd.y : 1e7;
    float t = min(tMur, min(tSol, tPlafond));
    vec3 x = ro + rd * t;

    vec3 L;
    if (tMur <= tSol && tMur <= tPlafond) {
      L = mur(x, true);
    } else if (tSol < tPlafond) {
      vec3 e = JOUR * uAmbiance * 0.7 + LAMPE * projecteurs(x, vec3(0.0, 1.0, 0.0));
      L = ALBEDO_SOL * e;
      // Béton ciré : le mur s'y reflète, de plus en plus en lumière rasante.
      vec3 rr = vec3(rd.x, -rd.y, rd.z);
      vec3 m = x + rr * (-x.z / rr.z);
      if (m.y < uPlafond) {
        float fresnel = 0.03 + 0.45 * pow(1.0 - clamp(-rd.y, 0.0, 1.0), 5.0);
        L += fresnel * mur(m, false) * exp(-x.z / 600.0);
      }
    } else {
      // Plafond : plus sombre, éclairé par le mur qu'il surplombe ; le rail des projecteurs.
      L = ALBEDO_PLAFOND * JOUR * uAmbiance * (0.35 + 0.5 * exp(-x.z / 260.0));
      L *= 1.0 - 0.9 * (1.0 - smoothstep(1.2, 2.6, abs(x.z - RECUL)));
    }

    // Les projecteurs eux-mêmes : de petits cylindres sombres sous le rail.
    float tProj = 1e7;
    for (int i = 0; i < MAX; i++) {
      if (float(i) >= uN) break;
      vec3 s = uSpots[i].xyz;
      if (s.x < uBornes.x || s.x > uBornes.y) continue;
      vec3 oc = ro - s;
      float b = dot(oc, rd);
      float c = dot(oc, oc) - 49.0;
      float h = b * b - c;
      if (h > 0.0) tProj = min(tProj, -b - sqrt(h));
    }
    if (tProj < t) {
      t = tProj;
      L = vec3(0.006, 0.0055, 0.005) + JOUR * uAmbiance * 0.02;
    }

    // Brume : la lumière des projecteurs diffusée vers la caméra, dans les
    // 160 cm d'air devant le mur où passent les faisceaux.
    vec3 air = vec3(0.0);
    float tDebut = ro.z > 160.0 ? (160.0 - ro.z) / rd.z : 0.0;
    if (uPas > 0.5 && t > tDebut) {
      float pas = (t - tDebut) / uPas;
      float j = tramage(gl_FragCoord.xy + vec2(23.0, 7.0));
      float somme = 0.0;
      for (int k = 0; k < MAX_PAS; k++) {
        if (float(k) >= uPas) break;
        vec3 y = ro + rd * (tDebut + (float(k) + j) * pas);
        float local = 0.0;
        for (int i = 0; i < MAX; i++) {
          if (float(i) >= uN) break;
          float w = uSpots[i].w;
          vec3 s = uSpots[i].xyz;
          if (w <= 0.0 || s.x < uBornes.x || s.x > uBornes.y) continue;
          vec3 v;
          float d0;
          float c = cone(i, y, v, d0);
          if (c <= 0.0) continue;
          local += w * c * d0 * d0 / max(dot(v, v), 900.0);
        }
        if (local > 0.0) somme += local * brume(y);
      }
      air = LAMPE * somme * pas * DENSITE * 0.3;
    }

    vec3 ajout = L + air;
    ajout = 1.0 - exp(-ajout);
    vec3 c = versSRGB(NUIT + ajout) + (tramage(gl_FragCoord.xy) - 0.5) / 255.0;
    gl_FragColor = vec4(c, 1.0);
  }
`;

export async function creerPiece(canvas: HTMLCanvasElement, surPerte: () => void): Promise<Piece> {
  const THREE = await import('three');
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: false, powerPreference: 'high-performance' });
  renderer.setClearColor(0x0c0b0a, 1);
  const bruit = bruit3D(THREE);

  const spots = Array.from({ length: MAX }, () => new THREE.Vector4());
  const cibles = Array.from({ length: MAX }, () => new THREE.Vector4());
  const uniforms = {
    uTaille: { value: new THREE.Vector2(1, 1) },
    uFocale: { value: 1 },
    uCam: { value: new THREE.Vector3() },
    uPlafond: { value: 400 },
    uAmbiance: { value: 0.2 },
    uTemps: { value: 0 },
    uPas: { value: 16 },
    uN: { value: 0 },
    uBornes: { value: new THREE.Vector2(-1e5, 1e5) },
    uSpots: { value: spots },
    uCibles: { value: cibles },
    uBruit: { value: bruit },
  };
  const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const monde = new THREE.Scene();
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

  let taille = { l: 0, h: 0, echelle: 0 };
  return {
    dessiner(e, vue) {
      if (vue.l !== taille.l || vue.h !== taille.h || vue.echelle !== taille.echelle) {
        taille = { ...vue };
        renderer.setPixelRatio(vue.echelle);
        renderer.setSize(vue.l, vue.h, false);
        uniforms.uTaille.value.set(Math.round(vue.l * vue.echelle), Math.round(vue.h * vue.echelle));
      }
      uniforms.uFocale.value = e.focale * vue.echelle;
      uniforms.uCam.value.set(e.camera.x, e.camera.y, e.camera.z);
      uniforms.uPlafond.value = e.plafond;
      uniforms.uAmbiance.value = e.ambiance;
      uniforms.uTemps.value = e.temps;
      const n = Math.min(MAX, e.projecteurs.length);
      uniforms.uN.value = n;
      for (let i = 0; i < n; i++) {
        const p = e.projecteurs[i]!;
        spots[i]!.set(p.x, e.plafond - SOUS_PLAFOND, RECUL_PROJECTEURS, p.intensite * PUISSANCE);
        cibles[i]!.set(p.x, p.y, p.rayon, 0);
      }
      // Largeur du mur visible (cm), avec une marge : seuls ces projecteurs comptent pour la brume.
      const demi = (vue.l / 2 / e.focale) * e.camera.z + 250;
      uniforms.uBornes.value.set(e.camera.x - demi, e.camera.x + demi);
      // Moins de pas de brume quand la caméra est loin (faisceaux petits à l'écran) et sur les petits écrans.
      const loin = e.camera.z > 900;
      uniforms.uPas.value = vue.l < 700 ? (loin ? 8 : 12) : loin ? 10 : 18;
      renderer.render(monde, camera);
    },
    detruire() {
      canvas.removeEventListener('webglcontextlost', perte);
      bruit.dispose();
      materiau.dispose();
      geometrie.dispose();
      renderer.dispose();
    },
  };
}
