// Illustrative, mutually exclusive paths. A click to WhatsApp counts only in wa.
// Columns match the calculator: BRL, leads, qualified buyers, viewings, sales.
(() => {
  const totalLeads = 12000
  // These reference volumes set relative weights and per-lead costs and rates.
  const baseline = {
    ig:      [64000, 3200, 640, 160, 24],
    wa:      [43200, 2400, 720, 216, 36],
    fb:      [25600, 1600, 320,  80, 12],
    search:  [58000, 2000, 640, 224, 44],
    yt:      [14400,  900, 135,  27,  3],
    display: [ 6000,  500,  75,  15,  1],
    tt:      [16800, 1400, 210,  42,  6],
    // Only direct and organic enquiries. Paid clicks stay with their ad channel.
    site:    [    0, 1000, 300,  90, 14]
  }
  // Largest remainders keep the total exact even when channels change.
  function distribute(rows, total) {
    const weight = Object.values(rows).reduce((sum, row) => sum + row[1], 0)
    const shares = Object.entries(rows).map(([key, row]) => ({
      key, row, leads: Math.floor(row[1] * total / weight), remainder: row[1] * total % weight
    }))
    const extra = total - shares.reduce((sum, share) => sum + share.leads, 0)
    shares.slice().sort((a,b) => b.remainder - a.remainder).slice(0,extra)
      .forEach(share => share.leads++)
    return Object.fromEntries(shares.map(({key,row,leads}) => [
      key, row.map(value => Math.round(value * leads / row[1]))
    ]))
  }
  const scenarios = distribute(baseline, totalLeads)
  const platforms = {all:Object.keys(scenarios), meta:['ig','wa','fb'], google:['search','yt','display'], tt:['tt'], site:['site']}
  const panel = document.getElementById('funil')
  const en = document.documentElement.lang === 'en'
  const locale = en ? 'en-US' : 'pt-BR'
  const number = new Intl.NumberFormat(locale)
  panel.querySelector('.flow-title span').textContent =
    '· ' + number.format(totalLeads) + (en ? ' simulated leads' : ' leads simulados')
  const percent = new Intl.NumberFormat(locale, {style:'percent',maximumFractionDigits:2})
  const groups = [...panel.querySelectorAll('[data-filter]')]
  const sources = [...panel.querySelectorAll('[data-source]')]
  const fields = [...document.querySelectorAll('#simulador input')]
  const origin = document.getElementById('flow-origin')
  const label = panel.querySelector('.flow-summary span')
  const rate = panel.querySelector('.flow-summary b')
  let values, active

  function select(key) {
    active = platforms[key] || [key]
    const rows = active.map(id => scenarios[id])
    values = rows[0].map((_, i) => rows.reduce((sum, row) => sum + row[i], 0))
    groups.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.filter === key)))
    sources.forEach(button => {
      button.toggleAttribute('data-muted', !active.includes(button.dataset.source))
      button.setAttribute('aria-pressed', String(button.dataset.source === key))
    })
    panel.querySelectorAll('dd').forEach((node,i) => {node.textContent = number.format(values[i+1])})
    const selected = groups.find(b => b.dataset.filter === key) || sources.find(b => b.dataset.source === key)
    label.textContent = key === 'all' ? (en ? 'All channels' : 'Todos os canais')
      : key === 'site' ? (en ? 'Website · Direct and organic' : 'Site · Direto e orgânico')
      : key === 'wa' ? 'Meta → WhatsApp' : selected.textContent.trim()
    rate.textContent = percent.format(values[4] / values[1]) + (en ? ' lead to sale' : ' de conversão')
    draw()
  }

  groups.forEach(button => button.addEventListener('click', () => select(button.dataset.filter)))
  sources.forEach(button => button.addEventListener('click', () => select(button.dataset.source)))
  panel.querySelector('.flow-apply').addEventListener('click', event => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
    fields.forEach((input, i) => {input.value = values[i]})
    fields[0].dispatchEvent(new CustomEvent('input', {bubbles:true,detail:{channel:label.textContent}}))
    origin.textContent = (en ? 'Simulation · ' : 'Simulação · ') + label.textContent
    origin.hidden = false
  })
  const clearOrigin = () => {origin.hidden = true}
  fields.forEach(input => input.addEventListener('input', clearOrigin))
  document.getElementById('reset').addEventListener('click', clearOrigin)

  // The SVG stays sharp while a single transparent layer animates all paths.
  const canvas = panel.querySelector('canvas')
  const ctx = canvas.getContext('2d')
  const streams = sources.map((button,i) => {
    const key = button.dataset.source
    const size = Math.round(scenarios[key][1] / 38)
    return {
      key, color:button.style.getPropertyValue('--tone'),
      start:540 * (i+.5) / sources.length, end:182 + 228 * ((i+.5) / sources.length - .5),
      particles:Array.from({length:size}, (_,j) => ({
        offset:j/size, speed:.27+Math.random()*.21, radius:.75+Math.random()*1.55,
        width:Math.random()*34-17, depth:Math.random()*20-10
      }))
    }
  })
  let clock = 0, previous = 0, frame = 0, visible = false
  function draw() {
    if (!ctx || !canvas.width) return
    ctx.clearRect(0,0,540,335)
    ctx.globalCompositeOperation = 'lighter'
    streams.forEach(({key, color, start, end, particles}) => {
      if (!active.includes(key)) return
      ctx.strokeStyle = ctx.fillStyle = color
      ctx.globalAlpha = .32
      ctx.lineWidth = 1.1
      ctx.beginPath()
      ctx.moveTo(start,0)
      ctx.bezierCurveTo(start,52,end,48,end,100)
      ctx.stroke()
      particles.forEach(({offset,speed,radius,width,depth}) => {
        const t = (offset + clock*speed) % 1
        const bend = t*t*(3-2*t)
        const x = start + (end-start)*bend + width*Math.sin(t*2.15)
        const y = 100*t + 56*t*(1-t)*(1-2*t) + depth*t
        ctx.globalAlpha = .095
        ctx.beginPath()
        ctx.arc(x,y,radius*2.5,0,Math.PI*2)
        ctx.fill()
        ctx.globalAlpha = .48 + radius*.2
        ctx.beginPath()
        ctx.arc(x,y,radius,0,Math.PI*2)
        ctx.fill()
      })
    })
    // A narrowing helix carries progressively fewer lights through each stage.
    const density = Math.sqrt(values[1]/totalLeads)
    for (let i=0; i<160*density; i++) {
      const t = (i*.618034 + clock*(.11 + (i%7)*.01)) % 1
      if (i % 10 > 9 - t*8) continue
      const a = t*10 + i*2.4
      const x = 182 + (117-106*t)*Math.cos(a)
      const y = 100 + 220*t + 17*(1-t)*Math.sin(a)
      ctx.fillStyle = t>.76 ? '#70ffe7' : '#bcf5ff'
      ctx.globalAlpha = .5 + .34*Math.sin(a)
      ctx.beginPath()
      ctx.arc(x,y,1.6,0,Math.PI*2)
      ctx.fill()
    }
    ctx.globalAlpha = 1
  }

  function tick(time) {
    if (time - previous >= 33) {
      clock += Math.min(65, time-previous)/1000
      previous = time
      draw()
    }
    frame = requestAnimationFrame(tick)
  }
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  function sync() {
    cancelAnimationFrame(frame)
    if (visible && !document.hidden && !reduced.matches && !document.documentElement.hasAttribute('data-still')) {
      previous = performance.now()
      frame = requestAnimationFrame(tick)
    }
  }
  panel.hidden = false
  select('all')
  if (!ctx) return
  new ResizeObserver(() => {
    const scale = Math.min(2,window.devicePixelRatio || 1)
    canvas.width = Math.round(canvas.clientWidth * scale)
    canvas.height = Math.round(canvas.clientHeight * scale)
    ctx.setTransform(canvas.width/540,0,0,canvas.height/335,0,0)
    draw()
  }).observe(canvas)
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting
    sync()
  }).observe(canvas)
  window.addEventListener('cs-motion',sync)
  reduced.addEventListener('change',sync)
  document.addEventListener('visibilitychange',sync)
})()
