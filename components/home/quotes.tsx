"use client"

import Glass from "@/components/app/glass"
import Carousel, { Credit, Testimony } from "@/components/home/carousel"
import { FC } from "react"

interface Quote extends Testimony {
  text: string
}

/* Written testimonies. Same carousel as the videos above: append here and the
   row makes room, two across on desktop and the rest a swipe away. */
const QUOTES: Quote[] = [
  {
    text: "Ao longo da minha jornada, tenho aprendido que ser líder vai muito além de ocupar um cargo ou tomar decisões. Ser líder é assumir responsabilidades, enfrentar desafios, lidar com diferentes pessoas e entender que cada situação traz uma oportunidade de aprendizado.",
    product: "IAtização Liderança Jornada",
    name: "Ricardo",
    role: "Gerente de Operações",
    company: "Frispar",
  },
  {
    text: "Com as orientações e direcionamentos da equipe, conseguimos identificar os problemas e buscar soluções para melhorar nossa forma de trabalhar.",
    product: "IAtiza Fit",
    name: "Vanderlei Kammer",
    role: "Gerente",
    company: "Ellon Tecnologia em Gestão",
  },
]

const QuoteCard: FC<{ item: Quote }> = ({ item }) => (
  <Glass className="p-6 flex flex-col gap-4 h-full" frost={4}>
    <span aria-hidden className="symbol text-5xl text-primary leading-none">
      format_quote
    </span>
    <blockquote className="flex-1 md:text-lg text-balance">
      {item.text}
    </blockquote>
    <Credit item={item} />
  </Glass>
)

const Quotes: FC = () => (
  /* Clipped sideways at the screen edges, like the cases above: the row
     bleeds out to them. */
  <div className="overflow-x-clip">
    {/* Phones: 2.5rem below the video row's resting pill, matching the
        2.5rem above it. Desktop: the 1.5rem the cards keep between each
        other, less the 0.5rem each row already pads itself with. */}
    <div className="container flex flex-col items-center pt-10 md:pt-2">
      <div className="w-full md:w-4/5">
        <Carousel
          items={QUOTES}
          getKey={(item) => item.name}
          // Two across on desktop (one 1.5rem gap shared out), one and a peek
          // of the next on phones.
          slideClassName="basis-[85%] md:basis-[calc((100%-1.5rem)/2)]"
          render={(item) => <QuoteCard item={item} />}
        />
      </div>
    </div>
  </div>
)

export default Quotes
