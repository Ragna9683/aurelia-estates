import { useLayoutEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react'
import { ArrowLeft, ArrowRight, ArrowUpRight } from 'lucide-react'
import { courtyardPath } from '../routes'
import SafeImage from './SafeImage'
import './residence-catalog.css'

const courtyard = {
  name: 'The Courtyard Residence',
  photo: '01_exterior_cover.jpg',
  alt: 'Low stone residence set into a landscaped hillside',
  height: 1349,
}

const previews = [
  {
    name: 'Villa Azure',
    status: 'Reserved',
    photo: '12_unlabeled_06.jpg',
    alt: 'Terraced stone façade set against a wooded hillside',
    height: 3011,
  },
  {
    name: 'Casa Serena',
    status: 'Coming soon',
    photo: '16_unlabeled_05.jpg',
    alt: 'Projecting roof planes and a sheltered stone entry',
    height: 2998,
  },
  {
    name: 'Cliffside Pavilion',
    status: 'Coming soon',
    photo: '18_unlabeled_07.jpg',
    alt: 'Layered garden walls viewed from a covered stone passage',
    height: 3006,
  },
]

function CatalogPhoto({ photo, alt, height }: { photo: string; alt: string; height: number }) {
  return (
    <div className="residence-card__media">
      <SafeImage className="residence-card__photo" src={`/images/${photo}`} alt={alt} width={2000} height={height} />
    </div>
  )
}

export default function ResidenceCatalog() {
  const trackRef = useRef<HTMLUListElement>(null)
  const dragRef = useRef<{ pointer: number; x: number; scroll: number; moved: boolean } | null>(null)
  const draggedRef = useRef(false)
  const [edges, setEdges] = useState({ start: true, end: false })

  useLayoutEffect(() => {
    const track = trackRef.current
    if (!track) return
    const photos = Array.from(track.querySelectorAll<HTMLImageElement>('.residence-card__photo'))
    const decodedPhotos = new Set<HTMLImageElement>()
    const visiblePhotos = new Set<HTMLImageElement>()
    const threshold = 0.06
    let disposed = false
    const observer = new IntersectionObserver((entries) => {
      for (const { target, intersectionRatio } of entries) {
        if (!(target instanceof HTMLImageElement)) continue
        if (intersectionRatio < threshold) {
          visiblePhotos.delete(target)
          continue
        }
        visiblePhotos.add(target)
        revealPhoto(target)
      }
    }, { threshold })

    function revealPhoto(photo: HTMLImageElement) {
      const frame = photo.parentElement
      if (!frame || frame.dataset.photoReveal !== 'pending' || !visiblePhotos.has(photo) || !decodedPhotos.has(photo)) return
      frame.dataset.photoReveal = 'shown'
      observer.unobserve(photo)
    }

    function decodePhoto(photo: HTMLImageElement) {
      void photo.decode().then(() => {
        if (disposed) return
        decodedPhotos.add(photo)
        revealPhoto(photo)
      }, () => {})
    }

    function onPhotoLoad(event: Event) {
      if (event.target instanceof HTMLImageElement) decodePhoto(event.target)
    }

    track.addEventListener('load', onPhotoLoad, true)
    for (const photo of photos) {
      if (photo.parentElement) photo.parentElement.dataset.photoReveal = 'pending'
      if (photo.complete && photo.naturalWidth > 0) decodePhoto(photo)
      observer.observe(photo)
    }

    return () => {
      disposed = true
      observer.disconnect()
      track.removeEventListener('load', onPhotoLoad, true)
      for (const photo of photos) {
        if (photo.parentElement) delete photo.parentElement.dataset.photoReveal
      }
    }
  }, [])

  useLayoutEffect(() => {
    const track = trackRef.current
    if (!track) return
    const updateEdges = () => {
      const start = track.scrollLeft <= 2
      const end = track.scrollLeft >= track.scrollWidth - track.clientWidth - 2
      setEdges((previous) => previous.start === start && previous.end === end ? previous : { start, end })
    }
    const resize = new ResizeObserver(updateEdges)
    const captions = new IntersectionObserver((entries) => {
      entries.forEach(({ target, intersectionRatio }) => {
        if (target instanceof HTMLElement) target.dataset.captionVisible = String(intersectionRatio >= 0.85)
      })
    }, { root: track, threshold: 0.85 })
    resize.observe(track)
    track.querySelectorAll<HTMLElement>('.residence-card--preview').forEach((card) => {
      const start = Math.max(card.offsetLeft, track.scrollLeft)
      const end = Math.min(card.offsetLeft + card.offsetWidth, track.scrollLeft + track.clientWidth)
      card.dataset.captionVisible = String(end - start >= card.offsetWidth * 0.85)
      captions.observe(card)
    })
    track.addEventListener('scroll', updateEdges, { passive: true })
    updateEdges()
    return () => {
      resize.disconnect()
      captions.disconnect()
      track.removeEventListener('scroll', updateEdges)
    }
  }, [])

  function browse(direction: -1 | 1) {
    const track = trackRef.current
    if (!track) return
    const cards = Array.from(track.children, (card) => (card as HTMLElement).offsetLeft)
    const stops = cards.map((left) => left - cards[0])
    const current = track.scrollLeft
    const destination = direction === 1
      ? stops.find((left) => left > current + 3)
      : stops.reverse().find((left) => left < current - 3)
    const behavior = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth'
    track.scrollTo({ left: destination ?? (direction === 1 ? track.scrollWidth : 0), behavior })
  }

  function browseOnKey(event: KeyboardEvent<HTMLUListElement>) {
    if (event.target !== event.currentTarget || (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight')) return
    event.preventDefault()
    browse(event.key === 'ArrowLeft' ? -1 : 1)
  }

  function startDrag(event: PointerEvent<HTMLUListElement>) {
    draggedRef.current = false
    if (event.pointerType !== 'mouse' || event.button !== 0 || (edges.start && edges.end)) return
    dragRef.current = { pointer: event.pointerId, x: event.clientX, scroll: event.currentTarget.scrollLeft, moved: false }
  }

  function moveDrag(event: PointerEvent<HTMLUListElement>) {
    const drag = dragRef.current
    if (!drag || event.pointerId !== drag.pointer) return
    const delta = event.clientX - drag.x
    if (!drag.moved) {
      if (Math.abs(delta) < 7) return
      drag.moved = true
      draggedRef.current = true
      event.currentTarget.setPointerCapture(event.pointerId)
      event.currentTarget.dataset.dragging = 'true'
    }
    event.currentTarget.scrollLeft = drag.scroll - delta
  }

  function endDrag(event: PointerEvent<HTMLUListElement>) {
    const drag = dragRef.current
    if (!drag || drag.pointer !== event.pointerId) return
    dragRef.current = null
    delete event.currentTarget.dataset.dragging
    if (event.currentTarget.hasPointerCapture(event.pointerId)) event.currentTarget.releasePointerCapture(event.pointerId)
  }

  return (
    <section className="residence-catalog" id="residences" aria-labelledby="residence-catalog-title">
      <div className="residence-catalog__heading">
        <h2 id="residence-catalog-title">Choose your residence</h2>
        <p className="residence-catalog__preview-note" id="residence-catalog-preview-note">
          Concept previews use photography from the Courtyard Residence.
        </p>
        <div className="residence-catalog__controls" role="group" aria-label="Browse residences">
          <button className="icon-button" type="button" aria-label="Previous residence" aria-controls="residence-catalog-track" onClick={() => browse(-1)} disabled={edges.start}>
            <ArrowLeft aria-hidden="true" size={20} strokeWidth={1.5} />
          </button>
          <button className="icon-button" type="button" aria-label="Next residence" aria-controls="residence-catalog-track" onClick={() => browse(1)} disabled={edges.end}>
            <ArrowRight aria-hidden="true" size={20} strokeWidth={1.5} />
          </button>
        </div>
      </div>
      <ul
        className="residence-catalog__track"
        id="residence-catalog-track"
        role="list"
        aria-label="Residences and concept previews"
        aria-describedby="residence-catalog-preview-note"
        data-lenis-prevent-horizontal
        ref={trackRef}
        tabIndex={0}
        onKeyDown={browseOnKey}
        onPointerDown={startDrag}
        onPointerMove={moveDrag}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        onLostPointerCapture={endDrag}
        onPointerLeave={(event) => { if (!dragRef.current?.moved) endDrag(event) }}
        onDragStart={(event) => event.preventDefault()}
        onClickCapture={(event) => {
          if (event.detail !== 0 && draggedRef.current) event.preventDefault()
        }}
      >
        <li className="residence-card residence-card--available">
          <a className="residence-card__link" href={courtyardPath} aria-labelledby="residence-catalog-action residence-catalog-courtyard">
            <div className="residence-card__image" data-cursor>
              <CatalogPhoto {...courtyard} />
              <span className="residence-card__availability">Available now</span>
            </div>
            <div className="residence-card__caption">
              <div>
                <h3 id="residence-catalog-courtyard">{courtyard.name}</h3>
                <p>340 m² · 3 beds</p>
              </div>
              <span className="residence-card__action" id="residence-catalog-action">
                Explore house <ArrowUpRight aria-hidden="true" size={17} strokeWidth={1.6} />
              </span>
            </div>
          </a>
        </li>
        {previews.map((preview) => (
          <li className="residence-card residence-card--preview" key={preview.name}>
            <CatalogPhoto {...preview} />
            <div className="residence-card__caption">
              <div>
                <h3>{preview.name}</h3>
                <p>Concept preview</p>
              </div>
              <p className="residence-card__status">{preview.status}</p>
            </div>
          </li>
        ))}
      </ul>
    </section>
  )
}
