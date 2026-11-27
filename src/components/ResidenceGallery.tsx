import { useLayoutEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type SyntheticEvent } from 'react'
import { ArrowLeft, ArrowRight, Maximize2, X } from 'lucide-react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { filmFrames } from '../data/film'
import SafeImage from './SafeImage'
import './residence-gallery.css'

gsap.registerPlugin(ScrollTrigger)

const galleryOrder = [14, 13, 17, 15, 22, 21, 26, 9, 23, 24, 11, 25, 28, 27]
const photographs = filmFrames.flat()
  .filter((photo) => galleryOrder.includes(photo.number))
  .sort((first, second) => galleryOrder.indexOf(first.number) - galleryOrder.indexOf(second.number))

function LightboxPhotographs({ requested, onStep }: { requested: number; onStep: (direction: number) => void }) {
  const incomingLayer = useRef<HTMLDivElement>(null)
  const [displayed, setDisplayed] = useState<number | null>(null)
  const [incoming, setIncoming] = useState<number | null>(requested)
  const [decoded, setDecoded] = useState<number | null>(null)
  const [unavailable, setUnavailable] = useState<number[]>([])
  const available = !unavailable.includes(requested)
  const layers = [displayed, incoming].filter((index) => index !== null)
  const caption = displayed ?? incoming ?? requested

  useLayoutEffect(() => {
    // Finish the visible wipe, then pick up the latest navigation request.
    if (incoming === null && displayed !== requested && available) {
      setIncoming(requested)
    }
  }, [available, displayed, incoming, requested])

  useLayoutEffect(() => {
    const layer = incomingLayer.current
    if (incoming === null || incoming !== decoded || !layer) return

    const motion = gsap.matchMedia(layer)
    const promote = () => {
      setDisplayed(incoming)
      setIncoming(null)
      setDecoded(null)
    }
    motion.add({
      animate: '(prefers-reduced-motion: no-preference)',
      reduce: '(prefers-reduced-motion: reduce)',
    }, ({ conditions }) => {
      if (conditions?.reduce) {
        gsap.set(layer, { clipPath: 'inset(0% 0 0 0)' })
        promote()
        return
      }
      gsap.fromTo(layer, { clipPath: 'inset(100% 0 0 0)' }, {
        clipPath: 'inset(0% 0 0 0)',
        duration: 0.82,
        ease: 'sine.inOut',
        onComplete: promote,
      })
    })
    return () => motion.revert()
  }, [decoded, incoming])

  function markDecoded(event: SyntheticEvent<HTMLImageElement>, index: number) {
    const image = event.currentTarget
    void image.decode().catch(() => {}).then(() => {
      if (image.parentElement === incomingLayer.current && image.naturalWidth > 0) {
        setDecoded(index)
      }
    })
  }

  return (
    <>
      <div className="rg-lightbox-stage" aria-busy={incoming !== null}>
        {layers.map((index) => {
          const image = photographs[index]
          const entering = index === incoming
          return (
            <div
              key={image.number}
              className="rg-lightbox-layer"
              data-incoming={entering || undefined}
              ref={entering ? incomingLayer : undefined}
              aria-hidden={entering && displayed !== null ? true : undefined}
            >
              <SafeImage
                className="rg-lightbox-image"
                src={image.file}
                alt={image.title}
                width={image.width}
                height={image.height}
                loading="eager"
                onLoad={entering ? (event) => markDecoded(event, index) : undefined}
                onError={entering ? () => {
                  setUnavailable((previous) => [...previous, index])
                  setIncoming(null)
                } : undefined}
              />
            </div>
          )
        })}
      </div>
      <div className="rg-lightbox-strip">
        <div className="rg-lightbox-caption" aria-live="polite">
          <span className="rg-lightbox-count">{String(caption + 1).padStart(2, '0')} / {photographs.length}</span>
          <span>{available ? photographs[caption].title : 'This photograph could not be displayed.'}</span>
        </div>
        <div className="rg-lightbox-buttons">
          <button type="button" className="rg-lightbox-control" aria-label="Previous photograph" onClick={() => onStep(-1)}>
            <ArrowLeft size={22} strokeWidth={1.5} aria-hidden="true" />
          </button>
          <button type="button" className="rg-lightbox-control" aria-label="Next photograph" onClick={() => onStep(1)}>
            <ArrowRight size={22} strokeWidth={1.5} aria-hidden="true" />
          </button>
        </div>
      </div>
    </>
  )
}

export default function ResidenceGallery() {
  const gallery = useRef<HTMLElement>(null)
  const dialog = useRef<HTMLDialogElement>(null)
  const closeButton = useRef<HTMLButtonElement>(null)
  const [active, setActive] = useState<number | null>(null)

  useLayoutEffect(() => {
    const scope = gallery.current
    if (!scope) return
    const movement = gsap.matchMedia(scope)

    movement.add('(prefers-reduced-motion: no-preference)', () => {
      const stopWatching = Array.from(scope.querySelectorAll<HTMLElement>('.rg-photo-frame'), (frame) => {
        const parallax = frame.querySelector('.rg-photo-parallax')
        const wipe = frame.querySelector('.rg-photo-wipe')
        const image = frame.querySelector<HTMLImageElement>('.rg-photo-image')
        if (!parallax || !wipe || !image) return null

        let approached = false
        let decoded = false
        let disposed = false
        let played = false

        const reveal = gsap.timeline({
          defaults: { duration: 1.38, ease: 'sine.inOut' },
          paused: true,
        })
          .fromTo(wipe, { clipPath: 'inset(100% 0 0 0)' }, { clipPath: 'inset(0% 0 0 0)' }, 0)
          .fromTo(image, { scale: 1.08 }, { scale: 1 }, 0)

        function revealWhenReady() {
          if (disposed || played || !approached || !decoded) return
          played = true
          const top = frame.getBoundingClientRect().top
          // A fast scroll may already have brought the print halfway into view.
          const progress = gsap.utils.clamp(0, 0.92, (innerHeight * 0.9 - top) / (innerHeight * 0.56))
          reveal.progress(progress).play()
        }

        function prepareImage() {
          if (!image?.naturalWidth) return
          void image.decode().catch(() => {}).then(() => {
            if (disposed) return
            decoded = true
            revealWhenReady()
          })
        }

        function approach() {
          approached = true
          revealWhenReady()
        }

        image.addEventListener('load', prepareImage)
        if (image.complete) prepareImage()
        ScrollTrigger.create({
          trigger: frame,
          start: 'top 115%',
          end: 'bottom top',
          onEnter: approach,
          onEnterBack: approach,
          once: true,
        })

        gsap.fromTo(parallax, { yPercent: -4.5 }, {
          yPercent: 4.5,
          ease: 'none',
          scrollTrigger: { trigger: frame, start: 'top bottom', end: 'bottom top', scrub: 0.42 },
        })

        return () => {
          disposed = true
          image.removeEventListener('load', prepareImage)
        }
      })
      return () => stopWatching.forEach((stop) => stop?.())
    })

    return () => movement.revert()
  }, [])

  useLayoutEffect(() => {
    if (active === null || !dialog.current || dialog.current.open) return
    dialog.current.showModal()
    closeButton.current?.focus()
  }, [active])

  function step(direction: number) {
    setActive((current) => current === null ? null : (current + direction + photographs.length) % photographs.length)
  }

  function handleLightboxKey(event: KeyboardEvent<HTMLDialogElement>) {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return
    event.preventDefault()
    step(event.key === 'ArrowLeft' ? -1 : 1)
  }

  return (
    <section id="gallery" ref={gallery} className="rg-gallery" aria-labelledby="gallery-title">
      <header className="rg-gallery-header">
        <h2 id="gallery-title">The house in <em>detail.</em></h2>
        <p>Fourteen photographs from the olive courtyard to the pool at blue hour.</p>
      </header>
      <div className="rg-gallery-grid">
        {photographs.map((image, index) => (
          <button
            type="button"
            className="rg-photo"
            key={image.number}
            style={{ '--rg-ratio': image.width / image.height } as CSSProperties}
            onClick={() => setActive(index)}
            aria-label={'Enlarge ' + image.title.toLowerCase()}
          >
            <span className="rg-photo-frame">
              <span className="rg-photo-mat">
                <span className="rg-photo-parallax">
                  <span className="rg-photo-wipe">
                    <SafeImage
                      className="rg-photo-image"
                      src={image.file}
                      alt={image.title}
                      width={image.width}
                      height={image.height}
                      loading={index < 2 ? 'eager' : 'lazy'}
                      fetchPriority="low"
                    />
                  </span>
                </span>
              </span>
            </span>
            <span className="rg-photo-caption">
              <span>{image.title}</span>
              <Maximize2 size={16} strokeWidth={1.45} aria-hidden="true" />
            </span>
          </button>
        ))}
      </div>
      <dialog
        ref={dialog}
        className="rg-lightbox"
        aria-label="Architectural gallery"
        data-lenis-prevent
        onKeyDown={handleLightboxKey}
        onClose={() => setActive(null)}
      >
        {active !== null && (
          <>
            <header className="rg-lightbox-header">
              <span>Architectural gallery</span>
              <button
                ref={closeButton}
                type="button"
                className="rg-lightbox-control"
                aria-label="Close gallery"
                onClick={() => dialog.current?.close()}
              >
                <X size={24} strokeWidth={1.5} aria-hidden="true" />
              </button>
            </header>
            <LightboxPhotographs requested={active} onStep={step} />
          </>
        )}
      </dialog>
    </section>
  )
}
