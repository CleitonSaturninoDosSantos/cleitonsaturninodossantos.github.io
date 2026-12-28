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

  // Never leave a decorative layer in the back/forward cache or over user input.
  window.addEventListener('pagehide', stop)
  for (const type of ['keydown', 'pointerdown', 'wheel', 'touchstart']) {
    window.addEventListener(type, stop, { passive: true, once: true })
  }
  reduced.addEventListener('change', stop)
  document.addEventListener('animationend', event => {
    if (event.animationName === 'cs-reveal') stop()
  })
  document.addEventListener('click', event => {
    if (!event.target.closest?.('#motion')) return
    try {
      sessionStorage.setItem(key, String(root.hasAttribute('data-still')))
    } catch { /* Storage is optional. */ }
  })
})()
