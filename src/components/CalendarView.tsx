import { useState } from "react"
import { motion } from "framer-motion"

type Memory = {
  message: string
  color: string
  photos: string[]
}

type Props = {
  onDateClick: (date: Date) => void
  memories: Record<string, Memory>
}

export default function CalendarView({ onDateClick, memories }: Props) {
  const [currentDate, setCurrentDate] = useState(new Date())

  const year = currentDate.getFullYear()
  const month = currentDate.getMonth()

  const today = new Date()

  const isToday = (date: Date) =>
    date.getDate() === today.getDate() &&
    date.getMonth() === today.getMonth() &&
    date.getFullYear() === today.getFullYear()

  const firstDayOfMonth = new Date(year, month, 1)
  const startDay = (firstDayOfMonth.getDay() + 6) % 7
  const daysInMonth = new Date(year, month + 1, 0).getDate()

  const days: (Date | null)[] = []

  for (let i = 0; i < startDay; i++) days.push(null)
  for (let d = 1; d <= daysInMonth; d++) {
    days.push(new Date(year, month, d))
  }

  return (
    <div className="relative w-[460px]">
      {/* Animated Glow Behind Card */}
      <div className="absolute -inset-6 rounded-[40px] bg-gradient-to-r from-rose-200 via-amber-200 to-indigo-200 opacity-40 blur-2xl animate-[pulse_6s_ease-in-out_infinite]" />

      <motion.div
        key={month}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.4 }}
        className="
          relative
          bg-white/85 backdrop-blur-xl
          rounded-[32px]
          p-10
          shadow-xl
          border border-white/60
        "
      >
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <button
            onClick={() => setCurrentDate(new Date(year, month - 1, 1))}
            className="text-xl text-neutral-400 hover:text-black transition"
          >
            ‹
          </button>

          <h2 className="text-xl font-medium tracking-wide">
            {currentDate.toLocaleString("default", {
              month: "long",
              year: "numeric",
            })}
          </h2>

          <button
            onClick={() => setCurrentDate(new Date(year, month + 1, 1))}
            className="text-xl text-neutral-400 hover:text-black transition"
          >
            ›
          </button>
        </div>

        {/* Weekdays */}
        <div className="grid grid-cols-7 text-xs text-neutral-400 mb-5">
          {["MON", "TUE", "WED", "THU", "FRI", "SAT", "SUN"].map((d) => (
            <div key={d} className="text-center">
              {d}
            </div>
          ))}
        </div>

        {/* Dates */}
        <div className="grid grid-cols-7 gap-y-4">
          {days.map((date, i) => {
            if (!date) return <div key={i} />

            const key = date.toISOString().split("T")[0]
            const memory = memories[key]

            return (
              <button
                key={i}
                onClick={() => onDateClick(date)}
                className={`
                  relative h-12 w-12 mx-auto rounded-full
                  flex items-center justify-center
                  transition-all duration-200
                  hover:bg-black hover:text-white
                  ${
                    isToday(date)
                      ? "bg-black text-white"
                      : "text-neutral-700"
                  }
                `}
              >
                {date.getDate()}

                {memory && (
                  <span
                    className={`
                      absolute bottom-1.5 left-1/2 -translate-x-1/2
                      w-2 h-2 rounded-full
                      ${memory.color}
                    `}
                  />
                )}
              </button>
            )
          })}
        </div>
      </motion.div>
    </div>
  )
}
