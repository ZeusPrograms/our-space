import { motion, AnimatePresence } from "framer-motion"
import { useNavigate } from "react-router-dom"

type FeatureModalProps = {
  open: boolean
  onClose: () => void
  title: string
  message: string
  to: string
}

export default function FeatureModal({
  open,
  onClose,
  title,
  message,
  to,
}: FeatureModalProps) {
  const navigate = useNavigate()

  const handleOpen = () => {
    onClose()
    // Small timeout to let modal close feel intentional
    setTimeout(() => {
      navigate(to || "/")
    }, 120)
  }

  return (
    <AnimatePresence>
      {open && (
        <>
          {/* Backdrop */}
          <motion.div
            className="fixed inset-0 z-40 bg-black/25 backdrop-blur-[2px]"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
          />

          {/* Modal */}
          <motion.div
            className="
              fixed z-50
              top-1/2 left-1/2
              -translate-x-1/2 -translate-y-1/2
              w-[92%] max-w-md
              rounded-2xl
              bg-[#faf9f6]
              border border-neutral-200/70
              shadow-[0_20px_60px_rgba(0,0,0,0.15)]
              px-9 py-10
            "
            initial={{ opacity: 0, scale: 0.96, y: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: 8 }}
            transition={{ duration: 0.4, ease: "easeOut" }}
            role="dialog"
            aria-modal="true"
          >
            {/* Title */}
            <h3 className="font-playfair text-2xl text-neutral-900 mb-4 tracking-tight">
              {title}
            </h3>

            {/* Message */}
            <p className="text-neutral-600 leading-relaxed text-[15px] mb-10">
              {message}
            </p>

            {/* Actions */}
            <div className="flex items-center justify-between">
              <button
                onClick={onClose}
                className="
                  text-sm
                  text-neutral-500
                  hover:text-neutral-800
                  transition
                "
              >
                Close
              </button>

              <button
                onClick={handleOpen}
                className="
                  text-sm
                  px-5 py-2
                  rounded-full
                  bg-neutral-900
                  text-white
                  hover:bg-neutral-800
                  active:scale-95
                  transition
                "
              >
                Open
              </button>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  )
}
