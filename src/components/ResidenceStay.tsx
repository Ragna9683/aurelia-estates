import { useLayoutEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { ArrowDownRight } from 'lucide-react'
import SafeImage from './SafeImage'
import './residence-stay.css'

gsap.registerPlugin(ScrollTrigger)

export default function ResidenceStay() {
  const photograph = useRef<HTMLDivElement>(null)

  useLayoutEffect(() => {
    const frame = photograph.current
    if (!frame) return

    const motion = gsap.matchMedia()
    motion.add('(prefers-reduced-motion: no-preference)', () => {
      gsap.fromTo(frame, { clipPath: 'inset(0% 0% 9% 0%)' }, {
        clipPath: 'inset(0% 0% 0% 0%)',
        duration: .8,
        ease: 'power3.out',
        immediateRender: false,
        clearProps: 'clipPath',
        scrollTrigger: { trigger: frame, start: 'top 92%', once: true },
      })
    })

    return () => motion.revert()
  }, [])

  return (
    <section className="residence-stay" id="stay" aria-labelledby="stay-title">
      <div className="residence-stay-inner">
        <div className="residence-stay-heading">
          <h2 id="stay-title">A slower kind <em>of stay</em></h2>
          <p>The courtyard, pool and dining terrace are linked by a shaded stone passage.</p>
        </div>

        <div className="residence-stay-photo" ref={photograph}>
          <SafeImage
            src="/images/19_interior_12.jpg"
            alt="Pool, stone colonnade and dining table beneath the timber canopy"
            width={2000}
            height={917}
          />
        </div>

        <div className="residence-stay-notes">
          <div>
            <h3>Morning in the shade</h3>
            <p>Take your coffee into the courtyard. From the stone passage, the olive tree is still in view.</p>
          </div>
          <div>
            <h3>Afternoons by the pool</h3>
            <p>Take a swim, then read beneath the timber pergola where the pool terrace gives way to shade.</p>
          </div>
          <div>
            <h3>Dinner under the canopy</h3>
            <p>Set the long table beneath the woven pendants and stay outdoors as the evening cools.</p>
          </div>
        </div>

        <a className="residence-stay-link" href="#specs">
          See residence details
          <ArrowDownRight size={17} strokeWidth={1.5} aria-hidden="true" />
        </a>
      </div>
    </section>
  )
}
