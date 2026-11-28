import { useEffect, useMemo, useState } from 'react'
import {
  Check,
  Clock,
  MapPin,
  Phone,
  Scissors,
  Star,
  X,
} from '@phosphor-icons/react'
import { detectLang, useDict, type Lang } from './i18n'

type ServiceId = 'classicCut' | 'skinFade' | 'beardTrim' | 'hotTowel' | 'cutBeard' | 'kidsCut'
type BarberId = 'marcus' | 'tony' | 'sam'

const SERVICES: { id: ServiceId; price: string; mins: number }[] = [
  { id: 'classicCut', price: '$25', mins: 45 },
  { id: 'skinFade', price: '$30', mins: 45 },
  { id: 'beardTrim', price: '$18', mins: 30 },
  { id: 'hotTowel', price: '$35', mins: 45 },
  { id: 'cutBeard', price: '$45', mins: 60 },
  { id: 'kidsCut', price: '$20', mins: 30 },
]

const BARBERS: { id: BarberId; initials: string; rating: string; years: number }[] = [
  { id: 'marcus', initials: 'M', rating: '4.9', years: 10 },
  { id: 'tony', initials: 'T', rating: '4.8', years: 15 },
  { id: 'sam', initials: 'S', rating: '4.9', years: 8 },
]

const TIMES = ['09:00', '10:00', '11:00', '12:00', '13:00', '14:00', '15:00', '16:00', '17:00', '18:00', '19:00']

interface Booking {
  ref: string
  serviceId: ServiceId
  barberId: BarberId
  date: string
  time: string
  name: string
  phone: string
}

const BOOKINGS_KEY = 'barber-shop-bookings'

function loadBookings(): Booking[] {
  try {
    const raw = localStorage.getItem(BOOKINGS_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw) as Booking[]
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

function isSlotBooked(dateIso: string, time: string): boolean {
  // Deterministic demo pattern: ~1 in 3 slots is already taken.
  let h = 0
  for (const c of `${dateIso}|${time}`) h = (h * 31 + c.charCodeAt(0)) % 997
  return h % 3 === 0
}

function makeRef(): string {
  const chars = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'
  let s = ''
  for (let i = 0; i < 4; i++) s += chars[Math.floor(Math.random() * chars.length)]
  return `BRB-${s}`
}

export default function App() {
  const [lang, setLang] = useState<Lang>(() => detectLang())
  const { t } = useDict(lang)

  const [serviceId, setServiceId] = useState<ServiceId | null>(null)
  const [barberId, setBarberId] = useState<BarberId | null>(null)
  const [dateIso, setDateIso] = useState<string | null>(null)
  const [time, setTime] = useState<string | null>(null)
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [error, setError] = useState('')
  const [confirmed, setConfirmed] = useState<Booking | null>(null)
  const [bookings, setBookings] = useState<Booking[]>(() => loadBookings())
  const [cancelMsg, setCancelMsg] = useState('')
  const [activeTile, setActiveTile] = useState<number | null>(null)

  useEffect(() => {
    document.documentElement.lang = lang
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr'
    try {
      localStorage.setItem('barber-shop-lang', lang)
    } catch {
      // ignore
    }
  }, [lang])

  useEffect(() => {
    try {
      localStorage.setItem(BOOKINGS_KEY, JSON.stringify(bookings))
    } catch {
      // ignore
    }
  }, [bookings])

  const dates = useMemo(() => {
    const out: { iso: string; label: string; day: string }[] = []
    const now = new Date()
    for (let i = 0; i < 14; i++) {
      const d = new Date(now)
      d.setDate(now.getDate() + i)
      const iso = d.toISOString().slice(0, 10)
      out.push({
        iso,
        label: d.toLocaleDateString(lang === 'ar' ? 'ar-EG' : 'en-US', { month: 'short', day: 'numeric' }),
        day: d.toLocaleDateString(lang === 'ar' ? 'ar-EG' : 'en-US', { weekday: 'short' }),
      })
    }
    return out
  }, [lang])

  const service = SERVICES.find((s) => s.id === serviceId) ?? null
  const barber = BARBERS.find((b) => b.id === barberId) ?? null

  function confirmBooking() {
    if (!serviceId) return setError(t('booking.selectService'))
    if (!barberId) return setError(t('booking.selectBarber'))
    if (!dateIso) return setError(t('booking.dateError'))
    if (!time) return setError(t('booking.selectTime'))
    if (name.trim().length < 2) return setError(t('booking.nameError'))
    if (phone.replace(/\D/g, '').length < 7) return setError(t('booking.phoneError'))
    setError('')
    const b: Booking = { ref: makeRef(), serviceId, barberId, date: dateIso, time, name: name.trim(), phone: phone.trim() }
    setBookings((prev) => [b, ...prev])
    setConfirmed(b)
    document.getElementById('booking-confirm')?.scrollIntoView({ behavior: 'smooth', block: 'center' })
  }

  function bookAnother() {
    setConfirmed(null)
    setServiceId(null)
    setBarberId(null)
    setDateIso(null)
    setTime(null)
    setName('')
    setPhone('')
    setError('')
  }

  function cancelBooking(ref: string) {
    setBookings((prev) => prev.filter((b) => b.ref !== ref))
    setCancelMsg(t('myBookings.cancelled'))
    window.setTimeout(() => setCancelMsg(''), 3000)
  }

  const galleryTiles = [
    { key: 'gallery.tile1', bg: 'from-zinc-700 to-zinc-900', glyph: '✂' },
    { key: 'gallery.tile2', bg: 'from-red-900 to-zinc-900', glyph: '◐' },
    { key: 'gallery.tile3', bg: 'from-stone-600 to-stone-900', glyph: '▤' },
    { key: 'gallery.tile4', bg: 'from-amber-800 to-zinc-900', glyph: '♜' },
    { key: 'gallery.tile5', bg: 'from-red-800 to-stone-900', glyph: '♠' },
    { key: 'gallery.tile6', bg: 'from-zinc-600 to-zinc-950', glyph: '●' },
  ]

  const hoursRows: { dayKey: string; hours: string }[] = [
    { dayKey: 'hours.mon', hours: '09:00 – 19:00' },
    { dayKey: 'hours.tue', hours: '09:00 – 19:00' },
    { dayKey: 'hours.wed', hours: '09:00 – 19:00' },
    { dayKey: 'hours.thu', hours: '09:00 – 19:00' },
    { dayKey: 'hours.fri', hours: '09:00 – 19:00' },
    { dayKey: 'hours.sat', hours: '09:00 – 17:00' },
    { dayKey: 'hours.sun', hours: '—' },
  ]

  return (
    <div className="min-h-screen bg-[#0f0d0c] text-[#f5efe4]">
      {/* Sticky header */}
      <header className="sticky top-0 z-40 border-b border-white/10 bg-[#0f0d0c]/95 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3">
          <a href="#top" className="flex items-center gap-3">
            <span className="barber-pole-vertical h-10 w-4 rounded-full border border-white/40" aria-hidden="true" />
            <span className="font-display text-lg font-bold tracking-wide uppercase">
              The Gentleman&rsquo;s Cut
            </span>
            <span className="hidden rounded-full bg-red-700 px-2 py-0.5 text-[11px] font-bold uppercase tracking-wider sm:inline">
              {t('common.demo')}
            </span>
          </a>
          <nav className="hidden items-center gap-5 text-sm font-semibold text-[#f5efe4]/80 md:flex">
            <a className="hover:text-white" href="#services">{t('nav.services')}</a>
            <a className="hover:text-white" href="#barbers">{t('nav.barbers')}</a>
            <a className="hover:text-white" href="#gallery">{t('nav.gallery')}</a>
            <a className="hover:text-white" href="#hours">{t('nav.hours')}</a>
          </nav>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setLang(lang === 'en' ? 'ar' : 'en')}
              className="rounded-full border border-white/25 px-3 py-1.5 text-sm font-bold hover:bg-white/10"
            >
              {t('common.language')}
            </button>
            <a
              href="#booking"
              className="rounded-full bg-red-700 px-4 py-2 text-sm font-bold text-white hover:bg-red-600"
            >
              {t('common.bookNow')}
            </a>
          </div>
        </div>
        <div className="barber-pole h-1.5 w-full" aria-hidden="true" />
      </header>

      <main id="top">
        {/* Hero */}
        <section className="mx-auto grid max-w-6xl items-center gap-10 px-4 py-14 md:grid-cols-[1fr_auto] md:py-20">
          <div>
            <p className="inline-flex items-center gap-2 rounded-full border border-amber-200/30 bg-amber-200/10 px-3 py-1 text-xs font-bold tracking-wide text-amber-200">
              <Scissors className="h-4 w-4" /> {t('hero.badge')}
            </p>
            <h1 className="font-display mt-5 text-5xl leading-[0.95] font-bold uppercase sm:text-7xl">
              {t('hero.titleA')}
              <span className="block text-red-500">{t('hero.titleB')}</span>
            </h1>
            <p className="mt-5 max-w-xl text-lg text-[#f5efe4]/75">{t('hero.sub')}</p>
            <div className="mt-7 flex flex-wrap gap-3">
              <a href="#booking" className="rounded-full bg-red-700 px-6 py-3 font-bold text-white hover:bg-red-600">
                {t('hero.ctaBook')}
              </a>
              <a href="#services" className="rounded-full border border-white/30 px-6 py-3 font-bold hover:bg-white/10">
                {t('hero.ctaServices')}
              </a>
            </div>
            <p className="mt-4 text-sm text-[#f5efe4]/50">{t('hero.note')}</p>
          </div>
          <div className="flex items-center gap-6 justify-self-center">
            <div className="flex flex-col items-center gap-2">
              <div className="h-5 w-16 rounded-t-full bg-amber-200" />
              <div className="barber-pole-vertical h-56 w-16 rounded-full border-2 border-amber-200/80 shadow-2xl" aria-hidden="true" />
              <div className="h-5 w-16 rounded-b-full bg-amber-200" />
            </div>
            <div className="hidden w-56 rounded-2xl border border-white/15 bg-white/5 p-5 sm:block">
              <div className="mx-auto flex h-24 w-24 items-center justify-center rounded-full bg-zinc-800 text-5xl" aria-hidden="true">✂</div>
              <p className="mt-4 text-center text-sm font-bold">Marcus &ldquo;The Blade&rdquo;</p>
              <p className="mt-1 flex items-center justify-center gap-1 text-sm text-amber-300">
                <Star weight="fill" className="h-4 w-4" /> 4.9
              </p>
              <p className="mt-2 text-center text-xs text-[#f5efe4]/60">{t('barbers.marcus.specialty')}</p>
            </div>
          </div>
        </section>

        {/* Services */}
        <section id="services" className="mx-auto max-w-6xl scroll-mt-24 px-4 py-10">
          <h2 className="font-display text-3xl font-bold uppercase sm:text-4xl">{t('services.title')}</h2>
          <p className="mt-2 text-[#f5efe4]/70">{t('services.sub')}</p>
          <p className="mt-1 text-sm text-amber-200/80">{t('services.demoNote')}</p>
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {SERVICES.map((s) => {
              const selected = serviceId === s.id
              return (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => { setServiceId(s.id); setError('') }}
                  aria-pressed={selected}
                  className={`rounded-2xl border p-5 text-start transition ${selected ? 'border-red-500 bg-red-950/60 ring-2 ring-red-500' : 'border-white/15 bg-white/5 hover:border-white/40'}`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <Scissors className="h-6 w-6 text-red-400" />
                    <span className="font-display text-2xl font-bold">{s.price}</span>
                  </div>
                  <h3 className="mt-3 text-lg font-bold">{t(`services.${s.id}.name`)}</h3>
                  <p className="mt-1 text-sm text-[#f5efe4]/70">{t(`services.${s.id}.desc`)}</p>
                  <p className="mt-3 flex items-center gap-1 text-sm text-[#f5efe4]/60">
                    <Clock className="h-4 w-4" /> {s.mins} {t('common.min')}
                  </p>
                  {selected && (
                    <p className="mt-3 inline-flex items-center gap-1 rounded-full bg-red-700 px-2.5 py-1 text-xs font-bold text-white">
                      <Check className="h-3.5 w-3.5" /> {t('services.selected')}
                    </p>
                  )}
                </button>
              )
            })}
          </div>
        </section>

        {/* Barbers */}
        <section id="barbers" className="mx-auto max-w-6xl scroll-mt-24 px-4 py-10">
          <h2 className="font-display text-3xl font-bold uppercase sm:text-4xl">{t('barbers.title')}</h2>
          <p className="mt-2 text-[#f5efe4]/70">{t('barbers.sub')}</p>
          <div className="mt-6 grid gap-4 md:grid-cols-3">
            {BARBERS.map((b) => {
              const selected = barberId === b.id
              return (
                <button
                  key={b.id}
                  type="button"
                  onClick={() => { setBarberId(b.id); setError('') }}
                  aria-pressed={selected}
                  className={`rounded-2xl border p-6 text-start transition ${selected ? 'border-red-500 bg-red-950/60 ring-2 ring-red-500' : 'border-white/15 bg-white/5 hover:border-white/40'}`}
                >
                  <div className="flex items-center gap-4">
                    <span className="flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-br from-red-700 to-zinc-800 text-2xl font-bold ring-2 ring-amber-200/60">
                      {b.initials}
                    </span>
                    <div>
                      <h3 className="text-lg font-bold">{t(`barbers.${b.id}.name`)}</h3>
                      <p className="flex items-center gap-1 text-sm text-amber-300">
                        <Star weight="fill" className="h-4 w-4" /> {b.rating} · {b.years} {t('barbers.years')}
                      </p>
                    </div>
                  </div>
                  <p className="mt-3 text-sm font-semibold text-red-300">{t(`barbers.${b.id}.specialty`)}</p>
                  <p className="mt-1 text-sm text-[#f5efe4]/70">{t(`barbers.${b.id}.bio`)}</p>
                  {selected && (
                    <p className="mt-4 inline-flex items-center gap-1 rounded-full bg-red-700 px-2.5 py-1 text-xs font-bold text-white">
                      <Check className="h-3.5 w-3.5" /> {t('services.selected')}
                    </p>
                  )}
                </button>
              )
            })}
          </div>
        </section>

        {/* Booking */}
        <section id="booking" className="mx-auto max-w-6xl scroll-mt-24 px-4 py-10">
          <h2 className="font-display text-3xl font-bold uppercase sm:text-4xl">{t('booking.title')}</h2>
          <p className="mt-2 text-[#f5efe4]/70">{t('booking.sub')}</p>

          {confirmed ? (
            <div id="booking-confirm" className="mt-6 rounded-2xl border border-emerald-400/40 bg-emerald-950/50 p-6">
              <h3 className="flex items-center gap-2 text-xl font-bold text-emerald-300">
                <Check className="h-6 w-6" /> {t('booking.confirmedTitle')}
              </h3>
              <p className="mt-2 text-[#f5efe4]/80">{t('booking.confirmedBody')}</p>
              <dl className="mt-4 grid gap-2 text-sm sm:grid-cols-2">
                <div><dt className="text-[#f5efe4]/60">{t('booking.refLabel')}</dt><dd className="font-display text-2xl font-bold tracking-widest">{confirmed.ref}</dd></div>
                <div><dt className="text-[#f5efe4]/60">{t('booking.stepService')}</dt><dd className="font-bold">{t(`services.${confirmed.serviceId}.name`)} · {SERVICES.find((s) => s.id === confirmed.serviceId)?.price}</dd></div>
                <div><dt className="text-[#f5efe4]/60">{t('booking.stepBarber')}</dt><dd className="font-bold">{t(`barbers.${confirmed.barberId}.name`)}</dd></div>
                <div><dt className="text-[#f5efe4]/60">{t('booking.stepDate')} · {t('booking.stepTime')}</dt><dd className="font-bold">{confirmed.date} · {confirmed.time}</dd></div>
                <div><dt className="text-[#f5efe4]/60">{t('booking.name')}</dt><dd className="font-bold">{confirmed.name}</dd></div>
                <div><dt className="text-[#f5efe4]/60">{t('booking.phone')}</dt><dd className="font-bold" dir="ltr">{confirmed.phone}</dd></div>
              </dl>
              <button type="button" onClick={bookAnother} className="mt-5 rounded-full bg-red-700 px-5 py-2.5 font-bold text-white hover:bg-red-600">
                {t('booking.bookAnother')}
              </button>
            </div>
          ) : (
            <div className="mt-6 space-y-8 rounded-2xl border border-white/15 bg-white/5 p-5 sm:p-7">
              {/* Step 1: service summary */}
              <div>
                <h3 className="font-bold">1 · {t('booking.stepService')}</h3>
                <p className="mt-1 text-sm text-[#f5efe4]/70">
                  {service ? `${t(`services.${service.id}.name`)} — ${service.price} · ${service.mins} ${t('common.min')}` : t('booking.selectService')}
                </p>
                {!service && <a href="#services" className="mt-1 inline-block text-sm font-bold text-red-400 underline">{t('nav.services')} ↑</a>}
              </div>
              {/* Step 2: barber summary */}
              <div>
                <h3 className="font-bold">2 · {t('booking.stepBarber')}</h3>
                <p className="mt-1 text-sm text-[#f5efe4]/70">
                  {barber ? t(`barbers.${barber.id}.name`) : t('booking.selectBarber')}
                </p>
              </div>
              {/* Step 3: date */}
              <div>
                <h3 className="font-bold">3 · {t('booking.stepDate')}</h3>
                <div className="mt-3 flex gap-2 overflow-x-auto pb-2">
                  {dates.map((d) => (
                    <button
                      key={d.iso}
                      type="button"
                      onClick={() => { setDateIso(d.iso); setTime(null); setError('') }}
                      aria-pressed={dateIso === d.iso}
                      className={`shrink-0 rounded-xl border px-4 py-2.5 text-center ${dateIso === d.iso ? 'border-red-500 bg-red-700 text-white' : 'border-white/20 bg-white/5 hover:border-white/50'}`}
                    >
                      <span className="block text-xs opacity-80">{d.day}</span>
                      <span className="block font-bold">{d.label}</span>
                    </button>
                  ))}
                </div>
              </div>
              {/* Step 4: time */}
              <div>
                <h3 className="font-bold">4 · {t('booking.stepTime')}</h3>
                {!dateIso && <p className="mt-1 text-sm text-[#f5efe4]/60">{t('booking.selectDate')}</p>}
                {dateIso && (
                  <div className="mt-3 flex flex-wrap gap-2">
                    {TIMES.map((slot) => {
                      const booked = isSlotBooked(dateIso, slot)
                      const selected = time === slot
                      return (
                        <button
                          key={slot}
                          type="button"
                          disabled={booked}
                          onClick={() => { setTime(slot); setError('') }}
                          aria-pressed={selected}
                          className={`rounded-full border px-4 py-2 font-bold ${booked ? 'cursor-not-allowed border-white/10 bg-white/5 text-[#f5efe4]/35 line-through' : selected ? 'border-red-500 bg-red-700 text-white' : 'border-white/25 hover:border-white/60'}`}
                        >
                          {slot}{booked ? ` · ${t('booking.timeBooked')}` : ''}
                        </button>
                      )
                    })}
                  </div>
                )}
              </div>
              {/* Step 5: details */}
              <div>
                <h3 className="font-bold">5 · {t('booking.stepDetails')}</h3>
                <div className="mt-3 grid gap-4 sm:grid-cols-2">
                  <label className="block">
                    <span className="text-sm font-semibold">{t('booking.name')}</span>
                    <input
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="mt-1 w-full rounded-xl border border-white/25 bg-[#0f0d0c] px-4 py-2.5 text-white outline-none focus:border-red-500"
                      placeholder="John Smith"
                      autoComplete="name"
                    />
                  </label>
                  <label className="block">
                    <span className="text-sm font-semibold">{t('booking.phone')}</span>
                    <input
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className="mt-1 w-full rounded-xl border border-white/25 bg-[#0f0d0c] px-4 py-2.5 text-white outline-none focus:border-red-500"
                      placeholder="+1 555 000 0000"
                      inputMode="tel"
                      autoComplete="tel"
                      dir="ltr"
                    />
                  </label>
                </div>
              </div>
              {error && <p role="alert" className="rounded-xl bg-red-950/70 px-4 py-3 text-sm font-bold text-red-200">{error}</p>}
              <button
                type="button"
                onClick={confirmBooking}
                className="w-full rounded-full bg-red-700 px-6 py-3.5 text-lg font-bold text-white hover:bg-red-600 sm:w-auto"
              >
                {t('booking.confirm')}
              </button>
            </div>
          )}

          {/* My bookings */}
          <div className="mt-10">
            <h3 className="font-display text-2xl font-bold uppercase">{t('myBookings.title')}</h3>
            {cancelMsg && <p role="status" className="mt-2 text-sm font-bold text-emerald-300">{cancelMsg}</p>}
            {bookings.length === 0 ? (
              <p className="mt-2 text-[#f5efe4]/70">{t('myBookings.empty')}</p>
            ) : (
              <ul className="mt-4 space-y-3">
                {bookings.map((b) => (
                  <li key={b.ref} className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/15 bg-white/5 px-5 py-4">
                    <div>
                      <p className="font-bold">{t(`services.${b.serviceId}.name`)} · {t(`barbers.${b.barberId}.name`)}</p>
                      <p className="text-sm text-[#f5efe4]/70">{b.date} · {b.time} · {b.name} · <span className="font-display tracking-widest">{b.ref}</span></p>
                    </div>
                    <button
                      type="button"
                      onClick={() => cancelBooking(b.ref)}
                      className="inline-flex items-center gap-1 rounded-full border border-red-400/60 px-4 py-2 text-sm font-bold text-red-300 hover:bg-red-950/60"
                    >
                      <X className="h-4 w-4" /> {t('myBookings.cancel')}
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </section>

        {/* Gallery */}
        <section id="gallery" className="mx-auto max-w-6xl scroll-mt-24 px-4 py-10">
          <h2 className="font-display text-3xl font-bold uppercase sm:text-4xl">{t('gallery.title')}</h2>
          <p className="mt-2 text-[#f5efe4]/70">{t('gallery.sub')}</p>
          <div className="mt-6 grid grid-cols-2 gap-4 md:grid-cols-3">
            {galleryTiles.map((tile, i) => (
              <button
                key={tile.key}
                type="button"
                onClick={() => setActiveTile(activeTile === i ? null : i)}
                aria-pressed={activeTile === i}
                className={`relative h-44 overflow-hidden rounded-2xl bg-gradient-to-br p-5 text-start ${tile.bg} ${activeTile === i ? 'ring-2 ring-red-500' : 'ring-1 ring-white/15'}`}
              >
                <span className="text-6xl opacity-60" aria-hidden="true">{tile.glyph}</span>
                <span className="absolute inset-x-0 bottom-0 bg-black/50 px-4 py-2.5 text-sm font-bold backdrop-blur-sm">
                  {t(tile.key)}
                </span>
              </button>
            ))}
          </div>
        </section>

        {/* Hours */}
        <section id="hours" className="mx-auto max-w-6xl scroll-mt-24 px-4 py-10">
          <h2 className="font-display text-3xl font-bold uppercase sm:text-4xl">{t('hours.title')}</h2>
          <p className="mt-2 text-[#f5efe4]/70">{t('hours.sub')}</p>
          <div className="mt-6 max-w-md overflow-hidden rounded-2xl border border-white/15">
            {hoursRows.map((row, i) => (
              <div key={row.dayKey} className={`flex justify-between px-5 py-3 text-sm ${i % 2 === 0 ? 'bg-white/5' : ''}`}>
                <span className="font-bold">{t(row.dayKey)}</span>
                <span className="text-[#f5efe4]/80" dir="ltr">{row.hours}</span>
              </div>
            ))}
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer id="contact" className="border-t border-white/10 bg-black/40">
        <div className="barber-pole h-1.5 w-full" aria-hidden="true" />
        <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 md:grid-cols-3">
          <div>
            <p className="font-display text-lg font-bold uppercase">The Gentleman&rsquo;s Cut</p>
            <p className="mt-2 text-sm text-[#f5efe4]/70">{t('footer.tagline')}</p>
          </div>
          <div>
            <p className="font-bold">{t('footer.hoursTitle')}</p>
            <p className="mt-2 text-sm text-[#f5efe4]/70">Mon – Fri · 09:00 – 19:00</p>
            <p className="text-sm text-[#f5efe4]/70">Sat · 09:00 – 17:00 · Sun · —</p>
          </div>
          <div>
            <p className="flex items-center gap-2 text-sm text-[#f5efe4]/80"><MapPin className="h-4 w-4 text-red-400" /> {t('footer.address')}</p>
            <p className="mt-2 flex items-center gap-2 text-sm text-[#f5efe4]/80"><Phone className="h-4 w-4 text-red-400" /> <span dir="ltr">{t('footer.phone')}</span></p>
          </div>
        </div>
        <p className="border-t border-white/10 px-4 py-4 text-center text-xs text-[#f5efe4]/50">{t('footer.demo')}</p>
        <p className="px-4 pb-5 text-center text-xs text-[#f5efe4]/40">© {new Date().getFullYear()} {t('footer.rights')}</p>
      </footer>
    </div>
  )
}
