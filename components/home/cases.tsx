"use client"

import Glass from "@/components/app/glass"
import Carousel, { Credit, Testimony } from "@/components/home/carousel"
import { FC, useEffect, useRef, useState } from "react"

interface Case extends Testimony {
  video: string
  /** Still shown until the video loads, which is only once it's in view. */
  poster: string
}

/* Append new testimonies here as they are recorded. The row is a scroller:
   three fit side by side on desktop, anything past that slides in with the
   arrows (or a swipe), so the layout never needs touching. */
const CASES: Case[] = [
  {
    product: "IAtização Liderança Jornada",
    name: "Julia Muller",
    role: "Gerente",
    company: "Frigorífico Frispar",
    video: "/testimonies/1.mp4",
    poster: "/testimonies/1.jpg",
  },
  {
    product: "Consultoria Eficiência",
    name: "Jaisson Moschen",
    role: "Sócio",
    company: "RecycleBR",
    video: "/testimonies/2.mp4",
    poster: "/testimonies/2.jpg",
  },
  {
    product: "Sprint IAtiza",
    name: "Adenilson Zanelatto",
    role: "Presidente",
    company: "Cresol Conexão",
    video: "/testimonies/3.mp4",
    poster: "/testimonies/3.jpg",
  },
  {
    product: "Eficiência comercial",
    name: "Valdocir Baldissarelli",
    role: "Gerente Comercial",
    company: "Baldissarelli",
    video: "/testimonies/4.mp4",
    poster: "/testimonies/4.jpg",
  },
  {
    product: "IA, Processos e Pessoas",
    name: "Moacir Baldissarelli",
    role: "Proprietário",
    company: "Viveiro Baldissarelli",
    video: "/testimonies/5.mp4",
    poster: "/testimonies/5.jpg",
  },
  {
    product: "IAtiza Fit para processo de sucessão",
    name: "Heloísa Baldissarelli",
    role: "Sucessão",
    company: "Baldissarelli",
    video: "/testimonies/6.mp4",
    poster: "/testimonies/6.jpg",
  },
  {
    product: "IAtização Coop",
    name: "Maicon Reisdoefer",
    role: "Diretor Executivo",
    company: "Cresol Fronteiras",
    video: "/testimonies/7.mp4",
    poster: "/testimonies/7.jpg",
  },
]

const BackgroundElement: FC = () => (
  <svg
    width="1536"
    height="578"
    viewBox="0 0 1536 578"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-3/5 blur-3xl"
  >
    <path
      d="M-152.832 577.337C-125.419 555.329 -98.0985 536.604 -68.9342 519.406C197.239 363.734 500.974 433.636 810.311 429.67C1117.56 438.154 1470.62 336.27 1663.56 83.5206C1686.02 56.1697 1705.25 29.5709 1725.02 -3.44249e-05C1725.02 -3.44249e-05 1725.02 -3.44249e-05 1725.02 -3.44249e-05C1698.42 23.6126 1673.17 44.0003 1645.63 64.9145C1401.86 256.041 1108.46 297.333 809.852 293.671C520.102 296.381 153.773 267.691 -84.6316 498.88C-109.941 523.405 -131.962 549.053 -152.832 577.337Z"
      fill="#2937FD"
    />
  </svg>
)

interface CaseCardProps {
  item: Case
  audible: boolean
  onToggleSound: () => void
}

const CaseCard: FC<CaseCardProps> = ({ item, audible, onToggleSound }) => {
  const video = useRef<HTMLVideoElement>(null)
  const progress = useRef<HTMLSpanElement>(null)

  // The bar is driven per frame straight on the DOM: `timeupdate` only fires
  // a few times a second, which makes the fill visibly step, and routing 60
  // updates a second through React state would re-render the card for nothing.
  useEffect(() => {
    let frame: number
    const tick = () => {
      const el = video.current
      if (el && progress.current && el.duration) {
        progress.current.style.transform = `scaleX(${el.currentTime / el.duration})`
      }
      frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [])

  // The `muted` attribute below only covers the initial state autoplay needs;
  // after that the property is driven from here. The click that changed
  // `audible` counts as the user gesture browsers require to unmute.
  useEffect(() => {
    if (video.current) video.current.muted = !audible
  }, [audible])

  // With the list free to grow, only the cards actually on screen play.
  // Nothing is fetched before that either (preload="none" and no autoPlay
  // below): the first play() is what starts the download, so a card scrolled
  // out of the row, or a section not reached yet, costs just its poster.
  useEffect(() => {
    const el = video.current
    if (!el) return
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) el.play().catch(() => {})
        else el.pause()
      },
      { threshold: 0.5 },
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  return (
    <Glass className="p-4 flex flex-col gap-4 h-full" frost={4}>
      <div className="relative overflow-hidden rounded-lg">
        <video
          ref={video}
          src={item.video}
          poster={item.poster}
          preload="none"
          muted
          loop
          playsInline
          // Mobile browsers can hand touches on a video to the native player
          // and swallow the swipe; the button above takes every tap anyway.
          className="pointer-events-none block w-full aspect-9/16 object-cover"
        />
        {/* The whole frame is the control: click anywhere to toggle sound. */}
        <button
          type="button"
          onClick={onToggleSound}
          aria-pressed={audible}
          aria-label={`Ativar o som do depoimento de ${item.name}`}
          className="absolute inset-0 flex items-start justify-end p-3 cursor-pointer touch-pan-x touch-pan-y"
        >
          <span className="symbol text-2xl text-white drop-shadow-lg">
            {audible ? "volume_up" : "volume_off"}
          </span>
        </button>
        <span
          aria-hidden
          className="pointer-events-none absolute inset-x-0 bottom-0 h-1 bg-white/30"
        >
          <span
            ref={progress}
            className="block h-full bg-white origin-left"
            // Inline rather than `scale-x-0`: Tailwind v4 compiles that to the
            // `scale` property, which would stack with the `transform` the
            // frame loop writes and pin the bar at zero.
            style={{ transform: "scaleX(0)" }}
          />
        </span>
      </div>
      <Credit item={item} />
    </Glass>
  )
}

const Cases: FC = () => {
  // Only one testimony has sound at a time: unmuting one mutes the rest.
  const [audible, setAudible] = useState<number | null>(null)

  return (
    /* The stroke behind the cards is far wider than any phone. Clipped
       sideways here, at the screen's edges rather than the container's, so it
       cannot widen the page; `clip` rather than `hidden` leaves its blur free
       to spill up and down. */
    <div className="overflow-x-clip">
      <div className="container flex flex-col items-center pt-12">
        <div className="w-full md:w-4/5">
          <div className="flex flex-col items-center">
            <h2 className="text-center font-bold">
              <span className="text-3xl md:text-4xl block h-2">
                Conheça alguns
              </span>
              <br />
              {/* The fixed height tucks the next line up under the descenders;
                  0.9em is the same ratio as h-29 on text-9xl. */}
              <span className="text-6xl md:text-9xl text-primary block h-[0.9em] md:h-29">
                iatizados
              </span>
            </h2>
          </div>
          <Carousel
            items={CASES}
            getKey={(item) => item.video}
            background={<BackgroundElement />}
            className="max-md:mt-12"
            // Three across on desktop (two 1.5rem gaps shared out), two on
            // tablets, one and a peek of the next on phones.
            slideClassName="basis-[80%] sm:basis-[calc((100%-1.5rem)/2)] md:basis-[calc((100%-3rem)/3)]"
            render={(item, index) => (
              <CaseCard
                item={item}
                audible={audible === index}
                onToggleSound={() =>
                  setAudible((current) => (current === index ? null : index))
                }
              />
            )}
          />
        </div>
      </div>
    </div>
  )
}

export default Cases
