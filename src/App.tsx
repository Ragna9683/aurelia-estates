import { useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { ArrowUp, ArrowUpRight } from 'lucide-react'
import { CollectionHero, HouseApproach } from './components/CameraScenes'
import BrandIntro from './components/BrandIntro'
import EstateCursor from './components/EstateCursor'
import SiteHeader from './components/SiteHeader'
import ResidenceCatalog from './components/ResidenceCatalog'
import ResidenceFilm from './components/ResidenceFilm'
import ResidenceStay from './components/ResidenceStay'
import ResidenceDetails from './components/ResidenceDetails'
import { courtyardPath, homePath } from './routes'
import useEstateNavigation from './useEstateNavigation'

gsap.registerPlugin(ScrollTrigger)

export default function App() {
  const curtain = useRef<HTMLDivElement>(null)
  const { residencePage, section } = useEstateNavigation(curtain)

  return (
    <>
      <a className="skip-link" href="#content">Skip to content</a>
      <EstateCursor />
      <BrandIntro ref={curtain} />
      <SiteHeader residencePage={residencePage} section={section} />
      <main id="content">
        {residencePage ? (
          <>
            <HouseApproach />
            <ResidenceFilm />
            <ResidenceStay />
            <ResidenceDetails />
          </>
        ) : (
          <>
            <CollectionHero />
            <ResidenceCatalog />
          </>
        )}
      </main>
      <footer className="site-footer">
        <div className="footer-wordmark" aria-hidden="true">Aurelia Estates</div>
        <div className="footer-directory">
          <div>
            <p className="footer-address">{residencePage ? 'The Courtyard Residence' : 'Architectural residences'}</p>
            <p className="footer-location">{residencePage ? 'Coastal Reserve' : 'Explore the rental collection'}</p>
          </div>
          <nav aria-label="Footer">
            <a href={residencePage ? `${homePath}#residences` : '#residences'}>Residences</a>
            <a href={residencePage ? '#walkthrough' : courtyardPath}>Walkthrough</a>
            {residencePage && <a href="#stay">The stay</a>}
            <a href={residencePage ? '#specs' : `${courtyardPath}#specs`}>Specs &amp; Rent</a>
          </nav>
          <a className="footer-cta" href={residencePage ? '#apply' : '#residences'}>
            {residencePage ? 'Apply to rent' : 'Browse residences'} <ArrowUpRight size={17} aria-hidden="true" />
          </a>
        </div>
        <div className="footer-meta">
          <span>© Aurelia Estates</span>
          <span>Concept listing · Photography © Pol Viladoms · <a href="https://www.archdaily.com/1148800/mediterranean-house-dom-arquitectura">Mediterranean House by Dom Arquitectura</a></span>
          <a href="#top">Back to top <ArrowUp size={15} aria-hidden="true" /></a>
        </div>
      </footer>
    </>
  )
}
