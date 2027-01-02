function ms(value) {
  const match = /^(\d{2,}):([0-5]\d):([0-5]\d)[,.](\d{3})$/.exec(value.trim())
  if (!match) return NaN
  const [, h, m, s, fraction] = match.map(Number)
  return ((h * 60 + m) * 60 + s) * 1000 + fraction
}

export function parseSrt(text) {
  if (!text.trim()) return []
  return text.trim().replace(/\r\n?/g, '\n').split(/\n[ \t]*\n+/).map((block, i) => {
    const lines = block.split('\n')
    if (/^\d+$/.test(lines[0].trim())) lines.shift()
    const times = (lines.shift() || '').split('-->').map(ms)
    const [start, end] = times
    const caption = lines.join('\n').trim()
    if (times.length !== 2 || !(start < end) || !Number.isSafeInteger(end) ||
        !caption || caption.includes('-->')) {
      const error = new Error('Check block ' + (i + 1) + '. Use increasing SRT times, caption text and a blank line between blocks.')
      error.block = i + 1
      throw error
    }
    return {start, end, caption}
  }).sort((a, b) => a.start - b.start)
}

export function opening(cues, cut) {
  const hits = cues.filter(c => c.start < cut)
  return {hits, gap: hits[0]?.start ?? cut, crossing: hits.filter(c => c.end > cut).length}
}
