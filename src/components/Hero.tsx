import { useEffect, useState } from "react"
import { motion, AnimatePresence } from "framer-motion"

const videos = [
  "/hero-1.mp4",
  "/hero-2.mp4",
  "/hero-3.mp4",
  "/hero-4.mp4",
  "/hero-5.mp4",
]

export default function Hero() {
  const [current, setCurrent] = useState(0)

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrent((prev) => (prev + 1) % videos.length)
    }, 10000) // slower, more cinematic

    return () => clearInterval(interval)
  }, [])

  return (
    <section className="relative min-h-screen overflow-hidden">
      {/* Background video crossfade */}
      <div className="absolute inset-0">
        <AnimatePresence>
          <motion.video
            key={videos[current]}
            autoPlay
            muted
            loop
            playsInline
            preload="metadata"
            className="
              absolute inset-0
              w-full h-full
              object-cover
              scale-[1.04]
            "
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.65 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 2.4, ease: "easeInOut" }}
          >
            <source src={videos[current]} type="video/mp4" />
          </motion.video>
        </AnimatePresence>
      </div>

      {/* Softer overlay */}
      <div className="absolute inset-0 bg-background/60 backdrop-blur-sm" />

      {/* Hero content */}
      <div className="relative z-10 flex min-h-screen items-center justify-center px-6">
        <div className="max-w-2xl text-center">
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: "easeOut" }}
            className="font-playfair text-4xl md:text-5xl text-textPrimary mb-4"
          >
            A space for us
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.15, duration: 0.6 }}
            className="text-textSecondary text-base md:text-lg"
          >
            Moments, music, and memories — gently saved.
          </motion.p>
        </div>
      </div>
    </section>
  )
}
