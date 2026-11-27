import { useLayoutEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { ArrowDown, ArrowLeft, ArrowUpRight } from 'lucide-react'
import { courtyardPath, homePath } from '../routes'
import SafeImage from './SafeImage'
import './camera-scenes.css'

const openFrame = 'inset(0% 0% 0% 0%)'
const closedDoor = 'polygon(32% 61%, 32% 61%, 32% 61%, 32% 61%)'
const loungeRatio = 1600 / 1123

function doorwayShape(progress: number) {
  const opening = gsap.utils.clamp(0, 1, progress)
  const width = opening ** 1.55
  const height = 1 - (1 - opening) ** 2.15
  const left = 32 * (1 - width)
  const right = 32 + 68 * width
  const top = 61 * (1 - height)
  const bottom = 61 + 39 * height
  const angle = Math.min(2.2, (bottom - top) * 0.07) * Math.sin(Math.PI * opening)
  const point = (x: number, y: number) => `${x.toFixed(3)}% ${y.toFixed(3)}%`

  return `polygon(${point(left, top + angle)}, ${point(right, top)}, ${point(right, bottom)}, ${point(left, bottom - angle)})`
}

export function CollectionHero({ animateIntro }: { animateIntro: boolean }) {
  const root = useRef<HTMLElement>(null)
  const progressLine = useRef<HTMLSpanElement>(null)
  const viewLabel = useRef<HTMLSpanElement>(null)
  const [loading, setLoading] = useState(() => (
    animateIntro && window.scrollY < 8 && !window.location.hash && !window.matchMedia('(prefers-reduced-motion: reduce)').matches
  ))

  useLayoutEffect(() => {
    if (!root.current) return
    const scene = root.current
    const screen = scene.querySelector<HTMLElement>('.camera-stage')
    if (!screen) return

    let displayed = 'Daylight'
    const motion = gsap.matchMedia(scene)
    motion.add('(prefers-reduced-motion: no-preference)', () => {
      const timeline = gsap.timeline({
        scrollTrigger: {
          trigger: scene,
          start: 'top top',
          end: () => `+=${scene.offsetHeight - screen.offsetHeight}`,
          scrub: 1.2,
          invalidateOnRefresh: true,
        },
        onUpdate: () => {
          const position = timeline.progress()
          const mode = position < 0.6 ? 'Daylight' : 'Blue hour'
          if (progressLine.current) progressLine.current.style.transform = `scaleX(${position})`
          if (viewLabel.current && displayed !== mode) {
            viewLabel.current.textContent = mode
            displayed = mode
          }
        },
      })

      timeline
        .fromTo('.collection-night img', { scale: 1.18, filter: 'brightness(0.65)' }, {
          scale: 1, filter: 'brightness(1)', duration: 1, ease: 'power2.inOut',
        }, 0)
        .fromTo('.collection-day', { clipPath: openFrame }, {
          clipPath: 'inset(0% 0% 100% 0%)', duration: 1, ease: 'power2.inOut',
        }, 0)
        .fromTo('.collection-day img', { scale: 1, yPercent: 0 }, {
          scale: 1.12, yPercent: -8, duration: 1, ease: 'power2.inOut',
        }, 0)
        .to('.collection-copy', {
          clipPath: 'inset(0% 0% 100% 0%)', y: -58, duration: 0.36, ease: 'power2.in',
        }, 0.06)
        .set('.collection-copy', { visibility: 'hidden' }, 0.43)

      if (animateIntro && window.scrollY < 8 && !window.location.hash) {
        const overlay = scene.querySelector('.camera-preloader')
        const countText = scene.querySelector('.camera-preloader-count')
        const intro = gsap.timeline({ onComplete: () => setLoading(false) })
        if (overlay && countText) {
          const count = { value: 0 }
          intro.to(count, {
            value: 100, duration: 0.43, ease: 'power2.inOut',
            onUpdate: () => { countText.textContent = Math.round(count.value).toString().padStart(2, '0') },
          }).to(overlay, { yPercent: -100, duration: 0.49, ease: 'power3.inOut' })
        }
        intro.from('.collection-heading-line', { yPercent: 105, duration: 1.05, stagger: 0.075, ease: 'power4.out' }, overlay ? 0.58 : 0)
      }
    })
    motion.add('(prefers-reduced-motion: reduce)', () => setLoading(false))
    return () => motion.revert()
  }, [animateIntro])

  return (
    <section className="camera-scene collection-hero" id="top" ref={root} aria-labelledby="collection-hero-title">
      <div className="camera-stage">
        <div className="camera-view" aria-hidden="true">
          <div className="camera-plate collection-night">
            <SafeImage src="/images/29_unlabeled_79.jpg" alt="" loading="eager" />
          </div>
          <div className="camera-plate collection-day">
            <SafeImage src="/images/01_exterior_cover.jpg" alt="" loading="eager" fetchPriority="high" />
          </div>
        </div>
        <div className="collection-copy">
          <h1 id="collection-hero-title" aria-label="Aurelia Estates">
            <span className="collection-heading-mask"><span className="collection-heading-line">Aurelia</span></span>
            <span className="collection-heading-mask"><span className="collection-heading-line">Estates</span></span>
          </h1>
          <p className="collection-tagline">Choose your corner of dream.</p>
          <p className="collection-intro">Curated architectural residences designed for slow, intentional living.</p>
          <a href="#residences" className="camera-primary">Explore residences <ArrowDown size={16} strokeWidth={1.65} aria-hidden="true" /></a>
        </div>
        <div className="camera-footer">
          <span className="camera-scroll-meter" aria-hidden="true"><span className="camera-progress"><span ref={progressLine} /></span> Scroll to explore</span>
          <a href={courtyardPath} className="camera-featured">
            The Courtyard Residence <span ref={viewLabel}>Daylight</span>
            <ArrowUpRight size={16} strokeWidth={1.55} aria-hidden="true" />
          </a>
        </div>
      </div>
      {loading && (
        <div className="camera-preloader" aria-hidden="true">
          <span>Aurelia Estates</span>
          <span className="camera-preloader-count">00</span>
        </div>
      )}
    </section>
  )
}

export function HouseApproach() {
  const root = useRef<HTMLElement>(null)

  useLayoutEffect(() => {
    if (!root.current) return
    const scene = root.current
    const screen = scene.querySelector<HTMLElement>('.camera-stage')
    const view = scene.querySelector<HTMLElement>('.camera-view')
    const aperture = scene.querySelector<HTMLElement>('.approach-interior')
    const roomImage = aperture?.querySelector('img')
    const film = scene.nextElementSibling
    const filmStage = film?.querySelector<HTMLElement>('.film-stage')
    const filmConsole = film?.querySelector<HTMLElement>('.film-console')
    if (!screen || !view || !aperture || !roomImage) return
    const motion = gsap.matchMedia(scene)

    motion.add('(prefers-reduced-motion: no-preference)', () => {
      const opening = { progress: 0 }
      let initialScale = 1
      let joinedScale = 1
      let joinedOffset = 0

      const paintRoom = () => {
        const scale = gsap.utils.interpolate(initialScale, joinedScale, opening.progress)
        roomImage.style.transform = `translate3d(0,${joinedOffset * opening.progress}px,0) scale(${scale})`
      }
      const fitRoom = () => {
        const { width, height } = view.getBoundingClientRect()
        if (!width || !height) return
        const consoleSpace = filmConsole?.getBoundingClientRect().height
          ?? Number.parseFloat(getComputedStyle(scene).getPropertyValue('--approach-console-space'))
        const nativeHeight = width / loungeRatio
        initialScale = Math.max(1, height / nativeHeight) * 1.04
        joinedScale = Math.min(1, (height - consoleSpace) / nativeHeight)
        joinedOffset = -consoleSpace / 2
        paintRoom()
      }

      const sizing = new ResizeObserver(fitRoom)
      sizing.observe(view)
      if (filmConsole) sizing.observe(filmConsole)
      fitRoom()
      gsap.set(aperture, { visibility: 'visible', clipPath: closedDoor })
      const timeline = gsap.timeline({
        scrollTrigger: {
          trigger: scene,
          start: 'top top',
          end: () => `+=${scene.offsetHeight - screen.offsetHeight}`,
          scrub: true,
          invalidateOnRefresh: true,
        },
      })
      timeline
        .fromTo('.approach-exterior img', {
          scale: 1, xPercent: 0, yPercent: 0,
        }, {
          scale: 1.54, xPercent: 10, yPercent: -1.6, duration: 0.92, ease: 'sine.inOut',
        }, 0)
        .fromTo('.approach-exterior-shade', {
          scaleY: 0.74,
        }, {
          scaleY: 1.6, duration: 0.46, ease: 'sine.inOut',
        }, 0.38)
        .fromTo('.approach-copy', { clipPath: openFrame }, {
          clipPath: 'inset(0% 0% 100% 0%)', y: -24, duration: 0.29, ease: 'sine.inOut',
        }, 0.16)
        .set('.approach-copy', { visibility: 'hidden' }, 0.45)
        .to(opening, {
          progress: 1, duration: 0.63, ease: 'sine.inOut',
          onUpdate: () => {
            aperture.style.clipPath = doorwayShape(opening.progress)
            paintRoom()
          },
        }, 0.32)
        .set(aperture, { visibility: 'visible' }, 1)

      if (film && filmStage) {
        const syncHandoff = (trigger: ScrollTrigger) => {
          const joined = trigger.scroll() >= trigger.start
          film.toggleAttribute('data-camera-joined', joined)
          filmStage.inert = !joined
        }
        const handoff = ScrollTrigger.create({
          trigger: film,
          start: 'top top+=1',
          end: 'max',
          onEnter: syncHandoff,
          onLeaveBack: syncHandoff,
          onRefresh: syncHandoff,
        })
        syncHandoff(handoff)
      }

      return () => {
        sizing.disconnect()
        roomImage.style.removeProperty('transform')
        aperture.style.removeProperty('clip-path')
        film?.removeAttribute('data-camera-joined')
        if (filmStage) filmStage.inert = false
      }
    })
    return () => motion.revert()
  }, [])

  return (
    <section className="camera-scene house-approach" id="top" ref={root} aria-labelledby="house-title">
      <div className="camera-stage">
        <div className="camera-view" aria-hidden="true">
          <div className="camera-plate approach-exterior">
            <SafeImage src="/images/26_unlabeled_71.jpg" alt="" loading="eager" fetchPriority="high" />
            <span className="approach-exterior-shade" />
          </div>
          <div className="camera-plate approach-interior">
            <div className="approach-room-fit">
              <SafeImage src="/images/06_living_room_sofa.jpg" alt="" loading="eager" />
            </div>
          </div>
        </div>
        <a className="approach-back" href={`${homePath}#residences`}><ArrowLeft size={16} aria-hidden="true" /> All residences</a>
        <div className="approach-copy">
          <h1 id="house-title">The Courtyard<br />Residence</h1>
          <p>Coastal Reserve <span aria-hidden="true">·</span> 3 bedrooms <span aria-hidden="true">·</span> 340 m²</p>
        </div>
        <div className="camera-footer">
          <span className="approach-instruction">Scroll to enter</span>
          <a className="camera-primary" href="#walkthrough">Explore the rooms <ArrowDown size={16} strokeWidth={1.65} aria-hidden="true" /></a>
        </div>
      </div>
    </section>
  )
}
