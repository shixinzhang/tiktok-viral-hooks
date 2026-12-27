import {parseSrt, opening} from './timing.mjs'

const get = id => document.getElementById(id)
const area = get('srt'), file = get('file'), cut = get('cut')
const sample = area.value
let cues = [], error = '', revision = 0
const stamp = ms => (ms / 1000).toFixed(3)
const percent = ms => Math.min(ms, 6000) / 60 + '%'
function node(tag, content, className) {
  const el = document.createElement(tag)
  el.textContent = content
  el.className = className
  return el
}

function render() {
  const limit = Math.round(cut.valueAsNumber * 1000)
  get('duration').textContent = cut.value + (limit === 1000 ? ' second' : ' seconds')
  get('time').textContent = cut.valueAsNumber.toFixed(1) + ' s'
  cut.setAttribute('aria-valuetext', get('duration').textContent)
  const chart = get('timeline'), summary = get('summary')
  chart.replaceChildren()
  summary.classList.toggle('error', Boolean(error))
  if (!cues.length) {
    summary.textContent = error || 'Open a file, paste captions or use the sample.'
    return
  }
  const {hits, gap, crossing} = opening(cues, limit)
  for (const {start, end, caption} of hits.slice(0, 15)) {
    const track = node('div', '', 'track')
    const bar = node('div', '', 'bar')
    bar.style.left = percent(start)
    bar.style.width = percent(Math.min(end, limit) - start)
    track.append(bar)
    if (end > limit) {
      const tail = node('div', '', 'tail')
      tail.style.left = percent(limit)
      tail.style.width = percent(Math.min(end, 6000) - limit)
      track.append(tail)
    }
    const marker = node('div', '', 'marker')
    marker.style.left = percent(limit)
    track.append(marker)
    chart.append(track, node('div', stamp(start) + ' – ' + stamp(end) + ' s' +
      (end > limit ? '   /   crosses cut' : ''), 'stamp'), node('div', caption, 'caption'))
  }
  summary.textContent = hits.length
    ? 'First caption at ' + stamp(gap) + ' s · ' + hits.length +
      (hits.length === 1 ? ' cue' : ' cues') + ' · ' + crossing +
      (crossing === 1 ? ' crosses' : ' cross') + ' the cut.' +
      (hits.length > 15 ? ' Showing the first 15.' : '')
    : 'No captions before the cut. The first starts at ' + stamp(cues[0].start) + ' s.'
}

function update(message = '') {
  revision++
  error = message
  cues = []
  if (!error) {
    try { cues = parseSrt(area.value) }
    catch (e) { error = e.message }
  }
  area.setAttribute('aria-invalid', String(Boolean(error)))
  render()
}
area.addEventListener('input', () => update())
cut.addEventListener('input', render)
get('clear').onclick = () => { area.value = ''; update(); area.focus() }
get('load').onclick = () => { area.value = sample; cut.value = '3'; update() }
get('choose').onclick = () => file.click()
file.onchange = async () => {
  const selected = file.files[0]
  if (!selected) return
  file.value = ''
  const current = ++revision
  if (selected.size > 2000000) return update('Choose a subtitle file under 2 MB.')
  try {
    const text = new TextDecoder('utf-8', {fatal: true}).decode(await selected.arrayBuffer())
    if (current !== revision) return
    area.value = text
    update(text.trim() ? '' : 'This file is empty.')
  } catch {
    if (current === revision) update('Could not read the file. Save it as UTF-8 and try again.')
  }
}
update()
