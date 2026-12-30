(() => {
  if (!document.querySelector('.opening')) return
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  const header = document.querySelector('header')
  let frame = 0, direction = 0, lastWheel = -Infinity, settled = -Infinity

  function cancel() {
    cancelAnimationFrame(frame)
    frame = 0
    direction = 0
  }
  function glide(destination, sign) {
    const start = scrollY
    const began = performance.now()
    direction = sign
    function tick(now) {
      const t = Math.max(0, Math.min(1, (now - began) / 790))
      const eased = t*t*t*(10 + t*(-15 + 6*t))
      window.scrollTo({top:start + (destination-start)*eased,behavior:'instant'})
      if (t < 1) frame = requestAnimationFrame(tick)
      else { frame = 0; settled = now }
    }
    frame = requestAnimationFrame(tick)
  }

  // Only cross the two opening boundaries. Oversized screens of text
  // scroll naturally until their trailing edge reaches the viewport.
  function onWheel(e) {
    if (reduced.matches || e.defaultPrevented || !e.cancelable ||
        e.ctrlKey || e.metaKey || e.shiftKey || Math.abs(e.deltaX) >= Math.abs(e.deltaY) ||
        e.target.closest('aside.show, .indexList, textarea, select, [contenteditable]')) return
    const sign = Math.sign(e.deltaY)
    const now = performance.now()
    const gap = now-lastWheel
    lastWheel = now
    if (direction === sign && (frame || (gap < 125 && now-settled < 260))) {
      e.preventDefault()
      return
    }
    if (frame) { cancel(); return }
    direction = 0
    const h = header.getBoundingClientRect().height
    const height = document.documentElement.clientHeight - h
    if (height < 430) return
    const start = el => el.getBoundingClientRect().top + scrollY - h
    const stops = [0,start(document.querySelector('#lead')),start(document.querySelector('#field'))]
    for (let i=0;i<2;i++) {
      const edge = Math.max(stops[i],stops[i+1]-height)
      const near = sign > 0 ? edge : stops[i+1]
      const to = sign > 0 ? stops[i+1] : edge
      if ((scrollY-near)*sign >= -2 && (to-scrollY)*sign > 2) {
        if (e.deltaMode===0 && Math.abs(e.deltaY)<3 && Math.abs(scrollY-near)<2) return
        e.preventDefault()
        glide(to,sign)
        return
      }
    }
  }
  window.addEventListener('wheel',onWheel,{passive:false})
  for (const event of ['pointerdown','keydown','touchstart','resize','hashchange','pagehide'])
    window.addEventListener(event,cancel,{passive:true})
  reduced.addEventListener('change',cancel)
})()
