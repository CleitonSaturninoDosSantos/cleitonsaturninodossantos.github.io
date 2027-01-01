// Preserve the selected service and section when switching languages.
(() => {
  const root = document.documentElement
  const byId = id => document.getElementById(id)
  const lang = document.querySelector('nav .language')
  const alternate = new URL(lang.href)
  const service = byId('service')
  if (service) {
    // Repeat the same track for the seamless ticker, with a single set of tab stops.
    // Keyboard focus, pause and reduced motion restore the native scrollable list.
    const lanes = document.querySelectorAll('.client-lane')
    const observer = 'IntersectionObserver' in window ? new IntersectionObserver(entries => {
      for (const entry of entries) entry.target.classList.toggle('offscreen', !entry.isIntersecting)
    }) : null
    for (const lane of lanes) {
      const original = lane.querySelector('ul')
      const copy = original.cloneNode(true)
      copy.setAttribute('aria-hidden', 'true')
      copy.querySelectorAll('a').forEach(link => {link.tabIndex = -1})
      lane.append(copy)
      lane.dataset.loop = ''
      observer?.observe(lane)
      original.addEventListener('focusin', event => {
        if (event.target.matches(':focus-visible')) {
          event.target.scrollIntoView({inline:'nearest', block:'nearest', behavior:'instant'})
        }
      })
    }

    // Reveal only decoded portraits and logos. Initials remain if the file fails.
    for (const image of document.querySelectorAll('.client-lane .initials img')) {
      const reveal = () => image.classList.toggle('loaded', image.naturalWidth > 0)
      image.addEventListener('load', reveal)
      image.addEventListener('error', () => image.classList.remove('loaded'))
      if (image.complete) reveal()
    }

    // Use only an enumerated service slug. Neither the raw query string nor
    // the calculator fields are copied to a message or to the language link.
    const topic = new URLSearchParams(location.search).get('solucao')
    const index = topic ? service.dataset.topics.split(',').indexOf(topic) : -1
    const option = service.options[index]
    if (option) {
      service.value = option.value
      service.dispatchEvent(new Event('change'))
    }
    function translateProposal() {
      const slug = service.dataset.alternateTopics.split(',')[service.selectedIndex]
      const sections = ['#top','#servicos','#simulador','#resultado','#mercado','#clientes','#inplanta','#riva','#hugo-dias','#duvidas','#proposta']
      alternate.search = ''
      alternate.hash = sections.includes(location.hash) ? location.hash : ''
      if (alternate.hash === '#proposta' && slug) alternate.searchParams.set('solucao',slug)
      lang.href = alternate.href
    }
    service.addEventListener('change',translateProposal)
    window.addEventListener('hashchange',translateProposal)
    window.addEventListener('pageshow',translateProposal)
    document.querySelectorAll('[data-offer]').forEach(a => a.addEventListener('click',translateProposal))
    translateProposal()

    // The proposal link is next to the floating menu, outside the group
    // tracked by the shared scroll handler. Keep the two indicators in sync.
    document.addEventListener('DOMContentLoaded', () => {
      const proposal = byId('proposta')
      const question = byId('duvidas')
      const faqLink = document.querySelector('#navlinks a[href="#duvidas"]')
      const action = document.querySelector('.consult-link')
      let pending
      function update() {
        pending = 0
        const line = innerHeight * .34
        const bottom = scrollY + innerHeight >= root.scrollHeight - 2
        const active = proposal.getBoundingClientRect().top <= line || bottom
        if (active) {
          faqLink.removeAttribute('aria-current')
          action.setAttribute('aria-current','location')
        } else {
          action.removeAttribute('aria-current')
          if (question.getBoundingClientRect().top <= line) faqLink.setAttribute('aria-current','location')
        }
      }
      function sync() {
        if (!pending) pending = requestAnimationFrame(update)
      }
      window.addEventListener('scroll',sync,{passive:true})
      window.addEventListener('resize',sync,{passive:true})
      // Do not queue the initial pass before the shared listener handles
      // a URL fragment. Its next scroll update must finish before ours.
      update()
    })
    return
  }

  // Native links keep history, find-in-page and deep links working together.
  const links = [...document.querySelectorAll('.directory a')]
  const targets = links.map(a => byId(a.hash.slice(1)))
  function languageLink() {
    const current = links.find(a => a.hash === location.hash)
    alternate.hash = ['#prioridade','#solucoes'].includes(location.hash) ? location.hash : current?.dataset.alternate || ''
    lang.href = alternate.href
  }
  languageLink()
  window.addEventListener('hashchange',languageLink)
  let current = -1
  let frame = 0
  function highlight() {
    frame = 0
    const guide = Math.max(120,innerHeight * .32)
    let index = targets.findLastIndex(target => target.getBoundingClientRect().top <= guide)
    if (index === -1) index = 0
    if (current === index) return
    current = index
    links.forEach((link,i) => {
      if (i === current) link.setAttribute('aria-current','location')
      else link.removeAttribute('aria-current')
    })
  }
  function queue() {
    if (!frame) frame = requestAnimationFrame(highlight)
  }
  for (const type of ['scroll','resize','pageshow','load']) {
    window.addEventListener(type,queue,{passive:true})
  }
  highlight()
})()
