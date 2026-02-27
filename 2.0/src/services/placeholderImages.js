export function generateCardImage(emoji) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
    <text x="60" y="64" text-anchor="middle" dominant-baseline="central" font-size="64">${emoji}</text>
  </svg>`
  return `data:image/svg+xml,${encodeURIComponent(svg)}`
}

export function generateSurpriseImage(emoji, rarity) {
  const colors = {
    common: ['#E8DFD3', '#C9B896'],
    rare: ['#C19A6B', '#B8860B'],
    legendary: ['#B8860B', '#8B6508'],
  }
  const [c1, c2] = colors[rarity] || colors.common
  const borderColor = rarity === 'legendary' ? '#D4AB34' : rarity === 'rare' ? '#C19A6B' : '#D4B896'
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200">
    <defs>
      <radialGradient id="bg" cx="50%" cy="40%" r="65%">
        <stop offset="0%" stop-color="${c1}"/>
        <stop offset="100%" stop-color="${c2}"/>
      </radialGradient>
    </defs>
    <rect width="200" height="200" fill="url(#bg)" rx="16"/>
    <rect x="4" y="4" width="192" height="192" fill="none" stroke="${borderColor}" stroke-width="2" rx="14" opacity="0.5"/>
    <text x="100" y="90" text-anchor="middle" dominant-baseline="central" font-size="64">${emoji}</text>
  </svg>`
  return `data:image/svg+xml,${encodeURIComponent(svg)}`
}
