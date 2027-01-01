// Run in <head> so the incoming page can set its first frame before it paints.
(() => {
  const root = document.documentElement
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  const key = 'cs:motion-paused'
  const stop = () => root.removeAttribute('data-passage')

  try {
    root.toggleAttribute('data-still', sessionStorage.getItem(key) === 'true')
  } catch { /* The in-page control still works without storage. */ }

  function enter(event) {
    stop()
    const transition = event?.viewTransition
    // Both an explicit skip and a rapid second navigation can abort the snapshot.
    transition?.ready.catch(error => {
      if (error.name !== 'AbortError') throw error
    })
    const mode = performance.getEntriesByType('navigation')[0]?.type
    if (reduced.matches || root.hasAttribute('data-still') || location.hash ||
        mode === 'back_forward' || window.navigation?.activation?.navigationType === 'traverse') {
      transition?.skipTransition()
      return
    }

    const internal = document.referrer && new URL(document.referrer).origin === location.origin
    if (transition || (internal && mode !== 'reload')) {
      root.dataset.passage = 'route'
    } else if (root.hasAttribute('data-portfolio')) {
      root.dataset.passage = 'intro'
    }
  }

  if ('onpagereveal' in window) {
    window.addEventListener('pagereveal', enter)
  } else {
    enter()
  }

  // Drive the captions and landing from the CSS clock, including on slower devices.
  document.addEventListener('animationstart', event => {
    if (event.animationName !== 'cs-opening') return
    const screen = event.target
    const stage = screen.querySelector('.cs-stage')
    const label = screen.querySelector('.cs-caption')
    const mark = document.querySelector('.hero .mark')
    const clock = screen.getAnimations().find(a => a.animationName === 'cs-opening')
    if (!clock || !mark) return
    const duration = clock.effect.getTiming().duration
    const glyphs = '01_+>×/=<>'
    const signature = label.textContent
    const motto = root.lang === 'en' ? 'Always evolving' : 'Sempre em evolução'
    let lastTick = -1

    function frame() {
      if (root.dataset.passage !== 'intro' || clock.currentTime == null) return
      const progress = clock.currentTime / duration
      if (progress >= .76) {
        // Measure the stationary stage, not the animated SVG inside it.
        const from = stage.getBoundingClientRect()
        const to = mark.getBoundingClientRect()
        stage.style.setProperty('--dx', (to.left - from.left + (to.width - from.width) / 2) + 'px')
        stage.style.setProperty('--dy', (to.top - from.top + (to.height - from.height) / 2) + 'px')
        stage.style.setProperty('--ratio', to.width / from.width)
        label.textContent = signature
        return
      }
      const tick = Math.floor(clock.currentTime / 48)
      if (tick !== lastTick) {
        const first = progress < .5
        const text = first ? motto : signature
        const start = first ? .06 : .54
        const resolved = Math.floor(text.length * (progress - start) / .16)
        const line = Array.from(text, (letter, i) =>
          i < resolved || letter === ' ' ? letter : glyphs[(tick + i * 3) % glyphs.length]
        ).join('')
        if (label.textContent !== line) label.textContent = line
        lastTick = tick
      }
      requestAnimationFrame(frame)
    }
    frame()
  })

  // Never leave a decorative layer in the back/forward cache or over user input.
  window.addEventListener('pagehide', stop)
  for (const type of ['keydown', 'pointerdown', 'wheel', 'touchstart']) {
    window.addEventListener(type, stop, { passive: true, once: true })
  }
  reduced.addEventListener('change', stop)
  document.addEventListener('animationend', event => {
    if (event.animationName === 'cs-reveal' || event.animationName === 'cs-opening') stop()
  })
  document.addEventListener('click', event => {
    if (!event.target.closest?.('#motion')) return
    try {
      sessionStorage.setItem(key, String(root.hasAttribute('data-still')))
    } catch { /* Storage is optional. */ }
  })
})()

// Navigation, session preference and interaction feedback are shared by all routes.
document.addEventListener('DOMContentLoaded', () => {
  const root = document.documentElement
  const media = matchMedia('(prefers-reduced-motion: reduce)')
  const mobile = matchMedia('(max-width:780px)')
  const motion = document.getElementById('motion')
  const menu = document.getElementById('menu')
  const links = document.getElementById('navlinks')
  const progress = document.querySelector('.progress')
  const home = root.hasAttribute('data-portfolio')
  const key = 'cs:motion-paused'
  const moving = () => !media.matches && !root.hasAttribute('data-still')
  const localLinks = [...links.querySelectorAll('a[href^="#"]')].map(link => ({
    link, target: document.getElementById(link.hash.slice(1))
  }))
  const effects = new Set()

  function toggleMenu(open) {
    root.toggleAttribute('data-menu', open)
    menu.setAttribute('aria-expanded', String(open))
  }
  menu.addEventListener('click', () => {
    const open = !root.hasAttribute('data-menu')
    toggleMenu(open)
    if (open) links.firstElementChild.focus({preventScroll:true})
  })
  document.addEventListener('click', e => {
    if (root.hasAttribute('data-menu') && !menu.contains(e.target)) toggleMenu(false)
  })
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && root.hasAttribute('data-menu')) {
      toggleMenu(false)
      menu.focus({preventScroll:true})
    }
  })
  document.addEventListener('focusin', e => {
    if (root.hasAttribute('data-menu') && !e.target.closest('nav')) toggleMenu(false)
  })
  mobile.addEventListener('change', () => toggleMenu(false))
  window.addEventListener('pagehide', () => toggleMenu(false))

  function updateMotion() {
    const en = root.lang === 'en'
    const paused = root.hasAttribute('data-still')
    const label = paused ? (en ? 'Play animation' : 'Reproduzir animação')
                         : (en ? 'Pause animation' : 'Pausar animação')
    motion.setAttribute('aria-label', label)
    motion.title = label
    if (!moving()) for (const a of effects) a.cancel()
    window.dispatchEvent(new Event('cs-motion'))
  }
  // The home page already owns the state change, including i18n.
  if (!home) motion.addEventListener('click', () => root.toggleAttribute('data-still'))
  motion.addEventListener('click', updateMotion)
  media.addEventListener('change', updateMotion)
  window.addEventListener('pageshow', event => {
    if (event.persisted) {
      try { root.toggleAttribute('data-still', sessionStorage.getItem(key) === 'true') }
      catch { /* Use this page's current choice. */ }
      updateMotion()
    }
  })
  updateMotion()

  const lightPanel = document.querySelector('#formacao, #prioridade, .marketing-view #top')
  const brand = document.querySelector('header .brand')
  let scrollFrame
  function onScroll() {
    scrollFrame = 0
    const limit = Math.max(1,root.scrollHeight-innerHeight)
    const fraction = Math.min(1,Math.max(scrollY/limit,0))
    const inSection = localLinks.filter(({target}) => target.getBoundingClientRect().top <= innerHeight*.34)
    const here = fraction >= .999 ? localLinks.at(-1) : inSection.at(-1)
    if (lightPanel && !mobile.matches) {
      const panel = lightPanel.getBoundingClientRect()
      const logo = brand.getBoundingClientRect()
      const center = logo.top + logo.height / 2
      // The marketing cover fades into a dark photo at its lower edge.
      const end = panel.id === 'top' ? panel.top + panel.height * .74 : panel.bottom
      root.toggleAttribute('data-light-nav', panel.top <= center && end > center)
    }
    for (const entry of localLinks) {
      if (entry === here) entry.link.setAttribute('aria-current','location')
      else entry.link.removeAttribute('aria-current')
    }
    root.classList.toggle('scrolled',scrollY > 50)
    progress.style.transform = 'scaleX('+fraction+')'
  }
  function queueScroll() {
    if (!scrollFrame) scrollFrame = requestAnimationFrame(onScroll)
  }
  window.addEventListener('scroll',queueScroll,{passive:true})
  window.addEventListener('resize',queueScroll,{passive:true})
  onScroll()

  function animate(node, frames, duration, delay=0) {
    if (!moving() || !node?.animate) return
    const a = node.animate(frames,{duration,delay,easing:'cubic-bezier(.21,.78,.22,1)',fill:'backwards'})
    effects.add(a)
    a.onfinish = a.oncancel = () => effects.delete(a)
  }
  const rise = [{opacity:.35,transform:'perspective(950px) translate3d(0,44px,-60px) rotateX(4deg)'},{opacity:1,transform:'none'}]
  if ('IntersectionObserver' in window) {
    const reveal = new IntersectionObserver(entries => {
      let delay = 0
      for (const item of entries) if (item.isIntersecting) {
        reveal.unobserve(item.target)
        // Do not delay the destination of a direct project or section URL.
        if (item.boundingClientRect.top < 100) continue
        animate(item.target, rise, 1080, Math.min(delay,295))
        delay += 90
      }
    }, {rootMargin:'0px 0px -4% 0px'})
    document.querySelectorAll('.studies-head,.proof,.degree,.method>*,.story>*,.deliverables .wrap>*,.demo,.solution-card,.section-head,#choices,#cases article>div,.offer .wrap,.grid>*,#code>*,.channels a,.services article,section .split>*,.case>*,.faq>*,#proposta .wrap>div,footer h2').forEach(item=>reveal.observe(item))
    // Offscreen loops do not need compositor or paint work.
    const loop = new IntersectionObserver(items => {
      items.forEach(item=>item.target.classList.toggle('offscreen',!item.isIntersecting))
    },{rootMargin:'80px'})
    document.querySelectorAll('.hero,figure,.route,.lab-lights,.ribbon,.bars,.lap-map').forEach(item=>loop.observe(item))
  }

  const sweep = [{transform:'translateX(14px)',opacity:.48},{transform:'none',opacity:1}]
  document.addEventListener('click', e => {
    if (e.target.closest('[data-key]')) {
      document.querySelectorAll('#cases article>div').forEach((node,i)=>animate(node,sweep,810,i*95))
    } else if (e.target.closest('#switches')) {
      animate(document.getElementById('trace'),sweep,580)
      animate(document.getElementById('reason'),rise,650)
    } else if (e.target.closest('#fault')) {
      animate(document.getElementById('caption'),rise,340)
    } else if (e.target.closest('#lang')) {
      animate(document.querySelector('.disciplines'),rise,650)
    }
    if (e.target.closest('[data-offer]')) animate(document.getElementById('message'),sweep,430)
  })
  document.getElementById('service')?.addEventListener('change',()=>animate(document.getElementById('message'),sweep,360))
  document.getElementById('simulador')?.addEventListener('change',()=>{
    document.querySelectorAll('.metric b').forEach((node,i)=>animate(node,sweep,340,i*50))
  })
})
