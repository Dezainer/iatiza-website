"use client"

import { FC, ReactNode, useCallback, useEffect, useRef, useState } from "react"

/* -------------------------------------------------------------------------
 * Testimony carousel — shared by the video cases and the written quotes.
 *
 * A full-bleed swipe row with a floating pill holding the arrows and the
 * name of the card the row rests on. The list is free to grow: whatever does
 * not fit slides in, and the pill only shows up once something doesn't.
 * ---------------------------------------------------------------------- */

/** Who gave the testimony, and what they had hired. */
export interface Testimony {
  product: string
  name: string
  role: string
  company: string
}

/** The product tag, name and "role · company" lines under each card. */
export const Credit: FC<{ item: Testimony }> = ({ item }) => (
  <div className="flex flex-col items-start gap-2">
    <span className="rounded-full bg-primary/15 text-primary px-3 py-1 text-xs font-bold">
      {item.product}
    </span>
    <div className="flex flex-col">
      <span className="font-bold">{item.name}</span>
      <span className="text-xs">
        {item.role} · {item.company}
      </span>
    </div>
  </div>
)

interface CarouselProps<T extends Testimony> {
  items: T[]
  /** Sizing of each slide, as flex-basis classes against the container. */
  slideClassName: string
  /** Spacing and the like for the whole block (pill, row and its rest). */
  className?: string
  /** Decoration painted behind the row. */
  background?: ReactNode
  getKey: (item: T) => string
  render: (item: T, index: number) => ReactNode
}

const arrow =
  "symbol text-3xl size-10 flex items-center justify-center shrink-0 cursor-pointer rounded-full transition-opacity disabled:opacity-30 disabled:cursor-default"

const Carousel = <T extends Testimony>({
  items,
  slideClassName,
  className = "",
  background,
  getKey,
  render,
}: CarouselProps<T>) => {
  const track = useRef<HTMLUListElement>(null)
  // Whether there is more to scroll towards each side, and which card the
  // row is resting on (its name goes in the pill).
  const [edges, setEdges] = useState({ start: false, end: false })
  const [current, setCurrent] = useState(0)

  const update = useCallback(() => {
    const el = track.current
    if (!el) return
    const end = el.scrollLeft + el.clientWidth < el.scrollWidth - 1
    setEdges({ start: el.scrollLeft > 1, end })

    // The card whose snap point is closest to where the row sits. The last
    // ones can never snap to the start (the row runs out first), so the
    // very end of the row always counts as the last card.
    const cards = Array.from(el.children) as HTMLElement[]
    if (!end && el.scrollLeft > 1) return setCurrent(cards.length - 1)
    const inset = parseFloat(getComputedStyle(el).paddingLeft) || 0
    const distance = (card: HTMLElement) =>
      Math.abs(card.offsetLeft - inset - el.scrollLeft)
    let closest = 0
    cards.forEach((card, index) => {
      if (distance(card) < distance(cards[closest])) closest = index
    })
    setCurrent(closest)
  }, [])

  useEffect(() => {
    const el = track.current
    if (!el) return
    // Snap points have to sit where the padding puts the first card, but
    // scroll-padding can't simply reuse the padding's calc(): its % is of
    // the row itself (screen-wide), not of the container as the padding's
    // is. So it mirrors the resolved padding in px.
    const sync = () => {
      el.style.scrollPaddingInline = getComputedStyle(el).paddingLeft
      update()
    }
    sync()
    const observer = new ResizeObserver(sync)
    observer.observe(el)
    return () => observer.disconnect()
  }, [update])

  // One card at a time, landing on its snap point.
  const step = (direction: 1 | -1) => {
    const el = track.current
    if (!el) return
    const target = el.children[current + direction] as HTMLElement | undefined
    if (!target) return
    const inset = parseFloat(getComputedStyle(el).paddingLeft) || 0
    el.scrollTo({ left: target.offsetLeft - inset, behavior: "smooth" })
  }

  return (
    /* The bottom margin on phones makes room for the pill's overhang at
       rest (see the spacer at the end). */
    <div className={`flex flex-col max-md:mb-12 ${className}`}>
      {/* Same floating pill as the services filters: on phones it is sticky
          to the bottom of the screen for as long as the row is in view.
          Sticky only pushes an element down, so it sits *before* the row and
          the negative margin gives its slot back; 100svh less its 3rem
          height and a 1rem margin keeps it clear of the browser toolbars.
          On desktop it simply follows the row. */}
      {(edges.start || edges.end) && (
        <div className="z-20 self-center flex items-center gap-2 w-full md:w-96 rounded-full bg-background p-1 shadow-[0_8px_32px_rgb(0_0_0/0.12)] max-md:sticky max-md:top-[calc(100svh-4rem)] max-md:-mb-12 md:order-last md:mt-6">
          <button
            type="button"
            onClick={() => step(-1)}
            disabled={current === 0}
            aria-label="Depoimento anterior"
            className={arrow}
          >
            chevron_left
          </button>
          <span
            aria-live="polite"
            className="flex-1 min-w-0 truncate text-center text-sm font-bold"
          >
            {items[current]?.name}
          </span>
          <button
            type="button"
            onClick={() => step(1)}
            disabled={current === items.length - 1}
            aria-label="Próximo depoimento"
            className={arrow}
          >
            chevron_right
          </button>
        </div>
      )}
      <div className="relative">
        {background}
        <ul
          ref={track}
          onScroll={update}
          /* Full screen width: the margins pull the row out to the viewport's
             edges and the matching padding puts the first card back in line
             with the container (snap padding is set from it above). Slide
             widths are % of the content box, so they still size against the
             container. */
          className="no-scrollbar relative flex gap-6 overflow-x-auto overscroll-x-contain snap-x snap-mandatory touch-pan-x touch-pan-y py-2 -mx-[calc(50vw-50%)] px-[calc(50vw-50%)]"
        >
          {items.map((item, index) => (
            <li key={getKey(item)} className={`shrink-0 snap-start ${slideClassName}`}>
              {render(item, index)}
            </li>
          ))}
        </ul>
      </div>
      {/* Where the pill comes to rest on phones: sticky only travels to the
          end of its parent's content, so the room under the row has to be an
          element. Sticky keeps the pill's *margin* box inside the parent,
          and its -3rem bottom margin lets the pill itself hang 3rem past
          that end. So this is just the 2.5rem above the pill; the overhang
          is covered by the wrapper's mb-12, and whatever follows adds the
          matching 2.5rem below (pt-10) to leave the pill centred. */}
      <div aria-hidden className="md:hidden h-10" />
    </div>
  )
}

export default Carousel
