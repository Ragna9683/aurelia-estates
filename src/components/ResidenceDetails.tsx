import { useLayoutEffect, useRef, useState } from 'react';
import type { FormEvent, ReactNode } from 'react';
import { ArrowDownRight, ArrowUpRight } from 'lucide-react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import './residence-details.css';

gsap.registerPlugin(ScrollTrigger);

function DetailsHeading({ id, children }: { id: string; children: ReactNode }) {
  return (
    <h2 id={id} className="rd-heading">
      <span className="rd-heading-mask">
        <span className="rd-heading-line">{children}</span>
      </span>
    </h2>
  );
}

function CoastlineMap() {
  return (
    <figure className="rd-map">
      <svg viewBox="0 0 600 420" role="img" aria-labelledby="coastline-map-description">
        <title id="coastline-map-description">Illustrative map of a coastal reserve</title>
        <defs>
          <pattern id="coast-grid" width="46" height="46" patternUnits="userSpaceOnUse">
            <path d="M46 0H0V46" fill="none" stroke="currentColor" strokeOpacity=".2" />
          </pattern>
        </defs>
        <path className="rd-map-sea" d="M0 0H600V420H0Z" />
        <path
          className="rd-map-land"
          d="M0 0H379C351 49 369 89 331 122C296 153 240 151 232 186C219 236 308 240 299 289C291 329 224 317 205 349C190 375 199 396 176 420H0Z"
        />
        <path d="M0 0H600V420H0Z" fill="url(#coast-grid)" />
        <g fill="none" stroke="currentColor">
          <path d="M379 0C351 49 369 89 331 122C296 153 240 151 232 186C219 236 308 240 299 289C291 329 224 317 205 349C190 375 199 396 176 420" strokeWidth="1.5" />
          <g opacity=".67" strokeWidth=".8">
            <path d="M402 0C376 42 389 100 350 139C316 173 259 173 254 195C248 221 333 240 323 294C316 340 242 341 225 362C210 382 218 397 201 420" />
            <path d="M431 0C407 39 425 105 375 154C335 192 288 187 285 199C283 211 362 245 347 302C337 351 264 354 249 374C238 389 243 396 231 420" />
            <path d="M462 0C442 46 464 100 402 165C371 198 332 202 330 207C328 215 390 255 376 311C361 365 298 370 281 388C274 398 278 411 272 420" />
            <path d="M500 0C480 66 510 114 451 170C409 211 375 216 375 223C375 231 426 275 411 323C396 379 338 380 321 403L315 420" />
            <path d="M0 75C38 38 74 62 105 52C143 40 166 11 190 0M0 106C51 71 79 91 112 80C165 63 183 30 225 0M0 142C56 106 84 118 122 112C168 104 213 51 256 34C279 25 302 19 311 0" />
            <path d="M0 295C62 274 109 294 119 325C127 348 94 372 106 420M0 321C48 310 78 322 78 344C78 370 58 387 66 420" />
          </g>
        </g>
        <g className="rd-map-marker">
          <circle cx="188" cy="180" r="25" fill="var(--paper)" fillOpacity=".5" stroke="currentColor" strokeOpacity=".65" />
          <circle cx="188" cy="180" r="6" fill="currentColor" />
          <path d="M177 197L140 249H79" fill="none" stroke="currentColor" />
          <text x="79" y="270">THE RESIDENCE</text>
        </g>
      </svg>
      <figcaption><span>Coastal Reserve</span><span>Illustrative coastline</span></figcaption>
    </figure>
  );
}

function Specifications() {
  return (
    <section id="specs" className="rd-specs" aria-labelledby="specs-title">
      <div className="rd-specs-inner">
        <div>
          <DetailsHeading id="specs-title">Residence <em>specifications.</em></DetailsHeading>
          <dl className="rd-specs-list">
            <div><dt>Total area</dt><dd>340 m²</dd></div>
            <div><dt>Landscaped courtyard patio</dt><dd>120 m²</dd></div>
            <div><dt>Bedrooms</dt><dd>3</dd></div>
            <div><dt>Location</dt><dd>Coastal Reserve</dd></div>
          </dl>
          <a className="rd-text-link" href="#apply">Rental application <ArrowDownRight size={16} strokeWidth={1.5} /></a>
        </div>
        <CoastlineMap />
      </div>
    </section>
  );
}

const applicationKey = 'aurelia-estates:application:v1';
const emptyApplication = { fullName: '', email: '', arrival: '', departure: '', guests: '1', notes: '' };
type Application = typeof emptyApplication;

function readApplication(): Application | null {
  try {
    const saved = localStorage.getItem(applicationKey);
    if (!saved) return null;
    const fields = JSON.parse(saved) as Partial<Application> | null;
    if (!fields) return null;
    return {
      fullName: typeof fields.fullName === 'string' ? fields.fullName : '',
      email: typeof fields.email === 'string' ? fields.email : '',
      arrival: typeof fields.arrival === 'string' ? fields.arrival : '',
      departure: typeof fields.departure === 'string' ? fields.departure : '',
      guests: typeof fields.guests === 'string' ? fields.guests : '1',
      notes: typeof fields.notes === 'string' ? fields.notes : '',
    };
  } catch {
    return null;
  }
}

function dateValue(date: Date) {
  return [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, '0'),
    String(date.getDate()).padStart(2, '0'),
  ].join('-');
}

function RentalApplication() {
  const saveButton = useRef<HTMLButtonElement>(null);
  const [saved, setSaved] = useState(readApplication);
  const [fields, setFields] = useState(() => saved ?? emptyApplication);
  const [status, setStatus] = useState(saved ? 'A saved application is loaded.' : '');
  const baseline = saved ?? emptyApplication;
  const hasUnsavedChanges = (Object.keys(fields) as (keyof Application)[])
    .some((field) => fields[field] !== baseline[field]);

  useLayoutEffect(() => {
    if (!hasUnsavedChanges) return;

    function warnBeforeLeaving(event: BeforeUnloadEvent) {
      event.preventDefault();
      event.returnValue = true;
    }

    window.addEventListener('beforeunload', warnBeforeLeaving);
    return () => window.removeEventListener('beforeunload', warnBeforeLeaving);
  }, [hasUnsavedChanges]);

  const today = dateValue(new Date());
  const earliestDeparture = new Date((fields.arrival || today) + 'T12:00:00');
  earliestDeparture.setDate(earliestDeparture.getDate() + 1);

  function update(field: keyof Application, value: string) {
    setFields((previous) => ({ ...previous, [field]: value }));
    setStatus('');
  }

  function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    try {
      localStorage.setItem(applicationKey, JSON.stringify(fields));
      setSaved(fields);
      setStatus('Application saved in this browser.');
    } catch {
      setStatus('This browser could not save the application. Your entries are still in the form.');
    }
  }

  function clearSaved() {
    try {
      localStorage.removeItem(applicationKey);
      setSaved(null);
      setFields(emptyApplication);
      setStatus('Saved application cleared.');
      saveButton.current?.focus();
    } catch {
      setStatus('This browser could not clear the saved application.');
    }
  }

  return (
    <section id="apply" className="rd-apply" aria-labelledby="apply-title">
      <div className="rd-apply-inner">
        <div className="rd-apply-intro">
          <DetailsHeading id="apply-title">Apply to <em>stay.</em></DetailsHeading>
          <p>Prepare a rental application for The Courtyard Residence.</p>
          <div className="rd-rate"><strong>Rent on inquiry</strong></div>
        </div>
        <form className="rd-request-form" aria-label="Rental application" aria-describedby="application-disclosure" onSubmit={save}>
          <div className="rd-form-grid">
            <label>
              Full name
              <input type="text" name="fullName" required autoComplete="name" value={fields.fullName} onChange={(event) => update('fullName', event.target.value)} />
            </label>
            <label>
              Email address
              <input type="email" name="email" required autoComplete="email" value={fields.email} onChange={(event) => update('email', event.target.value)} />
            </label>
            <label>
              Check-in
              <input type="date" name="arrival" required min={today} value={fields.arrival} onChange={(event) => update('arrival', event.target.value)} />
            </label>
            <label>
              Check-out
              <input type="date" name="departure" required min={dateValue(earliestDeparture)} value={fields.departure} onChange={(event) => update('departure', event.target.value)} />
            </label>
            <label>
              Guests
              <input type="number" name="guests" required min="1" step="1" inputMode="numeric" value={fields.guests} onChange={(event) => update('guests', event.target.value)} />
            </label>
            <label className="rd-form-notes">
              <span>Additional notes <small>Optional</small></span>
              <textarea name="notes" rows={3} value={fields.notes} onChange={(event) => update('notes', event.target.value)} />
            </label>
          </div>
          <p id="application-disclosure" className="rd-form-disclosure">This preview saves your application in this browser only.</p>
          <div className="rd-form-actions">
            <button className="rd-save" type="submit" ref={saveButton}>Save application <ArrowUpRight size={17} strokeWidth={1.6} /></button>
            {saved && <button className="rd-clear" type="button" onClick={clearSaved}>Clear saved application</button>}
          </div>
          <p className="rd-form-status" role="status">{status}</p>
        </form>
      </div>
    </section>
  );
}

export default function ResidenceDetails() {
  const details = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const scope = details.current;
    if (!scope) return;
    const motion = gsap.matchMedia(scope);

    motion.add('(prefers-reduced-motion: no-preference)', () => {
      scope.querySelectorAll<HTMLElement>('.rd-heading-line').forEach((line) => {
        gsap.fromTo(line, { yPercent: 100 }, {
          yPercent: 0,
          duration: 1.1,
          ease: 'power4.out',
          scrollTrigger: { trigger: line.parentElement, start: 'top 94%', once: true },
        });
      });
    });

    return () => motion.revert();
  }, []);

  return (
    <div ref={details}>
      <Specifications />
      <RentalApplication />
    </div>
  );
}
