import { useRef, useState } from 'react'
import { ArrowUpRight, Menu, X } from 'lucide-react'
import { courtyardPath, homePath } from '../routes'

export default function SiteHeader({ residencePage, section }: { residencePage: boolean; section: string }) {
  const [open, setOpen] = useState(false)
  const menu = useRef<HTMLButtonElement>(null)
  const navItems = [
    { href: residencePage ? `${homePath}#residences` : '#residences', label: 'Residences', id: 'residences' },
    { href: residencePage ? '#walkthrough' : courtyardPath, label: 'Walkthrough', id: 'walkthrough' },
    { href: residencePage ? '#specs' : `${courtyardPath}#specs`, label: 'Specs & Rent', id: 'specs' },
  ]

  return (
    <header className="site-header" onKeyDown={(event) => {
      if (event.key === 'Escape' && open) {
        setOpen(false)
        menu.current?.focus()
      }
    }}>
      <a className="wordmark" href={residencePage ? homePath : '#top'} aria-label="Aurelia Estates, home" onClick={() => setOpen(false)}>
        <span className="wordmark-seal" aria-hidden="true">A</span>
        <span className="wordmark-name" aria-hidden="true">Aurelia<span>Estates</span></span>
      </a>
      <nav id="main-navigation" className="header-navigation" aria-label="Main navigation" data-open={open}>
        {navItems.map((item) => (
          <a key={item.href} href={item.href} aria-current={section === item.id ? 'location' : undefined}
            onClick={() => setOpen(false)}><span>{item.label}</span></a>
        ))}
      </nav>
      <div className="header-actions">
        <a className="header-cta" href={residencePage ? '#apply' : '#residences'} onClick={() => setOpen(false)}>
          {residencePage ? 'Apply to rent' : 'Explore homes'} <ArrowUpRight size={15} strokeWidth={1.6} aria-hidden="true" />
        </a>
        <button ref={menu} type="button" className="menu-toggle icon-button" aria-controls="main-navigation"
          aria-expanded={open} aria-label={open ? 'Close navigation' : 'Open navigation'} onClick={() => setOpen(!open)}>
          {open ? <X size={21} aria-hidden="true" /> : <Menu size={21} aria-hidden="true" />}
        </button>
      </div>
    </header>
  )
}
