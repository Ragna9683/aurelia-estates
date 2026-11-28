import type { Ref } from 'react'
import './brand-intro.css'

type BrandIntroProps = {
  ref?: Ref<HTMLDivElement>
}

export default function BrandIntro({ ref }: BrandIntroProps) {
  return (
    <div ref={ref} className="route-curtain brand-intro" aria-hidden="true">
      <div className="brand-intro__signature">
        <svg className="brand-intro__seal" viewBox="0 0 64 72" fill="none">
          <path
            className="brand-intro__line brand-intro__perimeter"
            d="M32 4C15.3 4 4 17.5 4 36.2C4 54.2 15.5 68 32 68C48.5 68 60 54.2 60 36.2C60 17.5 48.7 4 32 4Z"
            pathLength="1"
          />
          <path className="brand-intro__line brand-intro__stem" d="M19.5 46.3L31.7 18.6" pathLength="1" />
          <path className="brand-intro__line brand-intro__downstroke" d="M31.7 18.6L44.4 46.3" pathLength="1" />
          <path className="brand-intro__line brand-intro__detail" d="M24.6 35H39.1" pathLength="1" />
          <path className="brand-intro__line brand-intro__detail" d="M15.6 46.3H23.6M40.4 46.3H48.5" pathLength="1" />
        </svg>
        <div className="brand-intro__wordmark">
          Aurelia<span>Estates</span>
        </div>
      </div>
    </div>
  )
}
