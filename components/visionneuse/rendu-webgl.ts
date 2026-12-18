import { COEUR, PENOMBRE, type Rendu, type Vue } from './rendu';

/** Vrai si le navigateur sait créer un contexte WebGL. */
export function webglDisponible() {
  try {
    const c = document.createElement('canvas');
    return Boolean(c.getContext('webgl2') ?? c.getContext('webgl'));
  } catch {
    return false;
  }
}

const vertex = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

// La texture est lue sans conversion d'espace colorimétrique et la couleur
// écrite telle quelle : un facteur 1 rend exactement les pixels de la photo.
const fragment = /* glsl */ `
  uniform sampler2D uPhoto;
  uniform vec2 uLumiere;   // centre du faisceau, pixels de l'écran (origine en bas à gauche)
  uniform float uRayon;    // pixels de l'écran
  uniform float uForce;    // 0 : lumière éteinte, 1 : allumée
  uniform float uPenombre;
  uniform float uCoeur;
  varying vec2 vUv;
  void main() {
    vec4 c = texture2D(uPhoto, vUv);
    float d = distance(gl_FragCoord.xy, uLumiere);
    float eclairage = 1.0 - smoothstep(uRayon * uCoeur, uRayon, d);
    float f = mix(1.0, mix(uPenombre, 1.0, eclairage), uForce);
    gl_FragColor = vec4(c.rgb * f, c.a);
  }
`;

/**
 * Rendu WebGL (Three.js) : la photographie est une plaque face à une caméra
 * orthographique. Zoomer, c'est approcher la caméra ; la lumière est calculée
 * par pixel. Aucune géométrie de relief : la photographie reste plane.
 */
export async function creerRenduWebgl(
  scene: HTMLElement,
  source: string,
  largeurPhoto: number,
  hauteurPhoto: number,
  /** Couleur du fond (sRGB), celle du mur de l'œuvre. */
  fond: number,
  surPerte: () => void,
): Promise<Rendu> {
  const THREE = await import('three');

  const canvas = document.createElement('canvas');
  Object.assign(canvas.style, { position: 'absolute', inset: '0', width: '100%', height: '100%' });
  scene.append(canvas);

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: false, powerPreference: 'high-performance' });
  renderer.setClearColor(fond, 1);

  const camera = new THREE.OrthographicCamera(0, 1, 0, -1, -10, 10);
  const monde = new THREE.Scene();

  const texture = await new THREE.TextureLoader().loadAsync(source);
  texture.colorSpace = THREE.NoColorSpace;
  texture.minFilter = THREE.LinearMipmapLinearFilter;
  texture.magFilter = THREE.LinearFilter;
  texture.anisotropy = renderer.capabilities.getMaxAnisotropy();
  texture.generateMipmaps = true;

  const materiau = new THREE.ShaderMaterial({
    vertexShader: vertex,
    fragmentShader: fragment,
    transparent: true,
    uniforms: {
      uPhoto: { value: texture },
      uLumiere: { value: new THREE.Vector2() },
      uRayon: { value: 1 },
      uForce: { value: 0 },
      uPenombre: { value: PENOMBRE },
      uCoeur: { value: COEUR },
    },
  });
  const plaque = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), materiau);
  monde.add(plaque);

  const perte = (e: Event) => {
    e.preventDefault();
    surPerte();
  };
  canvas.addEventListener('webglcontextlost', perte);

  let taille = { l: 0, h: 0, dpr: 0 };

  return {
    dessiner(v: Vue) {
      if (v.largeur !== taille.l || v.hauteur !== taille.h || v.dpr !== taille.dpr) {
        taille = { l: v.largeur, h: v.hauteur, dpr: v.dpr };
        renderer.setPixelRatio(v.dpr);
        renderer.setSize(v.largeur, v.hauteur, false);
        camera.right = v.largeur;
        camera.bottom = -v.hauteur;
        camera.updateProjectionMatrix();
      }
      const l = largeurPhoto * v.echelle;
      const h = hauteurPhoto * v.echelle;
      plaque.scale.set(l, h, 1);
      plaque.position.set(v.gauche + l / 2, -(v.haut + h / 2), 0);

      const u = materiau.uniforms;
      u.uLumiere!.value.set(v.lumiere.x * v.dpr, (v.hauteur - v.lumiere.y) * v.dpr);
      u.uRayon!.value = v.lumiere.rayon * v.dpr;
      u.uForce!.value = v.lumiere.force;
      renderer.render(monde, camera);
    },
    detruire() {
      canvas.removeEventListener('webglcontextlost', perte);
      texture.dispose();
      materiau.dispose();
      plaque.geometry.dispose();
      renderer.dispose();
      canvas.remove();
    },
  };
}
