import type * as T from 'three';
import { bruit3D } from '@/components/scenes/entree/scene-3d';
import { EPAISSEUR, HAUTEUR, LARGEUR, PORTE, PROFONDEUR, RAIL, type Place, type Vec3 } from './plan';

/**
 * Rendu de la salle d'exposition (Three.js), chargé à la demande.
 *
 * La salle (murs de plâtre clair, sol de béton ciré, plafond sombre, rail et
 * projecteurs) est éclairée par le calcul : chaque projecteur vise son
 * œuvre, sa lumière forme une tache sur le mur, l'ombre portée de la toile
 * se dessine dessous, le sol reflète un peu les murs.
 *
 * Les photographies, elles, ne sont jamais éclairées par la salle : ce sont
 * des plaques à leur taille réelle, dont la couleur est écrite telle quelle
 * (texture lue sans conversion, facteur 1 = pixels de la photo). Éteinte,
 * une œuvre est seulement assombrie ; la lumière la découvre en la
 * traversant (uRevele), comme sur le reste du site.
 */

export type Pose = {
  /** Position de l'œil (cm). */
  x: number;
  y: number;
  z: number;
  /** Rotation autour de la verticale (0 : regard vers le fond) et inclinaison (rad). */
  lacet: number;
  tangage: number;
};

export type EtatSalle = {
  pose: Pose;
  /** Champ vertical (rad). */
  champ: number;
  /** Décalage du centre de l'image (px), pour laisser la place au cartel. */
  decalageX: number;
  decalageY: number;
  /** Lumière d'ambiance de la salle (0 : noire). */
  ambiance: number;
  /** Par œuvre : projecteur (0 à 1) et lumière qui traverse la photographie (0 à 1). */
  projecteurs: Float32Array;
  reveles: Float32Array;
};

export type Ecran = { l: number; h: number; dpr: number };

/** Rectangle d'une œuvre à l'écran (px CSS), ou null hors de vue. */
export type Cadre = { x: number; y: number; l: number; h: number } | null;

export type Salle = {
  dessiner(etat: EtatSalle, ecran: Ecran): void;
  /** Où se trouve l'œuvre i à l'écran, d'après le dernier dessin. */
  cadre(i: number): Cadre;
  /** Point du sol ou du mur visé depuis un point de l'écran (px CSS). */
  viser(x: number, y: number): { point: Vec3; normale: Vec3 } | null;
  /** Remplace la photographie de l'œuvre i par une version plus fine. */
  affiner(i: number, source: string): Promise<void>;
  /** Vrai quand la photographie de l'œuvre i est prête. */
  prete(i: number): boolean;
  detruire(): void;
};

const PRES = 5;
const LOIN = 4000;
/** Couleur de la lampe (blanc chaud), multipliée par l'éclairement. */
const LAMPE = [1.0, 0.9, 0.76] as const;

const vertexSalle = /* glsl */ `
  varying vec3 vP;
  varying vec3 vN;
  void main() {
    vec4 w = modelMatrix * vec4(position, 1.0);
    vP = w.xyz;
    vN = normalize(mat3(modelMatrix) * normal);
    gl_Position = projectionMatrix * viewMatrix * w;
  }
`;

const fragmentSalle = (n: number) => /* glsl */ `
  precision highp float;
  precision highp sampler3D;
  #define N ${n}
  #define EPAISSEUR ${EPAISSEUR.toFixed(1)}

  uniform vec3 uSpotPos[N];
  uniform vec3 uSpotDir[N];
  uniform vec2 uCone[N];
  uniform float uForce[N];
  uniform vec3 uOeuvreC[N];
  uniform vec3 uOeuvreN[N];
  uniform vec3 uOeuvreT[N];   // demi-largeur, demi-hauteur, rond (1) ou non (0)
  uniform float uAmbiance;
  uniform int uType;          // 0 mur, 1 sol, 2 plafond
  uniform vec3 uCam;
  uniform vec2 uDemi;         // demi-largeur et demi-profondeur de la salle
  uniform float uHauteur;
  uniform float uReflet;
  uniform sampler3D uBruit;
  uniform vec3 uLampe;

  varying vec3 vP;
  varying vec3 vN;

  float sdBoite(vec2 p, vec2 b) {
    vec2 d = abs(p) - b;
    return length(max(d, 0.0)) + min(max(d.x, d.y), 0.0);
  }
  float forme(int i, vec2 q) {
    vec3 t = uOeuvreT[i];
    return t.z > 0.5 ? length(q) - t.x : sdBoite(q, t.xy);
  }
  // Droite de qui fait face au mur de normale n : cross(Y, n).
  vec3 droiteDe(vec3 n) { return vec3(n.z, 0.0, -n.x); }
  vec2 local(int i, vec3 p) {
    vec3 q = p - uOeuvreC[i];
    return vec2(dot(q, droiteDe(uOeuvreN[i])), q.y);
  }
  float bruit(vec3 p) { return texture(uBruit, p).r; }

  // Éclairement des projecteurs en p (normale n). Chaque projecteur est
  // réglé pour donner 1 au centre de son œuvre.
  float eclairement(vec3 p, vec3 n, bool ombres) {
    float e = 0.0;
    for (int i = 0; i < N; i++) {
      if (uForce[i] <= 0.0) continue;
      vec3 L = uSpotPos[i] - p;
      float d2 = dot(L, L);
      vec3 l = L * inversesqrt(d2);
      float ndl = dot(n, l);
      if (ndl <= 0.0) continue;
      float cone = smoothstep(uCone[i].x, uCone[i].y, dot(-l, uSpotDir[i]));
      if (cone <= 0.0) continue;
      float o = 1.0;
      if (ombres) {
        // Ombre portée de la toile sur son mur : le rayon vers la lampe
        // traverse-t-il la toile (posée à EPAISSEUR du mur) ?
        vec3 nw = uOeuvreN[i];
        float hp = dot(p - uOeuvreC[i], nw);
        if (dot(n, nw) > 0.99 && hp < 0.0 && hp > -2.0 * EPAISSEUR) {
          vec3 q = p + L * (-hp / dot(L, nw));
          float sd = forme(i, local(i, q));
          o = mix(0.1, 1.0, smoothstep(-0.8, 2.2, sd));
        }
      }
      e += uForce[i] * cone * ndl / d2 * o;
    }
    return e;
  }

  vec3 albedoMur(vec3 p) {
    float g = bruit(p * 0.011) * 0.6 + bruit(p * 0.09) * 0.4;
    return vec3(0.79, 0.765, 0.72) * (0.955 + 0.09 * g);
  }

  // Ombre douce des angles et des jonctions (occlusion ambiante dessinée).
  float occlusion(vec3 p, vec3 n) {
    float dx = uDemi.x - abs(p.x);
    float dz = uDemi.y - abs(p.z);
    float ao = 1.0;
    if (uType == 0) {
      ao *= 1.0 - 0.42 * exp(-p.y / 16.0);
      ao *= 1.0 - 0.3 * exp(-(uHauteur - p.y) / 24.0);
      float coin = abs(n.x) > 0.5 ? dz : dx;
      ao *= 1.0 - 0.34 * exp(-coin / 30.0);
      // Contact des toiles avec le mur.
      for (int i = 0; i < N; i++) {
        if (dot(n, uOeuvreN[i]) < 0.99) continue;
        float hp = dot(p - uOeuvreC[i], uOeuvreN[i]);
        if (hp > 0.0 || hp < -2.0 * EPAISSEUR) continue;
        float sd = forme(i, local(i, p));
        ao *= 1.0 - 0.3 * exp(-max(sd, 0.0) / 2.2);
      }
    } else if (uType == 1) {
      ao *= 1.0 - 0.45 * exp(-min(dx, dz) / 18.0);
      ao *= 1.0 - 0.25 * exp(-max(dx, dz) / 40.0);
    } else {
      ao *= 1.0 - 0.4 * exp(-min(dx, dz) / 30.0);
    }
    return ao;
  }

  float aleatoire(vec2 c) { return fract(sin(dot(c, vec2(12.9898, 78.233))) * 43758.5453); }

  void main() {
    vec3 p = vP;
    vec3 n = normalize(vN);
    vec3 albedo;
    if (uType == 0) albedo = albedoMur(p);
    else if (uType == 1) {
      float m = bruit(p * 0.004) * 0.65 + bruit(p * 0.03) * 0.25 + bruit(p * 0.2) * 0.1;
      albedo = vec3(0.09, 0.084, 0.077) * (0.72 + 0.56 * m);
    } else albedo = vec3(0.03, 0.028, 0.026);

    float ao = occlusion(p, n);
    // Ambiance : un peu plus claire en bas des murs (le sol renvoie la lumière).
    float amb = uAmbiance * (uType == 0 ? mix(1.06, 0.8, clamp(p.y / uHauteur, 0.0, 1.0)) : 1.0);
    vec3 col = albedo * (amb * ao + uLampe * eclairement(p, n, uType == 0) * sqrt(ao));

    // Sol ciré : il reflète les murs, de plus en plus en lumière rasante.
    if (uType == 1 && uReflet > 0.0) {
      vec3 v = normalize(p - uCam);
      vec3 r = reflect(v, vec3(0.0, 1.0, 0.0));
      float tx = (sign(r.x) * uDemi.x - p.x) / (abs(r.x) < 1e-4 ? 1e-4 * sign(r.x + 1e-9) : r.x);
      float tz = (sign(r.z) * uDemi.y - p.z) / (abs(r.z) < 1e-4 ? 1e-4 * sign(r.z + 1e-9) : r.z);
      float t = min(tx, tz);
      vec3 w = p + r * t;
      if (w.y < uHauteur) {
        vec3 nw = tx < tz ? vec3(-sign(r.x), 0.0, 0.0) : vec3(0.0, 0.0, -sign(r.z));
        vec3 lw = albedoMur(w) * (uAmbiance + uLampe * eclairement(w, nw, false));
        // Les toiles, plus sombres que le mur, s'y devinent, floues comme
        // dans un béton ciré (le flou grandit avec la distance).
        float flouToile = 3.0 + t * 0.05;
        for (int i = 0; i < N; i++) {
          if (dot(nw, uOeuvreN[i]) < 0.99) continue;
          lw *= mix(0.55, 1.0, smoothstep(-flouToile, flouToile, forme(i, local(i, w))));
        }
        float fresnel = 0.04 + 0.96 * pow(1.0 - max(-v.y, 0.0), 5.0);
        float flou = 0.75 + 0.5 * bruit(p * 0.05);
        col += lw * fresnel * uReflet * flou * exp(-t / 900.0) * ao;
      }
    }

    // Exposition douce, puis sRGB, puis un grain pour éviter les paliers.
    col = 1.0 - exp(-col * 1.35);
    col = pow(col, vec3(1.0 / 2.2));
    col += (aleatoire(gl_FragCoord.xy) - 0.5) / 255.0;
    gl_FragColor = vec4(col, 1.0);
  }
`;

const vertexOeuvre = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

// Couleur écrite telle quelle (texture sans conversion, alpha prémultiplié) :
// à uRevele = 1, chaque pixel est celui de la photographie.
const fragmentOeuvre = /* glsl */ `
  uniform sampler2D uPhoto;
  uniform float uRevele;
  varying vec2 vUv;
  void main() {
    vec4 c = texture2D(uPhoto, vUv);
    // La lumière entre par le haut, à gauche, et traverse la toile.
    float d = vUv.x * 0.45 + (1.0 - vUv.y) * 0.55;
    float f = mix(0.07, 1.0, smoothstep(0.0, 0.3, uRevele * 1.3 - d));
    gl_FragColor = vec4(c.rgb * f, c.a);
  }
`;

async function chargerImage(source: string) {
  const image = new Image();
  image.decoding = 'async';
  image.src = source;
  await image.decode();
  return image;
}

export async function creerSalle(
  canvas: HTMLCanvasElement,
  places: Place[],
  sources: string[],
  surPerte: () => void,
  surPhoto: (i: number) => void,
): Promise<Salle> {
  const THREE = await import('three');
  const N = places.length;

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false, powerPreference: 'high-performance' });
  renderer.setClearColor(0x0c0b0a, 1);
  const anisotropie = renderer.capabilities.getMaxAnisotropy();

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(50, 1, PRES, LOIN);
  camera.rotation.order = 'YXZ';

  // Projecteurs : sur le rail, à RAIL.recul du mur, chacun visant le centre de son œuvre.
  const spots = places.map((p) => {
    const [cx, cy, cz] = p.centre;
    const [nx, , nz] = p.normale;
    const recul = RAIL.recul - EPAISSEUR;
    const pos = new THREE.Vector3(cx + nx * recul, RAIL.hauteur, cz + nz * recul);
    const cible = new THREE.Vector3(cx, cy, cz);
    const vers = cible.clone().sub(pos);
    const distance = vers.length();
    const dir = vers.normalize();
    // Le cône couvre l'œuvre et une marge de mur autour d'elle.
    const rayon = 0.5 * Math.hypot(p.l, p.h) + 32;
    const demiAngle = Math.atan(rayon / distance);
    const ext = Math.cos(demiAngle * 1.18);
    const int = Math.cos(demiAngle * 0.42);
    // Éclairement 1 au centre de l'œuvre : intensité = d² / cos(incidence).
    const incidence = -dir.dot(new THREE.Vector3(nx, 0, nz));
    return { pos, dir, cone: new THREE.Vector2(ext, int), norme: (distance * distance) / Math.max(incidence, 0.1) };
  });

  const uniformsPartages = {
    uSpotPos: { value: spots.map((s) => s.pos) },
    uSpotDir: { value: spots.map((s) => s.dir) },
    uCone: { value: spots.map((s) => s.cone) },
    uForce: { value: new Array<number>(N).fill(0) },
    uOeuvreC: { value: places.map((p) => new THREE.Vector3(...p.centre)) },
    uOeuvreN: { value: places.map((p) => new THREE.Vector3(...p.normale)) },
    uOeuvreT: { value: places.map((p) => new THREE.Vector3(p.l / 2, p.h / 2, p.rond ? 1 : 0)) },
    uAmbiance: { value: 0 },
    uCam: { value: new THREE.Vector3() },
    uDemi: { value: new THREE.Vector2(LARGEUR / 2, PROFONDEUR / 2) },
    uHauteur: { value: HAUTEUR },
    uReflet: { value: 0.4 },
    uBruit: { value: bruit3D(THREE) },
    uLampe: { value: new THREE.Vector3(...LAMPE) },
  };
  const materiaux = [0, 1, 2].map(
    (type) =>
      new THREE.ShaderMaterial({
        vertexShader: vertexSalle,
        fragmentShader: fragmentSalle(N),
        uniforms: { ...uniformsPartages, uType: { value: type } },
      }),
  );
  const [matMur, matSol, matPlafond] = materiaux as [T.ShaderMaterial, T.ShaderMaterial, T.ShaderMaterial];

  const geometries: T.BufferGeometry[] = [];
  const plaque = (l: number, h: number, mat: T.Material, pos: Vec3, rotY: number, rotX = 0) => {
    const g = new THREE.PlaneGeometry(l, h);
    geometries.push(g);
    const m = new THREE.Mesh(g, mat);
    m.position.set(...pos);
    m.rotation.order = 'YXZ';
    m.rotation.set(rotX, rotY, 0);
    scene.add(m);
    return m;
  };
  const W = LARGEUR / 2;
  const D = PROFONDEUR / 2;
  plaque(LARGEUR, PROFONDEUR, matSol, [0, 0, 0], 0, -Math.PI / 2);
  plaque(LARGEUR, PROFONDEUR, matPlafond, [0, HAUTEUR, 0], 0, Math.PI / 2);
  plaque(PROFONDEUR, HAUTEUR, matMur, [-W, HAUTEUR / 2, 0], Math.PI / 2);
  plaque(PROFONDEUR, HAUTEUR, matMur, [W, HAUTEUR / 2, 0], -Math.PI / 2);
  plaque(LARGEUR, HAUTEUR, matMur, [0, HAUTEUR / 2, -D], 0);
  // Mur d'entrée, autour de la porte.
  const cote = W - PORTE.largeur / 2;
  plaque(cote, HAUTEUR, matMur, [W - cote / 2, HAUTEUR / 2, D], Math.PI);
  plaque(cote, HAUTEUR, matMur, [-W + cote / 2, HAUTEUR / 2, D], Math.PI);
  plaque(PORTE.largeur, HAUTEUR - PORTE.hauteur, matMur, [0, (HAUTEUR + PORTE.hauteur) / 2, D], Math.PI);

  // Rail (un cadre à RAIL.recul des murs) et projecteurs, en noir mat.
  const noir = new THREE.MeshBasicMaterial({ color: 0x141312 });
  const noirClair = new THREE.MeshBasicMaterial({ color: 0x22201d });
  const barre = (l: number, pos: Vec3, rotY: number) => {
    const g = new THREE.BoxGeometry(l, 3.2, 3.2);
    geometries.push(g);
    const m = new THREE.Mesh(g, noir);
    m.position.set(...pos);
    m.rotation.y = rotY;
    scene.add(m);
  };
  const yRail = HAUTEUR - 5;
  const rx = W - RAIL.recul;
  const rz = D - RAIL.recul;
  barre(2 * rx, [0, yRail, -rz], 0);
  barre(2 * rx, [0, yRail, rz], 0);
  barre(2 * rz, [-rx, yRail, 0], Math.PI / 2);
  barre(2 * rz, [rx, yRail, 0], Math.PI / 2);

  const corps = new THREE.CylinderGeometry(5.2, 4.4, 17, 20, 1, false);
  corps.rotateX(Math.PI / 2); // axe le long de z
  const tige = new THREE.CylinderGeometry(0.9, 0.9, yRail - RAIL.hauteur, 8);
  const disque = new THREE.CircleGeometry(4.1, 24);
  geometries.push(corps, tige, disque);
  const lentilles = spots.map((s) => {
    const t = new THREE.Mesh(tige, noir);
    t.position.set(s.pos.x, (yRail + RAIL.hauteur) / 2, s.pos.z);
    scene.add(t);
    const c = new THREE.Mesh(corps, noirClair);
    c.position.copy(s.pos);
    c.lookAt(s.pos.clone().add(s.dir));
    scene.add(c);
    const lentille = new THREE.Mesh(disque, new THREE.MeshBasicMaterial({ color: 0x1a1816 }));
    lentille.position.copy(s.pos.clone().addScaledVector(s.dir, 8.6));
    lentille.lookAt(lentille.position.clone().add(s.dir));
    scene.add(lentille);
    return lentille.material as T.MeshBasicMaterial;
  });

  // Les œuvres : une plaque par photographie, à sa taille réelle.
  const vide = new THREE.DataTexture(new Uint8Array([0, 0, 0, 0]), 1, 1);
  vide.needsUpdate = true;
  const textures: (T.Texture | null)[] = new Array(N).fill(null);
  const oeuvres = places.map((p) => {
    const mat = new THREE.ShaderMaterial({
      vertexShader: vertexOeuvre,
      fragmentShader: fragmentOeuvre,
      uniforms: { uPhoto: { value: vide }, uRevele: { value: 0 } },
      transparent: true,
      premultipliedAlpha: true,
      depthWrite: false,
    });
    const m = plaque(p.l, p.h, mat, p.centre, Math.atan2(p.normale[0], p.normale[2]));
    m.visible = false;
    m.renderOrder = 1;
    return m;
  });

  const texture = (image: HTMLImageElement) => {
    const t = new THREE.Texture(image);
    t.colorSpace = THREE.NoColorSpace;
    t.premultiplyAlpha = true;
    t.generateMipmaps = true;
    t.minFilter = THREE.LinearMipmapLinearFilter;
    t.magFilter = THREE.LinearFilter;
    t.anisotropy = anisotropie;
    t.needsUpdate = true;
    return t;
  };
  let detruit = false;
  const poser = (i: number, image: HTMLImageElement) => {
    if (detruit) return;
    textures[i]?.dispose();
    const t = texture(image);
    textures[i] = t;
    const m = oeuvres[i]!;
    (m.material as T.ShaderMaterial).uniforms.uPhoto!.value = t;
    m.visible = true;
  };
  sources.forEach((source, i) => {
    void chargerImage(source)
      .then((image) => {
        poser(i, image);
        surPhoto(i);
      })
      .catch(() => {});
  });

  const perte = (e: Event) => {
    e.preventDefault();
    surPerte();
  };
  canvas.addEventListener('webglcontextlost', perte);

  let ecranCourant: Ecran = { l: 0, h: 0, dpr: 0 };
  const coin = new THREE.Vector3();
  const versCam = new THREE.Vector3();
  const rayon = new THREE.Raycaster();

  return {
    dessiner(etat, ecran) {
      if (ecran.l !== ecranCourant.l || ecran.h !== ecranCourant.h || ecran.dpr !== ecranCourant.dpr) {
        ecranCourant = { ...ecran };
        renderer.setPixelRatio(ecran.dpr);
        renderer.setSize(ecran.l, ecran.h, false);
      }
      const { pose } = etat;
      camera.position.set(pose.x, pose.y, pose.z);
      camera.rotation.set(pose.tangage, pose.lacet, 0);
      camera.updateMatrixWorld();
      // Projection décentrée : l'axe de la caméra (l'œuvre regardée de face)
      // se déplace de `decalageX`, `decalageY` px sans incliner le regard.
      const haut = PRES * Math.tan(etat.champ / 2);
      const demiL = (haut * ecran.l) / ecran.h;
      const dx = (etat.decalageX / ecran.l) * 2 * demiL;
      const dy = (etat.decalageY / ecran.h) * 2 * haut;
      camera.projectionMatrix.makePerspective(-demiL - dx, demiL - dx, haut + dy, -haut + dy, PRES, LOIN);
      camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();

      const u = uniformsPartages;
      for (let i = 0; i < N; i++) {
        const f = etat.projecteurs[i]!;
        u.uForce.value[i] = f * spots[i]!.norme;
        const lum = 0.1 + 0.9 * f;
        lentilles[i]!.color.setRGB(0.1 + 0.9 * lum * f, 0.095 + 0.85 * lum * f, 0.09 + 0.72 * lum * f);
        (oeuvres[i]!.material as T.ShaderMaterial).uniforms.uRevele!.value = etat.reveles[i]!;
      }
      u.uAmbiance.value = etat.ambiance;
      u.uCam.value.copy(camera.position);
      renderer.render(scene, camera);
    },
    cadre(i) {
      const p = places[i]!;
      const [nx, , nz] = p.normale;
      versCam.set(camera.position.x - p.centre[0], 0, camera.position.z - p.centre[2]);
      if (versCam.x * nx + versCam.z * nz <= 0) return null;
      const [dx, , dz] = p.droite;
      let x0 = Infinity;
      let y0 = Infinity;
      let x1 = -Infinity;
      let y1 = -Infinity;
      for (const [a, b] of [
        [-1, -1],
        [1, -1],
        [1, 1],
        [-1, 1],
      ] as const) {
        coin.set(p.centre[0] + (dx * a * p.l) / 2, p.centre[1] + (b * p.h) / 2, p.centre[2] + (dz * a * p.l) / 2);
        coin.applyMatrix4(camera.matrixWorldInverse);
        if (coin.z > -PRES) return null;
        coin.applyMatrix4(camera.projectionMatrix);
        const sx = ((coin.x + 1) / 2) * ecranCourant.l;
        const sy = ((1 - coin.y) / 2) * ecranCourant.h;
        x0 = Math.min(x0, sx);
        x1 = Math.max(x1, sx);
        y0 = Math.min(y0, sy);
        y1 = Math.max(y1, sy);
      }
      if (x1 < 0 || y1 < 0 || x0 > ecranCourant.l || y0 > ecranCourant.h) return null;
      return { x: x0, y: y0, l: x1 - x0, h: y1 - y0 };
    },
    viser(x, y) {
      if (!ecranCourant.l) return null;
      rayon.setFromCamera(new THREE.Vector2((x / ecranCourant.l) * 2 - 1, 1 - (y / ecranCourant.h) * 2), camera);
      const o = rayon.ray.origin;
      const d = rayon.ray.direction;
      // La salle est une boîte : le premier plan touché depuis l'intérieur.
      const candidats: { t: number; normale: Vec3 }[] = [];
      if (d.y < 0) candidats.push({ t: -o.y / d.y, normale: [0, 1, 0] });
      if (d.x !== 0) candidats.push({ t: ((d.x > 0 ? W : -W) - o.x) / d.x, normale: [d.x > 0 ? -1 : 1, 0, 0] });
      if (d.z !== 0) candidats.push({ t: ((d.z > 0 ? D : -D) - o.z) / d.z, normale: [0, 0, d.z > 0 ? -1 : 1] });
      const premier = candidats.filter((c) => c.t > 0).sort((a, b) => a.t - b.t)[0];
      if (!premier) return null;
      const point: Vec3 = [o.x + d.x * premier.t, o.y + d.y * premier.t, o.z + d.z * premier.t];
      if (point[1] > HAUTEUR) return null;
      return { point, normale: premier.normale };
    },
    async affiner(i, source) {
      const image = await chargerImage(source);
      poser(i, image);
    },
    prete: (i) => textures[i] !== null,
    detruire() {
      detruit = true;
      canvas.removeEventListener('webglcontextlost', perte);
      textures.forEach((t) => t?.dispose());
      vide.dispose();
      uniformsPartages.uBruit.value.dispose();
      geometries.forEach((g) => g.dispose());
      materiaux.forEach((m) => m.dispose());
      oeuvres.forEach((m) => (m.material as T.Material).dispose());
      lentilles.forEach((m) => m.dispose());
      noir.dispose();
      noirClair.dispose();
      renderer.dispose();
    },
  };
}
