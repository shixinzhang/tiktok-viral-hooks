import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {execFileSync} from 'node:child_process'
import {parseSrt, opening} from '../docs/timing.mjs'

const sample = readFileSync(new URL('opening.srt', import.meta.url), 'utf8')
test('browser sample and CLI agree on the exclusive cut and original end', () => {
  const html = readFileSync(new URL('../docs/index.html', import.meta.url), 'utf8')
  assert.equal(html.match(/<textarea[^>]*>([\s\S]*?)<\/textarea>/)[1], sample.trim())
  const expected = execFileSync('python3', ['tools/hook_window.py', 'tools/opening.srt'], {encoding:'utf8'})
  const cues = parseSrt('\ufeff'+sample.replaceAll('\n','\r\n'))
  const {hits, gap, crossing} = opening(cues, 3000)
  assert.equal(gap, 400)
  assert.equal(crossing, 1)
  assert.equal(hits.length, 2)
  for (const {start,end,caption} of hits) {
    const row = (start/1000).toFixed(3)+'–'+(end/1000).toFixed(3)+(end>3000?' [continues past 3s]':'')+'  '+caption
    assert.ok(expected.includes(row))
  }
  assert.equal(opening(cues,3100).hits.length,3)
  assert.equal(opening(cues,4200).crossing,1)
  assert.equal(opening(cues,400).hits.length,0)
})
test('sorts cues, permits multiline text, preserves literal markup', () => {
  const cues = parseSrt('00:00:01.200 --> 00:00:02,000\nhi\n\n1\n00:00:00,000 --> 00:00:01,000\n<b>x</b>\ny')
  assert.equal(cues[0].caption,'<b>x</b>\ny')
  assert.equal(opening(cues,1000).crossing,0)
})
test('malformed timing, empty cues and missing separators are rejected', () => {
  for(const invalid of ['1','00:00:00,999 --> 00:00:00,100\nx', '00:00:00,000 --> 00:00:00,900', sample.trim()+'\n'+sample]) {
    assert.throws(()=>parseSrt(invalid), /block/)
  }
  assert.deepEqual(parseSrt(' '), [])
})

test('Traditional Chinese example assigns an exact cut to the following scene', () => {
  const html = readFileSync('docs/zh-tw/index.html', 'utf8')
  const cues = parseSrt(html.match(/<textarea[^>]*>([\s\S]*?)<\/textarea>/)[1])
  const first = opening(cues, 3000)
  assert.equal(first.gap, 400)
  assert.equal(first.crossing, 1)
  assert.equal(first.hits[1].end - 3000, 1200)
  assert.equal(opening(cues, 4200).crossing, 0)
  assert.equal(opening(cues, 4200).hits.length, 2)
  assert.equal(opening(cues, 4201).hits.length, 3)
  assert.throws(() => parseSrt(sample.trim() + '\n\ninvalid'), error => error.block === 4)
})
test('both pages advertise the same translations and use the shared checker', () => {
  const base = 'https://shixinzhang.github.io/tiktok-viral-hooks/'
  for (const path of ['', 'zh-tw/']) {
    const html = readFileSync('docs/' + path + 'index.html', 'utf8')
    assert.ok(html.includes('rel="canonical" href="' + base + path + '"'))
    for (const lang of ['en','zh-Hant','x-default']) {
      const url = base + (lang === 'zh-Hant' ? 'zh-tw/' : '')
      assert.ok(html.includes('rel="alternate" hreflang="' + lang + '" href="' + url + '"'))
    }
    assert.match(html, /type="module" src="(?:\.\.\/)?screen\.js/)
    assert.ok(html.includes('utm_campaign=hook_window_' + (path ? 'zh_tw' : 'browser')))
  }
})

test('bilingual pairs remain on separate lines within the same cue', () => {
  for (const path of ['', 'zh-tw/']) {
    const html = readFileSync('docs/' + path + 'index.html', 'utf8')
    const example = html.match(/<template id="two-lines">([\s\S]*?)<\/template>/)[1]
    const cues = parseSrt(example.replaceAll('\n', '\r\n'))
    assert.equal(cues.length, 2)
    assert.deepEqual(cues[0].caption.split('\n'), ['¿Oyes eso?', path ? '聽到了嗎？' : 'Tu entends ça ?'])
    assert.equal(opening(cues, 3000).crossing, 1)
    assert.equal(opening(cues, 4200).crossing, 0)
    assert.ok(html.includes('id="bilingual"'))
    assert.ok(html.includes('/translate-tiktok?utm_source=github&amp;utm_medium=breakdown&amp;utm_campaign=hook_bilingual_' + (path ? 'zh_tw' : 'en')))
  }
})
