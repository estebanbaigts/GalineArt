// Canvas — renders an artwork from `composition` + `palette` as layered gradients,
// adds painterly brush texture and silver-print grain. Each piece feels curated.
// To swap in real photos, pass `artwork.image` and we render <img> instead.

const compositions = {
  horizon: ([deep, mid, hi, glow]) => ({
    background: `
      radial-gradient(120% 80% at 50% 130%, ${deep} 0%, transparent 60%),
      radial-gradient(140% 70% at 50% 60%, ${hi}cc 0%, transparent 55%),
      radial-gradient(80% 30% at 50% 58%, ${glow} 0%, transparent 70%),
      linear-gradient(180deg, ${deep} 0%, ${mid} 45%, ${hi} 60%, ${mid} 75%, ${deep} 100%)`,
  }),
  'vertical-fields': ([deep, mid, hi, glow]) => ({
    background: `
      radial-gradient(80% 60% at 50% 30%, ${glow}55 0%, transparent 70%),
      linear-gradient(180deg, ${deep} 0%, ${deep} 22%, ${mid} 22%, ${mid} 62%, ${hi} 62%, ${hi} 100%)`,
  }),
  bloom: ([deep, mid, hi, glow]) => ({
    background: `radial-gradient(40% 40% at 50% 52%, ${glow} 0%, ${hi} 30%, ${mid} 60%, ${deep} 100%)`,
  }),
  aurora: ([deep, mid, hi, glow]) => ({
    background: `
      radial-gradient(50% 60% at 25% 40%, ${hi}cc 0%, transparent 60%),
      radial-gradient(45% 50% at 75% 65%, ${glow}aa 0%, transparent 60%),
      radial-gradient(70% 70% at 50% 100%, ${mid} 0%, transparent 65%),
      linear-gradient(180deg, ${deep} 0%, ${mid} 100%)`,
  }),
  strike: ([deep, mid, hi, glow]) => ({
    background: `linear-gradient(135deg, ${deep} 0%, ${deep} 38%, ${hi} 38%, ${hi} 42%, ${glow} 42%, ${glow} 46%, ${mid} 46%, ${deep} 100%)`,
  }),
  breath: ([deep, mid, hi, glow]) => ({
    background: `
      radial-gradient(120% 60% at 50% 110%, ${mid}88 0%, transparent 65%),
      radial-gradient(60% 40% at 30% 30%, ${glow} 0%, transparent 70%),
      linear-gradient(180deg, ${glow} 0%, ${hi} 100%)`,
  }),
  veil: ([deep, mid, hi, glow]) => ({
    background: `
      radial-gradient(70% 100% at 0% 50%, ${deep}aa 0%, transparent 60%),
      radial-gradient(70% 100% at 100% 50%, ${mid}88 0%, transparent 60%),
      linear-gradient(160deg, ${glow} 0%, ${hi} 100%)`,
  }),
  drift: ([deep, mid, hi, glow]) => ({
    background: `
      radial-gradient(80% 60% at 80% 30%, ${glow}88 0%, transparent 60%),
      radial-gradient(60% 80% at 10% 90%, ${deep} 0%, transparent 60%),
      linear-gradient(135deg, ${mid} 0%, ${hi} 100%)`,
  }),
}

export default function Canvas({ artwork, className = '', style }) {
  // Real-photo path
  if (artwork.image) {
    return (
      <div className={`relative overflow-hidden ${className}`} style={style}>
        <img
          src={artwork.image}
          alt={artwork.title}
          className="h-full w-full object-cover"
          draggable={false}
        />
        <div
          className="pointer-events-none absolute inset-0"
          style={{ background: 'radial-gradient(120% 100% at 50% 50%, transparent 60%, rgba(0,0,0,0.18) 100%)' }}
        />
      </div>
    )
  }

  const layers = compositions[artwork.composition]?.(artwork.palette) || {
    background: artwork.palette?.[0] || '#000',
  }

  const brushTexture = {
    backgroundImage: `url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='400' height='400'><filter id='b'><feTurbulence baseFrequency='0.012 0.06' numOctaves='2' seed='${artwork.id}'/><feColorMatrix values='0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 0.4 0'/></filter><rect width='100%' height='100%' filter='url(%23b)'/></svg>")`,
    backgroundSize: 'cover',
    mixBlendMode: 'overlay',
    opacity: 0.6,
  }

  const grain = {
    backgroundImage: `url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='200' height='200'><filter id='g'><feTurbulence type='fractalNoise' baseFrequency='1.4' numOctaves='2' stitchTiles='stitch'/></filter><rect width='100%' height='100%' filter='url(%23g)' opacity='0.65'/></svg>")`,
    mixBlendMode: 'multiply',
    opacity: 0.18,
  }

  return (
    <div
      className={`relative select-none overflow-hidden ${className}`}
      style={style}
      aria-label={`Œuvre — ${artwork.title}`}
      role="img"
    >
      <div className="absolute inset-0" style={layers} />
      <div className="absolute inset-0 pointer-events-none" style={brushTexture} />
      <div className="absolute inset-0 pointer-events-none" style={grain} />
      <div
        className="absolute inset-0 pointer-events-none"
        style={{ background: 'radial-gradient(120% 100% at 50% 50%, transparent 60%, rgba(0,0,0,0.18) 100%)' }}
      />
    </div>
  )
}
