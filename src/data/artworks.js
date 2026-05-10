// Catalog. Each piece has a `composition` + `palette` rendered by <Canvas />.
// Drop in real photos later by adding `image: '/img/xxx.jpg'` and reading it
// in <Canvas />.

export const series = {
  lumieres: {
    slug: 'lumieres',
    title: 'Lumières',
    blurb: "Études sur la lumière dorée — l'instant suspendu entre le soir et la nuit.",
  },
  silences: {
    slug: 'silences',
    title: 'Silences',
    blurb: 'Compositions monochromes — la matière, la respiration, le vide.',
  },
  floraisons: {
    slug: 'floraisons',
    title: 'Floraisons',
    blurb: "Variations rosées — fragilité et persistance d'un geste.",
  },
}

export const seriesList = Object.values(series)

export const artworks = [
  {
    id: 1, slug: 'horizon-doree', title: 'Horizon dorée', year: 2024,
    series: 'lumieres', technique: 'Huile et pigments sur toile de lin',
    dimensions: { w: 120, h: 90 }, price: 3200, inStock: true,
    description: "Une ligne dorée traverse la toile à hauteur de regard — c'est l'horizon, mais c'est aussi un seuil. Ce qui reste après que la lumière s'est retirée.",
    composition: 'horizon',
    palette: ['#1c160e', '#5a3f1f', '#c2914a', '#f3e2bf'],
  },
  {
    id: 2, slug: 'vespers', title: 'Vespers', year: 2024,
    series: 'lumieres', technique: 'Huile sur toile',
    dimensions: { w: 80, h: 100 }, price: 2400, inStock: true,
    description: "Le moment où le jour bascule. Trois plans superposés — la terre, l'air, le souvenir.",
    composition: 'vertical-fields',
    palette: ['#2a1f15', '#6e4e2c', '#d8b378', '#f1e6cf'],
  },
  {
    id: 3, slug: 'soleil-tardif', title: 'Soleil tardif', year: 2025,
    series: 'lumieres', technique: 'Huile et feuille d\'or sur toile',
    dimensions: { w: 100, h: 100 }, price: 3800, inStock: true,
    description: "Carré parfait, lumière imparfaite. Un soleil bas s'attarde au centre de la toile, refusant de partir.",
    composition: 'bloom',
    palette: ['#13100a', '#4a2f10', '#c2914a', '#f6dca5'],
  },
  {
    id: 4, slug: 'aurora-basse', title: 'Aurora basse', year: 2025,
    series: 'lumieres', technique: 'Huile sur toile',
    dimensions: { w: 140, h: 100 }, price: 4600, inStock: true,
    description: "Format panoramique. Un dégradé qui ne semble jamais s'achever — c'est volontaire. Une aurore qui n'arrivera pas au matin.",
    composition: 'aurora',
    palette: ['#1a1610', '#4d3722', '#a47a44', '#e8c688'],
  },
  {
    id: 5, slug: 'fragment-dor', title: "Fragment d'or", year: 2024,
    series: 'lumieres', technique: 'Huile sur papier marouflé',
    dimensions: { w: 50, h: 60 }, price: 1400, inStock: false,
    description: "Étude de petit format. Précieuse comme un objet, brûlante comme une braise.",
    composition: 'strike',
    palette: ['#0d0a07', '#3b270e', '#c2914a', '#f1d99c'],
  },
  {
    id: 6, slug: 'silence-i', title: 'Silence I', year: 2025,
    series: 'silences', technique: 'Huile et cire sur toile',
    dimensions: { w: 100, h: 120 }, price: 3400, inStock: true,
    description: "La toile presque vide n'est jamais vide. C'est ce que cherche cette série : ce qui se trame dans le presque-rien.",
    composition: 'breath',
    palette: ['#0e0d0b', '#3a3833', '#9a958c', '#e9e5dd'],
  },
  {
    id: 7, slug: 'silence-ii', title: 'Silence II', year: 2025,
    series: 'silences', technique: 'Huile sur toile',
    dimensions: { w: 80, h: 80 }, price: 2200, inStock: true,
    description: "Carré sourd. Le geste s'est arrêté juste avant de devenir bavard.",
    composition: 'veil',
    palette: ['#15140f', '#4b4842', '#a8a39a', '#efece5'],
  },
  {
    id: 8, slug: 'cendres', title: 'Cendres', year: 2024,
    series: 'silences', technique: 'Huile, charbon et pigments sur toile',
    dimensions: { w: 120, h: 80 }, price: 2900, inStock: true,
    description: "La trace après le feu. Cette pièce porte les marques d'un brûlage contrôlé, recouvert de glacis.",
    composition: 'drift',
    palette: ['#070705', '#2a261f', '#6c655b', '#c5beb1'],
  },
  {
    id: 9, slug: 'chambre-claire', title: 'Chambre claire', year: 2025,
    series: 'silences', technique: 'Huile sur toile',
    dimensions: { w: 90, h: 110 }, price: 2700, inStock: false,
    description: "En hommage à Roland Barthes. Une chambre photographique, mais sans image — seulement la lumière qui s'y attarde.",
    composition: 'vertical-fields',
    palette: ['#1a1814', '#5e5a52', '#bfb9ad', '#f6f2e9'],
  },
  {
    id: 10, slug: 'floraison-rose', title: 'Floraison rose', year: 2025,
    series: 'floraisons', technique: 'Huile sur toile',
    dimensions: { w: 100, h: 80 }, price: 2600, inStock: true,
    description: "Ouverture de la série Floraisons. Le rose y est traité comme une vibration plutôt que comme une couleur.",
    composition: 'bloom',
    palette: ['#1d1418', '#6f3a45', '#d99aa3', '#f7e3df'],
  },
  {
    id: 11, slug: 'persistance', title: 'Persistance', year: 2024,
    series: 'floraisons', technique: 'Huile et glacis sur toile',
    dimensions: { w: 80, h: 100 }, price: 2300, inStock: true,
    description: "Ce qui ne veut pas s'effacer. Le pigment a été appliqué et essuyé, appliqué et essuyé — pendant trois mois.",
    composition: 'aurora',
    palette: ['#1a1316', '#5d3036', '#c98590', '#f3dcd8'],
  },
  {
    id: 12, slug: 'jardin-tard', title: 'Jardin tard', year: 2025,
    series: 'floraisons', technique: 'Huile sur toile',
    dimensions: { w: 120, h: 100 }, price: 3500, inStock: true,
    description: "Le jardin que l'on regarde quand il est presque l'heure de rentrer. Tout y est encore, mais déjà différent.",
    composition: 'horizon',
    palette: ['#15110f', '#4f3a3a', '#b87880', '#f0d9d5'],
  },
]

export const getArtworkBySlug = (slug) => artworks.find((a) => a.slug === slug)
export const relatedArtworks = (slug, max = 3) => {
  const c = getArtworkBySlug(slug)
  if (!c) return []
  return artworks.filter((a) => a.slug !== slug && a.series === c.series).slice(0, max)
}
