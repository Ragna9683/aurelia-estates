import { useEffect, useState, type RefObject } from 'react'
import { flushSync } from 'react-dom'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Lenis from 'lenis'
import { courtyardPath, homePath } from './routes'

const normalizePath = (pathname: string) => pathname.replace(/\/$/, '') || '/'
const homeRoute = normalizePath(homePath)
const isResidence = (url: URL) => normalizePath(url.pathname) === courtyardPath
const entryState = 'aureliaNavigation'
const closedCurtain = 'inset(100% 0% 0% 0%)'

type Navigation = { url: URL; popKey?: string; keyboard?: boolean }

function sectionFor(url: URL) {
  return document.getElementById(url.hash.slice(1) || 'top')
}

function sectionTop(section: HTMLElement | null) {
  if (!section) return 0
  const margin = Number.parseFloat(getComputedStyle(section).scrollMarginTop) || 0
  return Math.max(0, window.scrollY + section.getBoundingClientRect().top - margin)
}

export default function useEstateNavigation(curtainRef: RefObject<HTMLDivElement | null>) {
  const [location, setLocation] = useState(() => ({ url: new URL(window.location.href), firstLoad: true }))

  useEffect(() => {
    const layer = curtainRef.current
    if (!layer) return
    const curtain: HTMLDivElement = layer

    let active = true
    let counter = 0
    const newKey = () => `${Date.now()}-${counter++}`
    const initialUrl = new URL(window.location.href)
    let entryUrl = initialUrl
    let entryKey = (history.state?.[entryState] as string | undefined) ?? newKey()
    const initialKey = entryKey
    const positions = new Map<string, number>()
    const previousRestoration = history.scrollRestoration
    let lenis: Lenis | undefined
    let animation: gsap.core.Timeline | undefined
    let pending: Navigation | undefined

    history.replaceState({ ...history.state, [entryState]: entryKey }, '')
    ScrollTrigger.clearScrollMemory('manual')

    const motion = gsap.matchMedia()
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)')
    motion.add('(prefers-reduced-motion: no-preference)', () => {
      const instance = new Lenis({ lerp: 0.08, smoothWheel: true, stopInertiaOnNavigate: true })
      lenis = instance
      const tick = (time: number) => instance.raf(time * 1000)
      instance.on('scroll', ScrollTrigger.update)
      gsap.ticker.add(tick)
      gsap.ticker.lagSmoothing(0)
      return () => {
        gsap.ticker.remove(tick)
        gsap.ticker.lagSmoothing(500, 33)
        instance.destroy()
        lenis = undefined
      }
    })

    const storePosition = () => {
      if (window.location.href === entryUrl.href) positions.set(entryKey, window.scrollY)
    }

    function positionAt(top: number, immediate: boolean) {
      if (lenis) {
        const distance = Math.abs(top - window.scrollY)
        lenis.scrollTo(top, {
          immediate,
          force: immediate,
          duration: gsap.utils.clamp(0.55, 1.35, 0.48 + distance / 1850),
          easing: (amount) => 0.5 - Math.cos(Math.PI * amount) / 2,
        })
      } else {
        window.scrollTo({ top, behavior: 'instant' })
      }
      if (immediate) ScrollTrigger.update()
      storePosition()
    }

    function commit(next: Navigation, immediate: boolean) {
      storePosition()
      const changedPage = isResidence(next.url) !== isResidence(entryUrl)
      if (next.popKey) {
        entryKey = next.popKey
      } else if (next.url.href !== entryUrl.href) {
        entryKey = newKey()
        history.pushState({ [entryState]: entryKey }, '', next.url)
      }
      entryUrl = next.url

      if (changedPage) {
        flushSync(() => setLocation({ url: next.url, firstLoad: false }))
        document.title = isResidence(next.url)
          ? 'The Courtyard Residence — Aurelia Estates'
          : 'Aurelia Estates — Architectural Rentals'
        lenis?.resize()
        ScrollTrigger.refresh()
      } else {
        setLocation((current) => ({ ...current, url: next.url }))
      }

      const section = sectionFor(next.url)
      const restored = next.popKey ? positions.get(next.popKey) : undefined
      positionAt(restored ?? sectionTop(section), immediate)
      if (next.keyboard || (changedPage && !next.popKey)) {
        const focus = next.url.hash ? section : section?.querySelector<HTMLElement>('h1')
        if (focus) {
          if (!focus.hasAttribute('tabindex')) focus.tabIndex = -1
          focus.focus({ preventScroll: true })
        }
      }
    }

    function navigate(next: Navigation) {
      if (animation) {
        pending = next
        return
      }

      const changedPage = isResidence(next.url) !== isResidence(entryUrl)
      const target = next.popKey ? positions.get(next.popKey) : undefined
      const distance = Math.abs((target ?? sectionTop(sectionFor(next.url))) - window.scrollY)
      const coveredJump = changedPage || distance > window.innerHeight * 4
      if (reduced.matches || !coveredJump) {
        commit(next, reduced.matches)
        return
      }

      positionAt(window.scrollY, true)
      curtain.dataset.active = 'true'
      let openingImage: HTMLImageElement | null = null
      animation = gsap.timeline({
        onComplete: () => {
          delete curtain.dataset.active
          animation = undefined
          if (pending) {
            const queued = pending
            pending = undefined
            navigate(queued)
          }
        },
      })
        .fromTo(curtain, { clipPath: closedCurtain }, {
          clipPath: 'inset(0% 0% 0% 0%)', duration: 0.28, ease: 'sine.inOut',
        })
        .call(() => {
          const destination = pending ?? next
          pending = undefined
          commit(destination, true)
          if (!destination.url.hash || destination.url.hash === '#top') {
            openingImage = sectionFor(destination.url)?.querySelector('img[fetchpriority="high"]') ?? null
          }
        })
        .addPause('+=0.04', () => {
          let resumed = false
          const reveal = () => {
            if (resumed) return
            resumed = true
            if (active) requestAnimationFrame(() => { if (active) animation?.resume() })
          }
          if (!openingImage || (openingImage.complete && openingImage.naturalWidth)) {
            reveal()
            return
          }
          const fallback = window.setTimeout(reveal, 180)
          void openingImage.decode().catch(() => undefined).then(() => {
            window.clearTimeout(fallback)
            reveal()
          })
        })
        .to(curtain, {
          clipPath: 'inset(0% 0% 100% 0%)', duration: 0.42, ease: 'power2.inOut',
        })
    }

    function handleLink(event: MouseEvent) {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
      if (!(event.target instanceof Element)) return
      const link = event.target.closest<HTMLAnchorElement>('a[href]')
      if (!link || (link.target && link.target !== '_self') || link.hasAttribute('download')) return

      const url = new URL(link.getAttribute('href') ?? link.href, entryUrl)
      const path = normalizePath(url.pathname)
      if (url.origin !== window.location.origin || (path !== homeRoute && path !== courtyardPath)) return

      event.preventDefault()
      if (animation && isResidence(new URL(window.location.href)) !== isResidence(entryUrl)) return
      navigate({ url, keyboard: event.detail === 0 })
    }

    function handleBack(event: PopStateEvent) {
      const key = (event.state?.[entryState] as string | undefined) ?? newKey()
      if (!event.state?.[entryState]) history.replaceState({ ...event.state, [entryState]: key }, '')
      navigate({ url: new URL(window.location.href), popKey: key })
    }

    function blockWheel(event: WheelEvent) { event.preventDefault() }
    document.title = isResidence(entryUrl) ? 'The Courtyard Residence — Aurelia Estates' : 'Aurelia Estates — Architectural Rentals'
    document.addEventListener('click', handleLink)
    window.addEventListener('scroll', storePosition, { passive: true })
    window.addEventListener('popstate', handleBack)
    curtain.addEventListener('wheel', blockWheel, { passive: false })
    storePosition()

    void document.fonts.ready.then(() => {
      if (!active) return
      ScrollTrigger.refresh()
      if (!animation && entryKey === initialKey && initialUrl.hash) positionAt(sectionTop(sectionFor(initialUrl)), true)
    })

    return () => {
      active = false
      animation?.kill()
      delete curtain.dataset.active
      document.removeEventListener('click', handleLink)
      window.removeEventListener('scroll', storePosition)
      window.removeEventListener('popstate', handleBack)
      curtain.removeEventListener('wheel', blockWheel)
      ScrollTrigger.clearScrollMemory(previousRestoration)
      motion.revert()
    }
  }, [curtainRef])

  return { residencePage: isResidence(location.url), section: location.url.hash.slice(1), firstLoad: location.firstLoad }
}
