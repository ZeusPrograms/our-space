import { motion } from "framer-motion"
import { useEffect, useState, useRef } from "react"
import {
  getCurrentTrack,
  toggleTrack,
  subscribe,
  isPlaying,
} from "../lib/musicPlayer"
import { tracks } from "../lib/musicPlayer" // For typing

export default function FloatingMusicPlayer() {
  const [, forceUpdate] = useState(0)
  const playerRef = useRef<HTMLDivElement>(null)

  // Load saved position and clamp immediately
  const [position, setPosition] = useState(() => {
    const saved = localStorage.getItem("mini-player-position")
    if (saved) {
      const pos = JSON.parse(saved)
      const width = 250 // approximate player width
      const height = 80 // approximate player height
      const clampedX = Math.min(Math.max(0, pos.x), window.innerWidth - width)
      const clampedY = Math.min(Math.max(0, pos.y), window.innerHeight - height)
      return { x: clampedX, y: clampedY }
    }
    return { x: 0, y: 0 }
  })

  const [constraints, setConstraints] = useState({
    left: 0,
    right: 0,
    top: 0,
    bottom: 0,
  })

  // Subscribe to music updates
  useEffect(() => {
    return subscribe(() => forceUpdate((v) => v + 1))
  }, [])

  // Set drag constraints and clamp position on mount/resize
  useEffect(() => {
    function updateConstraintsAndPosition() {
      if (!playerRef.current) return
      const { offsetWidth, offsetHeight } = playerRef.current
      const left = 0
      const top = 0
      const right = window.innerWidth - offsetWidth
      const bottom = window.innerHeight - offsetHeight
      setConstraints({ left, right, top, bottom })

      // Clamp current position
      setPosition((pos) => ({
        x: Math.min(Math.max(pos.x, left), right),
        y: Math.min(Math.max(pos.y, top), bottom),
      }))
    }

    updateConstraintsAndPosition()
    window.addEventListener("resize", updateConstraintsAndPosition)
    return () => window.removeEventListener("resize", updateConstraintsAndPosition)
  }, [])

  // TypeScript-safe current track with gradient/bg
  const current = getCurrentTrack() as (typeof tracks)[number] | null
  if (!current) return null

  // Fallback gradient if undefined
  const gradient = current.gradient || "from-gray-200 via-gray-300 to-gray-400"

  return (
    <div className="fixed bottom-0 right-0 z-50">
      {/* Gradient Glow Behind Player */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 0.7 }}
        transition={{ duration: 0.4 }}
        className="absolute inset-0 rounded-3xl pointer-events-none"
        style={{
          background: current.gradient
            ? `linear-gradient(to right, ${current.gradient
                .split(" ")
                .filter((s) => s !== "from" && s !== "via" && s !== "to")
                .join(", ")})`
            : "linear-gradient(to right, #e5e7eb, #d1d5db, #9ca3af)", // fallback gray
          filter: "blur(100px)",
          transform: "scale(2)",
        }}
      />

      {/* Draggable Player */}
      <motion.div
        ref={playerRef}
        drag
        dragMomentum={false}
        dragConstraints={constraints}
        onDragEnd={(_, info) => {
          if (!playerRef.current) return
          const { offsetWidth, offsetHeight } = playerRef.current

          let newX = position.x + info.offset.x
          let newY = position.y + info.offset.y

          // Clamp to screen bounds
          newX = Math.min(Math.max(0, newX), window.innerWidth - offsetWidth)
          newY = Math.min(Math.max(0, newY), window.innerHeight - offsetHeight)

          const newPos = { x: newX, y: newY }
          setPosition(newPos)
          localStorage.setItem("mini-player-position", JSON.stringify(newPos))
        }}
        initial={false}
        animate={{ x: position.x, y: position.y }}
        transition={{ type: "spring", stiffness: 200, damping: 25 }}
        className={`
          relative
          px-5 py-3
          flex items-center gap-4
          cursor-grab
          border border-neutral-200
          shadow-xl
          rounded-2xl
          backdrop-blur-xl
          bg-gradient-to-r ${gradient} bg-opacity-90
        `}
      >
        <div>
          <p className="text-sm font-medium text-neutral-900">
            {current.title}
          </p>
          <p className="text-xs text-neutral-500">
            {current.artist}
          </p>
        </div>

        <button
          onClick={() => toggleTrack(current)}
          className="
            text-xs
            px-3 py-1
            rounded-full
            bg-neutral-900
            text-white
            hover:bg-neutral-800
            transition
          "
        >
          {isPlaying() ? "Pause" : "Play"}
        </button>
      </motion.div>
    </div>
  )
}
