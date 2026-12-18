import type * as T from 'three';
import { cameraDeFace, type Cadrage } from './cadrage';

/**
 * La salle de l'ouverture, en 3D (Three.js, chargé à la demande).
 *
 * Unités : le centimètre. Le mur est le plan z = 0 ; le sol est 155 cm plus
 * bas. Un faisceau venu du haut à gauche traverse l'air et se pose en un
 * point du mur. Le nom GALINE est gravé sur le mur, centré à l'origine : on
 * ne le voit que là où passe la lumière.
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
  /** Tache de lumière sur le mur, en cm (origine au centre du nom). */
  lumiere: { x: number; y: number; rayon: number };
  /** Intensité du volume du faisceau dans l'air (0 à 1). */
  faisceau: number;
  /** Visibilité des lettres gravées (0 à 1), toujours multipliée par la lumière. */
  lettres: number;
  /** Lumière sur le mur et le sol (0 à 1 ; 1 = 5 % d'ivoire au cœur de la tache). */
  halo: number;
};

export type Vue3D = { l: number; h: number; dpr: number };

export interface Scene3D {
  /** Largeur du mot GALINE gravé, en cm. */
  motCm: number;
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

const NUIT = '0.047, 0.043, 0.039';
const IVOIRE = '0.925, 0.906, 0.871';

/** Position dans le monde, transmise aux fragments. */
const vertexMonde = /* glsl */ `
  varying vec3 vMonde;
  varying vec2 vUv;
  void main() {
    vUv = uv;
    vec4 m = modelMatrix * vec4(position, 1.0);
    vMonde = m.xyz;
    gl_Position = projectionMatrix * viewMatrix * m;
  }
`;

/** Tache de lumière douce sur le mur (gaussienne). */
const tache = /* glsl */ `
  uniform vec3 uLumiere; // x, y, rayon
  float tache(vec2 p) {
    float d = length(p - uLumiere.xy) / uLumiere.z;
    return exp(-d * d * 1.6);
  }
`;

const fragmentMur = /* glsl */ `
  ${tache}
  uniform float uHalo;
  varying vec3 vMonde;
  void main() {
    vec3 c = vec3(${NUIT}) + vec3(${IVOIRE}) * 0.05 * uHalo * tache(vMonde.xy);
    gl_FragColor = vec4(c, 1.0);
  }
`;

const fragmentSol = /* glsl */ `
  uniform vec3 uLumiere;
  uniform float uHalo;
  varying vec3 vMonde;
  void main() {
    // Flaque de lumière au pied du mur, sous la tache.
    vec2 d = vec2((vMonde.x - uLumiere.x) / (uLumiere.z * 1.8), (vMonde.z - 70.0) / (uLumiere.z * 1.3));
    float flaque = exp(-dot(d, d) * 1.4);
    vec3 c = vec3(${NUIT}) * 0.8 + vec3(${IVOIRE}) * 0.032 * uHalo * flaque;
    gl_FragColor = vec4(c, 1.0);
  }
`;

const fragmentLettres = /* glsl */ `
  ${tache}
  uniform sampler2D uLettres;
  uniform float uVisible;
  varying vec3 vMonde;
  varying vec2 vUv;
  void main() {
    float a = texture2D(uLettres, vUv).a;
    // Au cœur de la tache, presque l'ivoire du titre HTML qui prendra le relais.
    float l = a * uVisible * tache(vMonde.xy) * 0.9;
    gl_FragColor = vec4(vec3(${IVOIRE}) * l, 1.0);
  }
`;

// Faisceau : un cône construit dans le vertex shader, de la source au mur.
const vertexFaisceau = /* glsl */ `
  uniform vec3 uSource;
  uniform vec3 uLumiere;
  varying float vLong;
  varying float vFace;
  void main() {
    float s = position.y + 0.5; // 0 à la source, 1 au mur
    vec3 cible = vec3(uLumiere.xy, 0.5);
    vec3 axe = normalize(cible - uSource);
    vec3 a = normalize(cross(axe, vec3(0.0, 0.0, 1.0)));
    vec3 b = cross(axe, a);
    vec2 cercle = normalize(position.xz);
    vec3 radial = a * cercle.x + b * cercle.y;
    // Le cône s'élargit avec la tache, sans devenir une colonne quand elle couvre tout le nom.
    float r = mix(3.0, min(uLumiere.z, 120.0) * 0.62, s);
    vec3 p = mix(uSource, cible, s) + radial * r;
    vec4 vue = viewMatrix * vec4(p, 1.0);
    vec3 n = normalize(mat3(viewMatrix) * radial);
    vFace = abs(dot(n, normalize(-vue.xyz)));
    vLong = s;
    gl_Position = projectionMatrix * vue;
  }
`;

const fragmentFaisceau = /* glsl */ `
  uniform float uIntensite;
  varying float vLong;
  varying float vFace;
  void main() {
    float bords = pow(vFace, 2.2);
    float le_long = smoothstep(0.0, 0.35, vLong) * (1.0 - smoothstep(0.88, 1.0, vLong) * 0.6);
    float a = uIntensite * 0.055 * bords * le_long;
    gl_FragColor = vec4(vec3(${IVOIRE}) * a, 1.0);
  }
`;

/**
 * Lettres GALINE dessinées dans la police du site, pour servir de masque.
 * Même approche que le titre HTML (`approche`, en em, lue sur sa feuille de
 * style). Renvoie aussi la largeur du mot, en pixels de la texture.
 */
async function texteGrave(THREE: typeof T, police: string, approcheEm: number) {
  const canvas = document.createElement('canvas');
  canvas.width = TEXTURE_PX;
  canvas.height = TEXTURE_PX / 4;
  const ctx = canvas.getContext('2d')!;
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
  const texture = new THREE.CanvasTexture(canvas);
  texture.generateMipmaps = true;
  texture.minFilter = THREE.LinearMipmapLinearFilter;
  return { texture, largeurPx: total };
}

export async function creerScene3D(
  canvas: HTMLCanvasElement,
  options: { police: string; approche: number },
  surPerte: () => void,
): Promise<Scene3D> {
  const THREE = await import('three');

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false, powerPreference: 'high-performance' });
  // #0c0b0a, le noir du site (couleur sRGB, convertie par Three.js à l'écriture).
  renderer.setClearColor(0x0c0b0a, 1);

  const { texture: lettres, largeurPx } = await texteGrave(THREE, options.police, options.approche);
  lettres.anisotropy = renderer.capabilities.getMaxAnisotropy();

  const camera = new THREE.PerspectiveCamera(FOV, 1, 1, 9000);
  const monde = new THREE.Scene();
  const uLumiere = { value: new THREE.Vector3(0, 0, 60) };
  const uHalo = { value: 0 };

  const materiaux: T.ShaderMaterial[] = [];
  const geometries: T.BufferGeometry[] = [];
  const ajouter = (geo: T.BufferGeometry, mat: T.ShaderMaterial, ordre: number) => {
    geometries.push(geo);
    materiaux.push(mat);
    const m = new THREE.Mesh(geo, mat);
    m.renderOrder = ordre;
    m.frustumCulled = false;
    monde.add(m);
    return m;
  };

  // Mur.
  const mur = ajouter(
    new THREE.PlaneGeometry(6000, 3200),
    new THREE.ShaderMaterial({ vertexShader: vertexMonde, fragmentShader: fragmentMur, uniforms: { uLumiere, uHalo } }),
    0,
  );
  mur.position.set(0, 300, 0);

  // Sol.
  const sol = ajouter(
    new THREE.PlaneGeometry(6000, 3000),
    new THREE.ShaderMaterial({ vertexShader: vertexMonde, fragmentShader: fragmentSol, uniforms: { uLumiere, uHalo } }),
    0,
  );
  sol.rotation.x = -Math.PI / 2;
  sol.position.set(0, -155, 1500);

  // Lettres gravées : une plaque de 5,6 m de large, le mot centré à l'origine.
  const uLettresVisibles = { value: 0 };
  const plaqueLettres = ajouter(
    new THREE.PlaneGeometry(PLAQUE_CM, PLAQUE_CM / 4),
    new THREE.ShaderMaterial({
      vertexShader: vertexMonde,
      fragmentShader: fragmentLettres,
      uniforms: { uLumiere, uLettres: { value: lettres }, uVisible: uLettresVisibles },
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    }),
    1,
  );
  plaqueLettres.position.set(0, 0, 0.2);

  // Faisceau.
  const uIntensite = { value: 0 };
  ajouter(
    new THREE.CylinderGeometry(1, 1, 1, 64, 24, true),
    new THREE.ShaderMaterial({
      vertexShader: vertexFaisceau,
      fragmentShader: fragmentFaisceau,
      uniforms: { uLumiere, uIntensite, uSource: { value: new THREE.Vector3(-560, 460, 420) } },
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
    }),
    2,
  );

  const perte = (e: Event) => {
    e.preventDefault();
    surPerte();
  };
  canvas.addEventListener('webglcontextlost', perte);

  let taille = { l: 0, h: 0, dpr: 0 };
  const cible = new THREE.Vector3();
  const decalage = new THREE.Vector3();

  return {
    motCm: (largeurPx * PLAQUE_CM) / TEXTURE_PX,
    dessiner(e, vue) {
      if (vue.l !== taille.l || vue.h !== taille.h || vue.dpr !== taille.dpr) {
        taille = { ...vue };
        renderer.setPixelRatio(vue.dpr);
        renderer.setSize(vue.l, vue.h, false);
        camera.aspect = vue.l / vue.h;
        camera.updateProjectionMatrix();
      }
      // La caméra de face vise le plan des lettres.
      const face = cameraDeFace(e.cadrage, CORPS_CM, vue, FOV);
      cible.set(face.x, face.y, 0.2);
      decalage
        .set(0, 0, face.z * e.orbite.recul)
        .applyAxisAngle(new THREE.Vector3(1, 0, 0), -e.orbite.tangage)
        .applyAxisAngle(new THREE.Vector3(0, 1, 0), e.orbite.lacet);
      camera.position.copy(cible).add(decalage);
      camera.lookAt(cible);
      camera.near = Math.max(0.5, face.z * 0.02);
      camera.updateProjectionMatrix();

      uLumiere.value.set(e.lumiere.x, e.lumiere.y, e.lumiere.rayon);
      uHalo.value = e.halo;
      uIntensite.value = e.faisceau;
      uLettresVisibles.value = e.lettres;
      renderer.render(monde, camera);
    },
    detruire() {
      canvas.removeEventListener('webglcontextlost', perte);
      lettres.dispose();
      materiaux.forEach((m) => m.dispose());
      geometries.forEach((g) => g.dispose());
      renderer.dispose();
    },
  };
}
