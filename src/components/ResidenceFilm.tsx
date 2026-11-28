import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type MouseEvent } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { ArrowLeft, ArrowRight, ArrowUpRight, Layers3, Plus, X } from 'lucide-react'
import { filmChapters, filmFrames, pairedFrameTitles, type FilmPhoto } from '../data/film'
import { filmDetails, type FilmDetail } from '../data/filmDetails'
import SafeImage from './SafeImage'
import './residence-film.css'

type SelectedDetail = { photo: FilmPhoto; detail: FilmDetail }
type DetailView = 'list' | SelectedDetail
type FilmSwipe = {
  identifier: number
  x: number
  y: number
  travel: number
  origin: number
  anchor: number
  startedAt: number
  captured: boolean
}
const lastFrame = filmFrames.length - 1
const format = (value: number) => Number(value.toFixed(4))
const smooth = (value: number) => value * value * (3 - 2 * value)

function numberLabel(number: number) {
  return String(number).padStart(2, '0')
}

export default function ResidenceFilm() {
  const film = useRef<HTMLElement>(null)
  const stage = useRef<HTMLDivElement>(null)
  const detailDialog = useRef<HTMLDialogElement>(null)
  const layers = useRef<Array<HTMLDivElement | null>>([])
  const current = useRef(0)
  const destination = useRef<number | null>(null)
  const selectFrame = useRef<(index: number) => void>(() => {})
  const returnFocus = useRef<HTMLElement | null>(null)
  const menuClosedOnScroll = useRef(false)
  const [frameIndex, setFrameIndex] = useState(0)
  const [photoIndex, setPhotoIndex] = useState(0)
  const [detailView, setDetailView] = useState<DetailView | null>(null)
  const [devMode, setDevMode] = useState(false)
  const frame = filmFrames[frameIndex]
  const chapter = filmChapters.filter((item) => item.frame <= frameIndex).at(-1) ?? filmChapters[0]
  const detailCount = frame.reduce((total, photo) => total + (filmDetails[photo.number]?.length ?? 0), 0)

  function moveBy(direction: number) {
    selectFrame.current((destination.current ?? current.current) + direction)
  }

  useLayoutEffect(() => {
    const root = film.current
    const stageElement = stage.current
    if (!root || !stageElement) return
    const screen = stageElement

    const settings = gsap.matchMedia(root)
    settings.add({
      motion: '(prefers-reduced-motion: no-preference)',
      reduced: '(prefers-reduced-motion: reduce)',
    }, (context) => {
      const reduced = Boolean(context.conditions?.reduced)
      const scenes = layers.current.map((layer) => layer && {
        layer,
        camera: layer.querySelector<HTMLElement>('.film-composition')!,
        images: layer.querySelectorAll('img'),
        badges: layer.querySelectorAll<HTMLElement>('.film-pin-icon'),
      })
      const prepared = new Set<number>()
      const preparing = new Set<number>()
      let alive = true
      let shown = [0]
      let pinsOn: number | undefined
      let spring: gsap.core.Tween | undefined
      let crossing: gsap.core.Tween | undefined
      let position = current.current
      let scrollPosition = position
      let seek: number | undefined
      let swipe: FilmSwipe | undefined
      let swipeTarget: number | undefined
      let swipeFinish: gsap.core.Tween | undefined
      let lastWheelAt = -Infinity
      const distance = () => Math.max(1, root.offsetHeight - screen.offsetHeight)
      const sectionTop = () => root.getBoundingClientRect().top + window.scrollY

      function display(indexes: number[]) {
        if (indexes.length === shown.length && indexes.every((index, position) => index === shown[position])) return
        for (const index of shown) {
          const scene = scenes[index]
          if (scene && !indexes.includes(index)) scene.layer.style.visibility = 'hidden'
        }
        for (const index of indexes) {
          const scene = scenes[index]
          if (scene) scene.layer.style.visibility = 'visible'
        }
        shown = indexes
      }

      function activate(index: number) {
        if (index === current.current) return
        current.current = index
        if (detailDialog.current?.open) {
          menuClosedOnScroll.current = true
          detailDialog.current.close()
        }
        setPhotoIndex(0)
        setFrameIndex(index)
      }

      function revealPins(index: number) {
        if (index === pinsOn) return
        spring?.kill()
        if (pinsOn !== undefined && pinsOn >= 0) {
          scenes[pinsOn]?.badges.forEach((badge) => badge.style.removeProperty('transform'))
        }
        const animate = pinsOn !== undefined && !reduced
        pinsOn = index
        screen.dataset.pins = String(index >= 0)

        const badges = scenes[index]?.badges
        if (animate && badges?.length) {
          spring = gsap.fromTo(badges, { scale: 0.45 }, {
            scale: 1,
            duration: 0.52,
            ease: 'back.out(1.35)',
            stagger: 0.035,
            clearProps: 'transform',
          })
        }
      }

      function removeShutter(layer: HTMLElement) {
        delete layer.dataset.shutter
        layer.style.removeProperty('--shutter-edge')
        layer.style.removeProperty('--shutter-feather')
        layer.style.removeProperty('clip-path')
      }

      function settle(index: number) {
        const scene = scenes[index]
        if (!scene) return
        if (shown.length !== 1 || shown[0] !== index || screen.dataset.curtain !== 'false') {
          display([index])
          removeShutter(scene.layer)
          scene.layer.style.zIndex = '0'
          scene.camera.style.transform = 'none'
          scene.camera.style.filter = 'none'
          screen.dataset.curtain = 'false'
        }
        activate(index)
        revealPins(index)
      }

      function paintCurtain(from: number, to: number, travel: number) {
        const previous = scenes[from]
        const next = scenes[to]
        if (!previous || !next) return
        const progress = smooth(travel)
        const remaining = 1 - progress
        const edge = 100 * remaining
        const feather = 2.5 * Math.sin(Math.PI * progress)

        display([from, to])
        screen.dataset.curtain = 'true'
        previous.layer.style.zIndex = '0'
        if (previous.layer.dataset.shutter !== undefined) removeShutter(previous.layer)
        previous.camera.style.transform = `translate3d(0, ${format(-1.6 * progress)}%, 0) scale(${format(1 - 0.016 * progress)})`
        previous.camera.style.filter = `brightness(${format(1 - 0.19 * progress)})`

        next.layer.style.zIndex = '1'
        next.layer.dataset.shutter = ''
        next.layer.style.setProperty('--shutter-edge', `${format(edge)}%`)
        next.layer.style.setProperty('--shutter-feather', `${format(feather)}%`)
        next.layer.style.clipPath = `inset(${format(Math.max(0, edge - feather))}% 0% 0% 0%)`
        next.camera.style.transform = `translate3d(0, ${format(3.6 * remaining)}%, 0) scale(${format(1 + 0.032 * remaining)})`
        next.camera.style.filter = `brightness(${format(1 - 0.07 * remaining)})`
        activate(progress >= 0.62 ? to : from)
        revealPins(progress >= 0.82 ? to : -1)
      }

      function prepare(index: number) {
        if (preparing.has(index) || prepared.has(index)) return
        const images = scenes[index]?.images
        if (!images) return
        preparing.add(index)
        void Promise.all(Array.from(images, (image) => {
          image.loading = 'eager'
          return image.decode().catch(() => undefined)
        })).then(() => {
          prepared.add(index)
          preparing.delete(index)
        })
      }

      function paintPosition(at: number) {
        const base = Math.floor(at)
        const next = Math.min(base + 1, lastFrame)
        const travel = gsap.utils.clamp(0, 1, (at - base - 0.12) / 0.76)
        const hold = reduced ? Math.round(at) : travel === 0 || base === next ? base : travel === 1 ? next : null
        if (hold === null) {
          if (!prepared.has(base) || !prepared.has(next)) return false
          paintCurtain(base, next, travel)
        } else {
          if (!prepared.has(hold)) return false
          settle(hold)
        }
        return true
      }

      function trackScroll(progress: number) {
        const next = progress * lastFrame
        if (!swipe?.captured && !swipeFinish && !crossing && destination.current === null
          && performance.now() - lastWheelAt > 220 && Math.abs(next - scrollPosition) > 1.85) {
          // A restored history position or an intentional seek must resume there.
          // Wheel and local touch input travel through each intervening frame instead.
          seek = Math.round(next)
        }
        scrollPosition = next
      }

      const trigger = ScrollTrigger.create({
        trigger: root,
        start: 'top top',
        end: () => `+=${distance()}`,
        onUpdate: ({ progress }) => trackScroll(progress),
        onRefresh: ({ progress }) => trackScroll(progress),
      })
      scrollPosition = gsap.utils.clamp(0, lastFrame, (window.scrollY - sectionTop()) * lastFrame / distance())

      function scrollToPosition(at: number) {
        const top = trigger.start + (trigger.end - trigger.start) * at / lastFrame
        window.scrollTo({ top, behavior: 'instant' })
        trigger.update()
        scrollPosition = at
      }

      function stopSwipeFinish() {
        swipeFinish?.kill()
        swipeFinish = undefined
        swipeTarget = undefined
      }

      function handleWheel(event: WheelEvent) {
        if (event.ctrlKey) return
        lastWheelAt = performance.now()
        seek = undefined
        stopSwipeFinish()
      }

      function handleTouchStart(event: TouchEvent) {
        if (event.touches.length !== 1) {
          swipe = undefined
          return
        }
        if (event.target instanceof Element && event.target.closest('select, input, textarea, [contenteditable]')) return
        if (window.scrollY < trigger.start - 2 || window.scrollY > trigger.end + 2 || destination.current !== null) return
        const point = event.touches[0]
        swipe = {
          identifier: point.identifier,
          x: point.clientX,
          y: point.clientY,
          travel: 0,
          origin: scrollPosition,
          anchor: swipeTarget ?? Math.round(scrollPosition),
          startedAt: event.timeStamp,
          captured: false,
        }
      }

      function handleTouchMove(event: TouchEvent) {
        if (!swipe) return
        if (event.touches.length !== 1 || !event.cancelable) {
          swipe = undefined
          return
        }
        const point = event.touches[0]
        if (point.identifier !== swipe.identifier) return
        const travel = swipe.y - point.clientY
        if (!swipe.captured) {
          const horizontal = Math.abs(point.clientX - swipe.x)
          if (Math.max(Math.abs(travel), horizontal) < 8) return
          const leavesFilm = (travel < 0 && swipe.origin < 0.014)
            || (travel > 0 && swipe.origin > lastFrame - 0.014)
          if (horizontal > Math.abs(travel) || leavesFilm) {
            swipe = undefined
            return
          }
          stopSwipeFinish()
          seek = undefined
          swipe.captured = true
        }
        event.preventDefault()
        swipe.travel = travel
        const interval = (trigger.end - trigger.start) / lastFrame
        const pulled = (travel / Math.max(1, interval)) * 0.92
        const at = gsap.utils.clamp(
          Math.max(0, swipe.anchor - 1),
          Math.min(lastFrame, swipe.anchor + 1),
          swipe.origin + pulled,
        )
        scrollToPosition(at)
      }

      function handleTouchEnd(event: TouchEvent) {
        const finished = swipe
        swipe = undefined
        if (!finished?.captured) return
        const travel = Math.abs(finished.travel)
        const quick = travel / Math.max(1, event.timeStamp - finished.startedAt) > 0.48
        const advance = event.type !== 'touchcancel' && travel >= (quick ? 34 : 65)
        const desired = finished.anchor + (advance ? Math.sign(finished.travel) : 0)
        const target = gsap.utils.clamp(0, lastFrame, desired)
        const released = { frame: scrollPosition }
        swipeTarget = target
        swipeFinish = gsap.to(released, {
          frame: target,
          duration: 0.42 + Math.min(0.35, Math.abs(target - scrollPosition) * 0.35),
          ease: 'sine.out',
          onUpdate: () => scrollToPosition(released.frame),
          onComplete: () => {
            swipeFinish = undefined
            swipeTarget = undefined
          },
        })
      }

      function cross(from: number, to: number, chapterChange: boolean) {
        const shutter = { travel: 0 }
        if (chapterChange) scrollToPosition(to)
        paintCurtain(from, to, 0)
        crossing = gsap.to(shutter, {
          travel: 1,
          duration: chapterChange ? 1.16 : 0.92,
          ease: 'none',
          onUpdate: () => paintCurtain(from, to, shutter.travel),
          onComplete: () => {
            crossing = undefined
            position = to
            if (chapterChange && destination.current === to) destination.current = null
            settle(to)
          },
        })
      }

      function tick(_time: number, elapsed: number) {
        if (!alive || crossing) return
        const chapterTarget = destination.current
        const goal = chapterTarget ?? seek ?? scrollPosition
        const nearest = Math.round(position)
        const anticipated = Math.round(goal)
        prepare(Math.floor(goal))
        prepare(Math.ceil(goal))
        prepare(nearest)

        if (reduced) {
          if (!prepared.has(anticipated)) return
          seek = undefined
          if (chapterTarget !== null) {
            scrollToPosition(anticipated)
            destination.current = null
          }
          position = anticipated
          settle(anticipated)
          return
        }

        const goingFar = chapterTarget !== null || seek !== undefined
        const target = goingFar ? nearest : goal
        const difference = target - position
        if (Math.abs(difference) > 0.001) {
          // Lenis owns normal easing. Limit only the largest interval jumps so a fast
          // wheel or touch input cannot leap across most of a reveal in one paint.
          const limit = 1.76 * Math.min(elapsed, 32) / 1000
          const moved = position + gsap.utils.clamp(-limit, limit, difference)
          const base = Math.floor(moved)
          prepare(base)
          prepare(Math.min(base + 1, lastFrame))
          if (paintPosition(moved)) position = moved
          return
        }

        if (!goingFar || !prepared.has(anticipated)) return
        seek = undefined
        if (nearest === anticipated) {
          if (chapterTarget !== null) scrollToPosition(anticipated)
          destination.current = null
          return
        }
        cross(nearest, anticipated, chapterTarget !== null)
      }

      selectFrame.current = (requested) => {
        const to = gsap.utils.clamp(0, lastFrame, requested)
        swipe = undefined
        seek = undefined
        stopSwipeFinish()
        destination.current = to
        prepare(to)
      }

      settle(position)
      prepare(position)
      prepare(Math.min(position + 1, lastFrame))
      gsap.ticker.add(tick)
      if (!reduced) {
        screen.addEventListener('wheel', handleWheel, { passive: true })
        screen.addEventListener('touchstart', handleTouchStart, { passive: true })
        screen.addEventListener('touchmove', handleTouchMove, { passive: false })
        screen.addEventListener('touchend', handleTouchEnd, { passive: true })
        screen.addEventListener('touchcancel', handleTouchEnd, { passive: true })
      }
      return () => {
        alive = false
        gsap.ticker.remove(tick)
        screen.removeEventListener('wheel', handleWheel)
        screen.removeEventListener('touchstart', handleTouchStart)
        screen.removeEventListener('touchmove', handleTouchMove)
        screen.removeEventListener('touchend', handleTouchEnd)
        screen.removeEventListener('touchcancel', handleTouchEnd)
        stopSwipeFinish()
        crossing?.kill()
        spring?.kill()
        destination.current = null
        selectFrame.current = () => {}
        delete screen.dataset.pins
        delete screen.dataset.curtain
        for (const scene of scenes) {
          if (scene) removeShutter(scene.layer)
          scene?.layer.style.removeProperty('visibility')
          scene?.layer.style.removeProperty('z-index')
          scene?.camera.removeAttribute('style')
          scene?.badges.forEach((badge) => badge.style.removeProperty('transform'))
        }
      }
    })
    return () => settings.revert()
  }, [])

  useEffect(() => {
    function keyDown(event: KeyboardEvent) {
      if (event.altKey || event.ctrlKey || event.metaKey || event.repeat) return
      if (event.target instanceof HTMLElement && (event.target.closest('input, select, textarea, [contenteditable]') || detailDialog.current?.open)) return
      const bounds = stage.current?.getBoundingClientRect()
      if (!bounds || bounds.top < -10 || bounds.bottom < innerHeight * 0.94) return
      if (event.key.toLowerCase() === 'd') setDevMode((value) => !value)
      if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
        event.preventDefault()
        moveBy(event.key === 'ArrowRight' ? 1 : -1)
      }
    }
    window.addEventListener('keydown', keyDown)
    return () => window.removeEventListener('keydown', keyDown)
  }, [])

  useEffect(() => {
    if (detailView && detailDialog.current && !detailDialog.current.open) {
      detailDialog.current.showModal()
    }
  }, [detailView])

  function openDetails(event: MouseEvent<HTMLButtonElement>, value: DetailView) {
    returnFocus.current = event.currentTarget
    setDetailView(value)
  }

  function printCoordinates(event: MouseEvent<HTMLElement>, photo: FilmPhoto) {
    if (!devMode || (event.target instanceof Element && event.target.closest('button'))) return
    const rect = event.currentTarget.getBoundingClientRect()
    const x = `${((event.clientX - rect.left) / rect.width * 100).toFixed(1)}%`
    const y = `${((event.clientY - rect.top) / rect.height * 100).toFixed(1)}%`
    console.info(`Photo ${numberLabel(photo.number)}`, { x, y })
  }

  return (
    <section
      id="walkthrough"
      ref={film}
      className="residence-film"
      aria-label="The Courtyard Residence photo walkthrough"
      style={{ '--frame-count': lastFrame } as CSSProperties}
    >
      <div className="film-stage" ref={stage}>
        <div className="film-visual">
          {filmFrames.map((pair, index) => {
            const active = index === frameIndex
            const ratios = pair.map((photo) => photo.width / photo.height)
            return (
              <div
                key={pair[0].number}
                className="film-frame"
                data-pair={pair.length > 1 ? 'true' : undefined}
                ref={(element) => { layers.current[index] = element }}
                inert={!active}
                aria-hidden={!active}
                style={{
                  '--ratio-sum': ratios.reduce((total, ratio) => total + ratio, 0),
                  '--ratio-max': Math.max(...ratios),
                } as CSSProperties}
              >
                <div className="film-composition">
                  {pair.map((photo, imageIndex) => (
                    <figure
                      key={photo.number}
                      className="film-photo"
                      data-photo={photo.number}
                      style={{ '--photo-ratio': ratios[imageIndex] } as CSSProperties}
                      onClick={(event) => printCoordinates(event, photo)}
                    >
                      <SafeImage src={photo.file} alt={photo.title} width={photo.width} height={photo.height}
                        loading={Math.abs(index - frameIndex) <= 2 ? 'eager' : 'lazy'} fetchPriority={index === 0 ? 'high' : 'auto'} />
                      {filmDetails[photo.number]?.map((detail) => (
                        <button
                          key={detail.title}
                          className="film-pin"
                          type="button"
                          style={{ '--pin-x': `${detail.x}%`, '--pin-y': `${detail.y}%` } as CSSProperties}
                          aria-label={`${photo.title}: ${detail.title}`}
                          onClick={(event) => {
                            setPhotoIndex(imageIndex)
                            openDetails(event, { photo, detail })
                          }}
                        >
                          <span className="film-pin-icon"><Plus size={16} strokeWidth={1.7} aria-hidden="true" /></span>
                        </button>
                      ))}
                    </figure>
                  ))}
                </div>
              </div>
            )
          })}
          {devMode && <span className="film-dev" role="status">Dev Mode</span>}
        </div>

        <div className="film-console">
          <div className="film-caption">
            <span className="film-caption-title">{pairedFrameTitles[frame[0].number] ?? frame[0].title}</span>
            <span className="film-caption-index">Frame {frameIndex + 1} of {filmFrames.length}</span>
          </div>
          <nav className="film-chapters" aria-label="Walkthrough chapters">
            {filmChapters.map((item) => (
              <button key={item.name} type="button" aria-current={chapter.name === item.name ? 'step' : undefined}
                onClick={() => selectFrame.current(item.frame)}>{item.name}</button>
            ))}
          </nav>
          <label className="film-chapters-select">
            <span className="film-sr-only">Walkthrough chapter</span>
            <select value={chapter.frame} onChange={(event) => selectFrame.current(Number(event.target.value))}>
              {filmChapters.map((item) => <option key={item.name} value={item.frame}>{item.name}</option>)}
            </select>
          </label>
          <div className="film-actions">
            {detailCount > 0 && (
              <button className="film-detail-button" type="button" onClick={(event) => openDetails(event, 'list')}>
                <Layers3 size={16} aria-hidden="true" /> <span>{detailCount} details</span>
              </button>
            )}
            <button className="film-arrow" type="button" aria-label="Previous frame" disabled={frameIndex === 0} onClick={() => moveBy(-1)}>
              <ArrowLeft size={18} strokeWidth={1.5} aria-hidden="true" />
            </button>
            {frameIndex === lastFrame ? (
              <a className="film-arrow" href="#stay" aria-label="Continue to The stay"><ArrowUpRight size={18} strokeWidth={1.5} aria-hidden="true" /></a>
            ) : (
              <button className="film-arrow" type="button" aria-label="Next frame" onClick={() => moveBy(1)}>
                <ArrowRight size={18} strokeWidth={1.5} aria-hidden="true" />
              </button>
            )}
          </div>
          <div className="film-meter" aria-hidden="true"><span style={{ width: `${(frameIndex + 1) / filmFrames.length * 100}%` }} /></div>
        </div>
      </div>
      <dialog
        ref={detailDialog}
        className="film-dialog"
        aria-label="Photograph details"
        onClick={(event) => { if (event.currentTarget === event.target) event.currentTarget.close() }}
        onClose={() => {
          setDetailView(null)
          if (!menuClosedOnScroll.current) returnFocus.current?.focus({ preventScroll: true })
          menuClosedOnScroll.current = false
          returnFocus.current = null
        }}
      >
        {detailView && (
          <div className="film-dialog-inner">
            <button type="button" className="film-dialog-close" aria-label="Close photograph details" onClick={() => detailDialog.current?.close()}>
              <X size={21} strokeWidth={1.5} aria-hidden="true" />
            </button>
            {detailView === 'list' ? (
              <>
                <h2>Photograph details</h2>
                {frame.length > 1 && (
                  <div className="film-detail-photos" aria-label="Choose a photograph">
                    {frame.map((photo, index) => (
                      <button key={photo.number} type="button" aria-pressed={index === photoIndex} onClick={() => setPhotoIndex(index)}>{photo.title}</button>
                    ))}
                  </div>
                )}
                <ul className="film-detail-list">
                  {filmDetails[frame[photoIndex]?.number]?.map((detail) => (
                    <li key={detail.title}><button type="button" onClick={() => setDetailView({ photo: frame[photoIndex], detail })}>{detail.title}<ArrowUpRight size={16} aria-hidden="true" /></button></li>
                  )) ?? <li>This view has no annotated details.</li>}
                </ul>
              </>
            ) : (
              <>
                <p className="film-dialog-caption">{detailView.photo.title}</p>
                <h2>{detailView.detail.title}</h2>
                <p className="film-dialog-description">{detailView.detail.description}</p>
                <button type="button" className="film-detail-back" onClick={() => setDetailView('list')}><ArrowLeft size={16} aria-hidden="true" /> All details for this frame</button>
              </>
            )}
          </div>
        )}
      </dialog>
    </section>
  )
}
