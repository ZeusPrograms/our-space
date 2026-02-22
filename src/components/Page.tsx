import { motion } from "framer-motion"

export default function Page({ children }: { children: React.ReactNode }) {
  return (
    <motion.main
      className="container-soft py-20"
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, ease: "easeOut" }}
    >
      {children}
    </motion.main>
  )
}
