import { useState, useEffect, useRef } from "react"
import { motion, AnimatePresence } from "framer-motion"

type Memory = {
  message: string
  color: string
  photos: string[]
}

type Props = {
  date: Date
  existingMemory?: Memory
  onSave: (memory: Memory) => void
  onDelete: () => void
  onClose: () => void
}

const colorOptions = [
  { value: "bg-rose-400", label: "Romantic" },
  { value: "bg-amber-400", label: "Happy" },
  { value: "bg-indigo-400", label: "Important" },
  { value: "bg-emerald-400", label: "Growth" },
  { value: "bg-sky-400", label: "Calm" },
]

export default function DateModal({
  date,
  existingMemory,
  onSave,
  onDelete,
  onClose,
}: Props) {
  const [message, setMessage] = useState("")
  const [selectedColor, setSelectedColor] = useState(colorOptions[0].value)
  const [photos, setPhotos] = useState<string[]>([])
  const [showConfirm, setShowConfirm] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (existingMemory) {
      setMessage(existingMemory.message)
      setSelectedColor(existingMemory.color)
      setPhotos(existingMemory.photos || [])
    } else {
      setMessage("")
      setSelectedColor(colorOptions[0].value)
      setPhotos([])
    }
  }, [existingMemory])

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files
    if (!files) return

    const newPhotos: string[] = []

    Array.from(files).forEach((file) => {
      const reader = new FileReader()
      reader.onloadend = () => {
        if (reader.result) {
          newPhotos.push(reader.result as string)
          if (newPhotos.length === files.length) {
            setPhotos((prev) => [...prev, ...newPhotos])
          }
        }
      }
      reader.readAsDataURL(file)
    })
  }

  const removePhoto = (index: number) => {
    setPhotos((prev) => prev.filter((_, i) => i !== index))
  }

  const handleSave = () => {
    if (!message.trim()) return

    onSave({
      message,
      color: selectedColor,
      photos,
    })
  }

  const handleDeleteConfirmed = () => {
    onDelete()
    setShowConfirm(false)
  }

  return (
    <AnimatePresence>
      <motion.div
        className="fixed inset-0 bg-black/30 backdrop-blur-sm flex items-center justify-center z-50"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
      >
        <motion.div
          initial={{ scale: 0.96, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.96, opacity: 0 }}
          transition={{ duration: 0.25 }}
          className="relative w-[480px] bg-white rounded-3xl shadow-2xl p-8 max-h-[90vh] overflow-y-auto"
        >
          {/* Date */}
          <h3 className="text-lg font-medium mb-6">
            {date.toDateString()}
          </h3>

          {/* Message */}
          <textarea
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Write your memory..."
            className="w-full h-24 border border-neutral-200 rounded-xl p-3 text-sm focus:outline-none focus:ring-2 focus:ring-black/20 resize-none transition"
          />

          {/* Color Picker */}
          <div className="flex gap-4 mt-6">
            {colorOptions.map((color) => (
              <div key={color.value} className="relative group">
                <button
                  onClick={() => setSelectedColor(color.value)}
                  className={`w-7 h-7 rounded-full ${color.value}
                    transition-all duration-200
                    hover:scale-110
                    ${
                      selectedColor === color.value
                        ? "ring-2 ring-black shadow-md scale-110"
                        : ""
                    }`}
                />

                {/* Tooltip */}
                <div className="absolute -top-8 left-1/2 -translate-x-1/2 
                  bg-black text-white text-xs px-2 py-1 rounded-md
                  opacity-0 group-hover:opacity-100 transition
                  whitespace-nowrap pointer-events-none">
                  {color.label}
                </div>
              </div>
            ))}
          </div>

          {/* Photo Upload */}
          <div className="mt-8">
            <p className="text-sm mb-3 text-neutral-600">Add Photos</p>

            <input
              ref={fileInputRef}
              type="file"
              multiple
              accept="image/*"
              onChange={handlePhotoUpload}
              className="hidden"
            />

            <button
              onClick={() => fileInputRef.current?.click()}
              className="w-full border border-dashed border-neutral-300
                rounded-xl py-4 text-sm text-neutral-500
                hover:border-black hover:text-black
                transition-all duration-200
                flex items-center justify-center gap-2"
            >
              <span className="text-lg">＋</span>
              Click to upload photos
            </button>
          </div>

          {/* Photo Preview */}
          {photos.length > 0 && (
            <div className="grid grid-cols-3 gap-3 mt-5">
              {photos.map((photo, index) => (
                <div key={index} className="relative group">
                  <img
                    src={photo}
                    alt="memory"
                    className="w-full h-24 object-cover rounded-lg"
                  />
                  <button
                    onClick={() => removePhoto(index)}
                    className="absolute top-1 right-1 bg-black/60 text-white text-xs px-1 rounded opacity-0 group-hover:opacity-100 transition"
                  >
                    ✕
                  </button>
                </div>
              ))}
            </div>
          )}

          {/* Buttons */}
          <div className="flex justify-between items-center mt-8">
            <button
              onClick={onClose}
              className="text-sm text-neutral-400 hover:text-black transition"
            >
              Cancel
            </button>

            <div className="flex gap-4 items-center">
              {existingMemory && (
                <button
                  onClick={() => setShowConfirm(true)}
                  className="text-sm text-red-500 hover:text-red-600 transition"
                >
                  Delete
                </button>
              )}

              <button
                onClick={handleSave}
                className="px-6 py-2 bg-black text-white rounded-full text-sm hover:opacity-90 transition"
              >
                Save
              </button>
            </div>
          </div>

          {/* Confirm Delete */}
          <AnimatePresence>
            {showConfirm && (
              <motion.div
                className="absolute inset-0 bg-white rounded-3xl flex flex-col items-center justify-center p-6"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
              >
                <p className="text-center text-sm mb-6">
                  Are you sure you want to delete this memory?
                </p>

                <div className="flex gap-6">
                  <button
                    onClick={() => setShowConfirm(false)}
                    className="text-sm text-neutral-500 hover:text-black transition"
                  >
                    Cancel
                  </button>

                  <button
                    onClick={handleDeleteConfirmed}
                    className="text-sm text-red-500 hover:text-red-600 transition"
                  >
                    Yes, delete
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  )
}
