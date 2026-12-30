(() => {
  const byId = id => document.getElementById(id)
  const group = byId('solutions-nav')
  const toggle = byId('solutions-toggle')
  const menu = byId('solutions-list')
  const menuItems = [...menu.querySelectorAll('a')]
  const mobile = matchMedia('(max-width:780px)')
  const pointer = matchMedia('(hover:hover) and (pointer:fine)')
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
    // Toggling the service list must keep the mobile panel open.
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
  // An open list must not survive closing the parent menu or changing language.
  byId('menu').addEventListener('click', () => show(false))
  mobile.addEventListener('change', () => show(false))
  window.addEventListener('pagehide', () => show(false))
})()
