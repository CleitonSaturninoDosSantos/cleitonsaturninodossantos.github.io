// This enhancement is exclusive to /marketing/. Without it the label still
// links to the full directory and each service has a stable document anchor.
(() => {
  const root = document.documentElement
  const byId = id => document.getElementById(id)
  const group = byId('solutions-nav')
  const toggle = byId('solutions-toggle')
  const menu = byId('solutions-list')
  const menuItems = [...menu.querySelectorAll('a')]
  const mobile = matchMedia('(max-width:780px)')
  const pointer = matchMedia('(hover:hover) and (pointer:fine)')
  const lang = document.querySelector('nav .language')
  const alternate = new URL(lang.href)
  let closeTimer
  let hoverOpen = false

  function show(open, fromHover = false) {
    clearTimeout(closeTimer)
    menu.hidden = !open
    toggle.setAttribute('aria-expanded', String(open))
    hoverOpen = open && fromHover
  }
  toggle.hidden = false
  toggle.addEventListener('click', event => {
    // The shared mobile navigator dismisses its panel on ordinary link clicks.
    event.stopPropagation()
    show(menu.hidden || hoverOpen)
  })
  group.addEventListener('pointerenter', event => {
    if (pointer.matches && !mobile.matches && event.pointerType === 'mouse') {
      clearTimeout(closeTimer)
      if (menu.hidden) show(true, true)
    }
  })
  group.addEventListener('pointerleave', () => {
    if (!mobile.matches && !menu.contains(document.activeElement)) {
      closeTimer = setTimeout(() => show(false), 200)
    }
  })
  function closeOutside(event) {
    if (!group.contains(event.target)) show(false)
  }
  document.addEventListener('pointerdown', closeOutside)
  document.addEventListener('focusin', closeOutside)
  document.addEventListener('click', event => {
    if (event.target.closest('a') || !group.contains(event.target)) show(false)
  })
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && !menu.hidden) {
      event.preventDefault()
      event.stopPropagation()
      const inside = group.contains(document.activeElement)
      show(false)
      if (inside) toggle.focus({preventScroll:true})
    }
  }, true)
  group.addEventListener('keydown', event => {
    const index = menuItems.indexOf(event.target)
    const key = event.key
    if (event.altKey || event.ctrlKey || event.metaKey) return
    if (key !== 'ArrowDown' && key !== 'ArrowUp' &&
        !(index >= 0 && (key === 'Home' || key === 'End'))) return
    event.preventDefault()
    show(true)
    let next = key === 'ArrowDown' ? index + 1 : index - 1
    if (key === 'Home') next = 0
    if (key === 'End' || (index === -1 && key === 'ArrowUp')) next = -1
    menuItems[(next + menuItems.length) % menuItems.length].focus()
  })
  mobile.addEventListener('change', () => show(false))
  window.addEventListener('pagehide', () => {
    show(false)
    root.removeAttribute('data-menu')
    byId('menu').setAttribute('aria-expanded','false')
  })

  const service = byId('service')
  if (service) {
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
      const sections = ['#top','#servicos','#simulador','#mercado','#inplanta','#duvidas','#proposta']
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
    alternate.hash = current?.dataset.alternate || ''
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
