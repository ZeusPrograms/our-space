import { motion, AnimatePresence } from "framer-motion"
import { useEffect, useRef, useState } from "react"
import { supabase } from "../lib/supabase"

type Memory = {
  id: string
  image: string
  caption: string
}

type Props = {
  coupleId: string
}

const defaultMemories: Memory[] = [
  {
    id: "1",
    image: "/images/memory1.jpeg",
    caption: "That quiet evening we both loved",
  },
  {
    id: "2",
    image: "/images/memory2.jpeg",
    caption: "Laughing for no reason at all",
  },
  {
    id: "3",
    image: "/images/memory3.jpeg",
    caption: "A moment worth keeping forever",
  },
  {
    id: "4",
    image: "/images/img4.jpeg",
    caption: "Us, exactly as we are",
  },
]

export default function PhotoCarousel({ coupleId }: Props) {
  const [memories, setMemories] = useState<Memory[]>(defaultMemories)
  const [showModal, setShowModal] = useState(false)
  const [showGallery, setShowGallery] = useState(false)
  const [newCaption, setNewCaption] = useState("")
  const [newImage, setNewImage] = useState<File | null>(null)

  const trackRef = useRef<HTMLDivElement | null>(null)
  const animationRef = useRef<number | null>(null)
  const positionRef = useRef(0)
  const isPausedRef = useRef(false)

  /* ---------------- FETCH MEMORIES FOR COUPLE ---------------- */

  useEffect(() => {
    const fetchMemories = async () => {
      const { data, error } = await supabase
        .from("memories")
        .select("*")
        .eq("couple_id", coupleId)
        .order("created_at", { ascending: false })

      if (error) {
        console.error(error)
        return
      }

      if (data && data.length > 0) {
        const formatted = data.map((item) => ({
          id: item.id,
          image: item.photos?.[0],
          caption: item.caption,
        }))

        setMemories(formatted)
      }
    }

    if (coupleId) fetchMemories()
  }, [coupleId])

  /* ---------------- Infinite Auto Scroll ---------------- */

  useEffect(() => {
    const speed = 1.4

    const animate = () => {
      if (!trackRef.current) {
        animationRef.current = requestAnimationFrame(animate)
        return
      }

      if (!isPausedRef.current) {
        positionRef.current -= speed
        const trackWidth = trackRef.current.scrollWidth / 2

        if (Math.abs(positionRef.current) >= trackWidth) {
          positionRef.current = 0
        }

        trackRef.current.style.transform = `translateX(${positionRef.current}px)`
      }

      animationRef.current = requestAnimationFrame(animate)
    }

    animationRef.current = requestAnimationFrame(animate)

    return () => {
      if (animationRef.current !== null) {
        cancelAnimationFrame(animationRef.current)
      }
    }
  }, [memories])

  /* ---------------- Arrow Controls ---------------- */

  const smoothMove = (target: number) => {
    if (!trackRef.current) return

    isPausedRef.current = true
    trackRef.current.style.transition =
      "transform 0.6s cubic-bezier(0.22, 1, 0.36, 1)"
    trackRef.current.style.transform = `translateX(${target}px)`
    positionRef.current = target

    setTimeout(() => {
      if (!trackRef.current) return
      trackRef.current.style.transition = "none"
      isPausedRef.current = false
    }, 600)
  }

  const scrollLeft = () => {
    if (!trackRef.current) return
    const trackWidth = trackRef.current.scrollWidth / 2
    let newPosition = positionRef.current + 300
    if (newPosition > 0) newPosition = -trackWidth + 300
    smoothMove(newPosition)
  }

  const scrollRight = () => {
    if (!trackRef.current) return
    const trackWidth = trackRef.current.scrollWidth / 2
    let newPosition = positionRef.current - 300
    if (Math.abs(newPosition) >= trackWidth) newPosition = 0
    smoothMove(newPosition)
  }

  /* ---------------- Add Memory ---------------- */

  const handleImageSelect = (file: File) => {
    setNewImage(file)
    setShowModal(true)
  }

  const addMemory = async () => {
    if (!newImage || !newCaption.trim()) return

    const fileName = `${coupleId}-${Date.now()}-${newImage.name}`

    const { error: uploadError } = await supabase.storage
      .from("memories")
      .upload(fileName, newImage)

    if (uploadError) {
      console.error(uploadError)
      return
    }

    const { data: publicUrlData } = supabase.storage
      .from("memories")
      .getPublicUrl(fileName)

    const imageUrl = publicUrlData.publicUrl

    const { data, error } = await supabase
      .from("memories")
      .insert([
        {
          couple_id: coupleId,
          caption: newCaption,
          photos: [imageUrl],
        },
      ])
      .select()

    if (error) {
      console.error(error)
      return
    }

    if (data) {
      const newMemory: Memory = {
        id: data[0].id,
        image: imageUrl,
        caption: newCaption,
      }

      setMemories((prev) => [...prev, newMemory])
    }

    setNewCaption("")
    setNewImage(null)
    setShowModal(false)
  }

  const duplicatedMemories = [...memories, ...memories]

  return (
    <section className="py-28 px-6 bg-background relative overflow-hidden">
      <div className="max-w-6xl mx-auto">

        <div className="mb-14 text-center">
          <h2 className="font-playfair text-3xl md:text-4xl text-textPrimary mb-3">
            Moments we never want to forget
          </h2>
          <p className="text-sm text-textSecondary">
            The little things that mean everything.
          </p>
        </div>

        <div
          className="relative overflow-hidden"
          onMouseEnter={() => (isPausedRef.current = true)}
          onMouseLeave={() => (isPausedRef.current = false)}
        >
          <div className="absolute left-0 top-0 h-full w-24 bg-gradient-to-r from-background to-transparent z-10 pointer-events-none" />
          <div className="absolute right-0 top-0 h-full w-24 bg-gradient-to-l from-background to-transparent z-10 pointer-events-none" />

          <button
            onClick={scrollLeft}
            className="absolute left-4 top-1/2 -translate-y-1/2 z-20 
                       bg-white/50 backdrop-blur-xl
                       w-11 h-11 rounded-full shadow-lg
                       hover:scale-110 transition"
          >
            ‹
          </button>

          <button
            onClick={scrollRight}
            className="absolute right-4 top-1/2 -translate-y-1/2 z-20 
                       bg-white/50 backdrop-blur-xl
                       w-11 h-11 rounded-full shadow-lg
                       hover:scale-110 transition"
          >
            ›
          </button>

          <div
            ref={trackRef}
            className="flex gap-8 will-change-transform"
          >
            {duplicatedMemories.map((memory, index) => (
              <motion.div
                key={index}
                className="min-w-[280px]"
                whileHover={{ y: -6 }}
              >
                <div className="rounded-3xl overflow-hidden shadow-[0_20px_60px_rgba(255,200,200,0.15)]">
                  <img
                    src={memory.image}
                    alt={memory.caption}
                    className="w-[280px] h-[380px] object-cover hover:brightness-105 transition duration-500"
                  />
                </div>

                <p className="mt-3 text-sm text-textSecondary text-center">
                  {memory.caption}
                </p>
              </motion.div>
            ))}
          </div>
        </div>

        <div className="flex flex-col items-center mt-16 space-y-5">

          <button
            onClick={() => setShowGallery(true)}
            className="px-10 py-3 rounded-full 
                       bg-black text-white 
                       text-sm font-medium tracking-wide
                       shadow-[0_15px_40px_rgba(0,0,0,0.2)]
                       hover:scale-105 transition-all duration-300"
          >
            See All Memories
          </button>

          <button
            onClick={() => document.getElementById("fileInput")?.click()}
            className="text-sm text-textSecondary hover:text-textPrimary transition"
          >
            + Add Photo
          </button>

          <input
            id="fileInput"
            type="file"
            accept="image/*"
            onChange={(e) => {
              const file = e.target.files?.[0]
              if (file) handleImageSelect(file)
            }}
            className="hidden"
          />
        </div>
      </div>

      <AnimatePresence>
        {showGallery && (
          <motion.div
            className="fixed inset-0 bg-black/40 backdrop-blur-2xl z-50 overflow-y-auto p-12"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <motion.div
              initial={{ scale: 0.96, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.96, opacity: 0 }}
              transition={{ duration: 0.4 }}
              className="max-w-7xl mx-auto"
            >
              <div className="flex justify-between items-center mb-12">
                <h3 className="text-2xl font-playfair text-white">
                  Our Gallery
                </h3>
                <button
                  onClick={() => setShowGallery(false)}
                  className="w-10 h-10 rounded-full bg-white/20 backdrop-blur-md text-white"
                >
                  ✕
                </button>
              </div>

              <div className="columns-1 sm:columns-2 md:columns-3 lg:columns-4 gap-6 space-y-6">
                {memories.map((memory, index) => (
                  <motion.div
                    key={memory.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.05 }}
                    className="break-inside-avoid rounded-2xl overflow-hidden bg-white shadow-xl"
                  >
                    <img
                      src={memory.image}
                      alt={memory.caption}
                      className="w-full object-cover"
                    />
                    <p className="p-4 text-sm text-gray-600">
                      {memory.caption}
                    </p>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showModal && (
          <motion.div
            className="fixed inset-0 bg-black/30 backdrop-blur-md flex items-center justify-center z-50"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <motion.div
              className="bg-white p-8 rounded-3xl w-[400px] shadow-xl"
              initial={{ scale: 0.95 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0.95 }}
            >
              <h3 className="text-lg font-medium mb-4">
                Add a memory
              </h3>

              <textarea
                value={newCaption}
                onChange={(e) => setNewCaption(e.target.value)}
                placeholder="Write something beautiful..."
                className="w-full p-3 border rounded-xl text-sm resize-none focus:outline-none focus:ring-1 focus:ring-black"
                rows={3}
              />

              <div className="flex justify-end gap-4 mt-6">
                <button
                  onClick={() => setShowModal(false)}
                  className="text-sm text-gray-500"
                >
                  Cancel
                </button>

                <button
                  onClick={addMemory}
                  className="px-4 py-2 rounded-full bg-black text-white text-sm hover:opacity-90 transition"
                >
                  Save
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  )
}
