// All stories ship as readable HTML. Enhance with one selected story and native history.
(() => {
  const picker = document.querySelector('.story-picker')
  const still = matchMedia('(prefers-reduced-motion: reduce)')
  const moving = () => !still.matches && !document.documentElement.hasAttribute('data-still')
  const track = event => {
    window.dataLayer ??= []
    window.dataLayer.push?.({event})
  }

  const cover = document.querySelector('.stories-cover')
  if (cover && 'IntersectionObserver' in window) {
    const observer = new IntersectionObserver(([entry]) => {
      cover.classList.toggle('offscreen', !entry.isIntersecting)
    })
    observer.observe(cover)
  }

  if (picker) {
    const links = [...picker.querySelectorAll('a')]
    const stories = links.map(a => document.getElementById(a.hash.slice(1)))
    const language = document.querySelector('nav .language')
    const current = () => stories.findIndex(item =>
      location.hash === '#' + item.id || location.hash === '#' + item.id + '-info')
    function select(position) {
      const selected = Math.max(position, 0)
      stories.forEach((story, i) => {
        story.hidden = i !== selected
        if (i === selected) links[i].setAttribute('aria-current','true')
        else links[i].removeAttribute('aria-current')
      })
      language.hash = position >= 0 ? location.hash : ''
    }
    select(current())
    window.addEventListener('hashchange', () => {
      const pos = current()
      const hidden = stories[pos]?.hidden
      select(pos)
      if (hidden) document.getElementById(location.hash.slice(1))?.scrollIntoView({behavior:'instant'})
    })
    function choose(link, focusLink) {
      if (link.hash !== location.hash) history.pushState(null, '', link.hash)
      const index = links.indexOf(link)
      select(index)
      const photo = stories[index].querySelector('.cinema')
      if (moving() && photo.animate) {
        const fx = photo.animate([{opacity:.4,clipPath:'inset(0 8% 0 0 round 24px)'},{opacity:1,clipPath:'inset(0 0% 0 0 round 24px)'}],
          {duration:600,easing:'cubic-bezier(.23,.8,.3,1)'})
        const stop = () => fx.cancel()
        window.addEventListener('cs-motion', stop, {once:true})
        fx.oncancel = fx.onfinish = () => window.removeEventListener('cs-motion',stop)
      }
      if (focusLink) link.focus({preventScroll:true})
      else stories[index].querySelector('h2').focus({preventScroll:true})
      if (picker.getBoundingClientRect().top < 85 || photo.getBoundingClientRect().bottom > innerHeight)
        picker.scrollIntoView({behavior:moving() ? 'smooth' : 'instant'})
      track('case_selecionado')
    }
    document.querySelector('.collection').addEventListener('click', e => {
      const a = e.target.closest('.story-picker a,.next-story')
      if (!a || e.ctrlKey || e.shiftKey || e.metaKey || e.altKey || e.defaultPrevented) return
      e.preventDefault()
      choose(links.find(link => link.hash === a.hash), picker.contains(a))
    })
    picker.addEventListener('keydown', e => {
      const i = links.indexOf(e.target)
      if (i < 0 || e.ctrlKey || e.metaKey || e.altKey) return
      const target = {ArrowLeft:i-1,ArrowRight:i+1,Home:0,End:links.length-1}[e.key]
      if (!Number.isInteger(target)) return
      e.preventDefault()
      choose(links[(target+links.length)%links.length],true)
    })
  }

  // Only event names. An outbound click doesn't confirm that a message was sent.
  document.addEventListener('click', e => {
    if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return
    const a = e.target.closest('a')
    if (!a) return
    if (a.matches('#whats')) track('clique_whatsapp')
    else if (a.hash === '#proposta') track('clique_proposta')
    else if (a.hash === '#simulador') track('clique_simulador')
    else if (a.matches('#jump,#contact')) track('projeto_aberto')
  })
})()
