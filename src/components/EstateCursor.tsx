import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { ArrowUpRight } from 'lucide-react'
import './estate-cursor.css'

export default function EstateCursor() {
  const root = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!root.current) return
    const cursor = root.current
    const tail = cursor.querySelector<HTMLElement>('.estate-cursor-tail')
    const point = cursor.querySelector<HTMLElement>('.estate-cursor-point')
    if (!tail || !point) return

    const motion = gsap.matchMedia(cursor)
    motion.add('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)', () => {
      const moveTailX = gsap.quickTo(tail, 'x', { duration: 0.38, ease: 'power3.out' })
      const moveTailY = gsap.quickTo(tail, 'y', { duration: 0.38, ease: 'power3.out' })
      const movePointX = gsap.quickSetter(point, 'x', 'px')
      const movePointY = gsap.quickSetter(point, 'y', 'px')
      const page = document.documentElement
      let active = false

      function hide() {
        if (!active) return
        active = false
        delete cursor.dataset.active
        page.classList.remove('estate-cursor-active')
        delete cursor.dataset.pressed
      }

      function move(event: PointerEvent) {
        if (event.pointerType !== 'mouse' || !(event.target instanceof Element)) { hide(); return }
        const target = event.target
        if (target.closest('dialog, input, textarea, select, [contenteditable], .rd-request-form label')) { hide(); return }
        const media = target.closest('[data-cursor], .camera-featured')
        const interactive = target.closest('a, button:not(:disabled), [role="button"], summary')
        const mode = media ? 'photo' : interactive ? 'interactive' : 'idle'
        if (cursor.dataset.mode !== mode) cursor.dataset.mode = mode
        const x = event.clientX
        const y = event.clientY

        movePointX(x)
        movePointY(y)
        if (!active) {
          active = true
          moveTailX(x, x)
          moveTailY(y, y)
          cursor.dataset.active = 'true'
          page.classList.add('estate-cursor-active')
        } else {
          moveTailX(x)
          moveTailY(y)
        }
      }

      function press(event: PointerEvent) {
        if (event.pointerType === 'mouse' && active) cursor.dataset.pressed = 'true'
      }

      function release() {
        delete cursor.dataset.pressed
      }

      window.addEventListener('pointermove', move, { passive: true })
      window.addEventListener('pointerdown', press, { passive: true })
      window.addEventListener('pointerup', release, { passive: true })
      window.addEventListener('pointercancel', hide)
      window.addEventListener('blur', hide)
      document.addEventListener('focusin', hideOnKeyboard)
      page.addEventListener('pointerleave', hide)

      function hideOnKeyboard(event: FocusEvent) {
        if (event.target instanceof Element && event.target.matches(':focus-visible')) hide()
      }

      return () => {
        hide()
        window.removeEventListener('pointermove', move)
        window.removeEventListener('pointerdown', press)
        window.removeEventListener('pointerup', release)
        window.removeEventListener('pointercancel', hide)
        window.removeEventListener('blur', hide)
        document.removeEventListener('focusin', hideOnKeyboard)
        page.removeEventListener('pointerleave', hide)
      }
    })
    return () => motion.revert()
  }, [])

  return (
    <div className="estate-cursor" ref={root} aria-hidden="true">
      <div className="estate-cursor-tail"><span><ArrowUpRight size={20} strokeWidth={1.5} /></span></div>
      <div className="estate-cursor-point"><span /></div>
    </div>
  )
}
