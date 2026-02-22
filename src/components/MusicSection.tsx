import { motion } from "framer-motion"
import { useEffect, useState } from "react"
import {
  tracks,
  toggleTrack,
  getCurrentTrack,
  isPlaying,
  subscribe,
} from "../lib/musicPlayer"

export default function MusicSection() {
  const [, forceUpdate] = useState(0)
  const [activeIndex, setActiveIndex] = useState(0)

  useEffect(() => {
    return subscribe(() => forceUpdate((v) => v + 1))
  }, [])

  const current = getCurrentTrack()
  const activeTrack = tracks[activeIndex]

  const next = () => {
    setActiveIndex((prev) =>
      prev === tracks.length - 1 ? 0 : prev + 1
    )
  }

  const prev = () => {
    setActiveIndex((prev) =>
      prev === 0 ? tracks.length - 1 : prev - 1
    )
  }

  return (
    <section
      className={`py-28 px-6 transition-colors duration-700 ${
        activeTrack?.bg || "bg-white"
      }`}
    >
      <div className="max-w-5xl mx-auto text-center">
        <h2 className="font-playfair text-3xl mb-2">
          Our Songs
        </h2>

        <p className="text-sm text-neutral-500 mb-16">
          Songs that feel like us.
        </p>

        <div className="relative h-[340px] flex items-center justify-center overflow-hidden">
          {tracks.map((track, index) => {
            const isActive = index === activeIndex
            const offset = index - activeIndex

            return (
              <motion.div
                key={track.id}
                drag="x"
                dragConstraints={{ left: 0, right: 0 }}
                onDragEnd={(_, info) => {
                  if (info.offset.x < -80) next()
                  if (info.offset.x > 80) prev()
                }}
                animate={{
                  x: offset * 240,
                  scale: isActive ? 1 : 0.9,
                  opacity: isActive ? 1 : 0.35,
                  zIndex: isActive ? 10 : 0,
                }}
                transition={{
                  type: "spring",
                  stiffness: 180,
                  damping: 20,
                }}
                className={`
                  absolute
                  w-[300px]
                  h-[340px]
                  rounded-3xl
                  bg-gradient-to-br
                  ${track.gradient}
                  shadow-xl
                  p-8
                  flex flex-col
                  justify-between
                  cursor-pointer
                  transition-all duration-500
                `}
                onClick={() => {
                  setActiveIndex(index)
                  toggleTrack(track)
                }}
              >
                {/* Song Info */}
                <div>
                  <p className="text-lg font-medium text-neutral-900">
                    {track.title}
                  </p>
                  <p className="text-sm text-neutral-700 mt-1">
                    {track.artist}
                  </p>
                </div>

                {/* Play / Pause Indicator */}
                <div className="text-sm text-neutral-800 font-medium">
                  {current?.id === track.id && isPlaying() ? "Pause" : "Play"}
                </div>
              </motion.div>
            )
          })}

          {/* Navigation Arrows */}
          <button
            onClick={prev}
            className="absolute left-0 px-4 py-2 text-sm text-neutral-600 hover:text-neutral-900 transition"
          >
            ←
          </button>

          <button
            onClick={next}
            className="absolute right-0 px-4 py-2 text-sm text-neutral-600 hover:text-neutral-900 transition"
          >
            →
          </button>
        </div>
      </div>
    </section>
  )
}
