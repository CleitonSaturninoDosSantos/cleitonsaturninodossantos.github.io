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
