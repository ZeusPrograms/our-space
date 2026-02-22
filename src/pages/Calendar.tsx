import { useState, useEffect } from "react"
import CalendarView from "../components/CalendarView"
import DateModal from "../components/DateModal"
import { supabase } from "../lib/supabase"

type Memory = {
  message: string
  color: string
  photos: string[]
}

type CalendarRow = {
  id: string
  event_date: string
  note: string
  color: string
  photos: string[] | null
}

const COUPLE_ID = "87469957-dbf0-4294-bdd7-1c6529411385" // <-- replace with your shared couple ID

export default function CalendarPage() {
  const [selectedDate, setSelectedDate] = useState<Date | null>(null)
  const [memories, setMemories] = useState<Record<string, Memory>>({})

  // ===============================
  // 🔄 Fetch Memories From Database
  // ===============================
  useEffect(() => {
    fetchMemories()
  }, [])

  const fetchMemories = async () => {
    const { data, error } = await supabase
      .from("calendar_events")
      .select("id, event_date, note, color, photos")
      .eq("couple_id", COUPLE_ID)

    if (error) {
      console.error("FETCH ERROR:", error)
      return
    }

    const mapped: Record<string, Memory> = {}
    data?.forEach((row: CalendarRow) => {
      mapped[row.event_date] = {
        message: row.note,
        color: row.color,
        photos: row.photos || [],
      }
    })

    setMemories(mapped)
  }

  // ===============================
  // 💾 Save (Insert or Update)
  // ===============================
  const handleSave = async (memory: Memory) => {
    if (!selectedDate) return

    const { data: { user }, error: userError } = await supabase.auth.getUser()
    if (userError || !user) {
      console.error("No authenticated user", userError)
      return
    }

    const key = selectedDate.toISOString().split("T")[0]

    try {
      // 1️⃣ Check if a memory already exists for this date & couple
      const { data: existing, error: fetchError } = await supabase
        .from("calendar_events")
        .select("id")
        .eq("couple_id", COUPLE_ID)
        .eq("event_date", key)
        .maybeSingle() // will return null if not found

      if (fetchError && fetchError.code !== "PGRST116") {
        console.error("FETCH EXISTING ERROR:", fetchError)
        return
      }

      if (existing) {
        // 2️⃣ Update existing memory
        const { error: updateError } = await supabase
          .from("calendar_events")
          .update({
            note: memory.message,
            color: memory.color,
            photos: memory.photos,
            created_by: user.id, // optional: track last edited by
          })
          .eq("id", existing.id)

        if (updateError) {
          console.error("UPDATE ERROR:", updateError)
          return
        }
      } else {
        // 3️⃣ Insert new memory
        const { error: insertError } = await supabase
          .from("calendar_events")
          .insert({
            couple_id: COUPLE_ID,
            created_by: user.id,
            event_date: key,
            note: memory.message,
            color: memory.color,
            photos: memory.photos,
          })

        if (insertError) {
          console.error("INSERT ERROR:", insertError)
          return
        }
      }

      // 4️⃣ Refresh memories and close modal
      await fetchMemories()
      setSelectedDate(null)
    } catch (err) {
      console.error("SAVE ERROR:", err)
    }
  }

  // ===============================
  // 🗑 Delete
  // ===============================
  const handleDelete = async (date: Date) => {
    const key = date.toISOString().split("T")[0]

    const { error } = await supabase
      .from("calendar_events")
      .delete()
      .eq("event_date", key)
      .eq("couple_id", COUPLE_ID)

    if (error) {
      console.error("DELETE ERROR:", error)
      return
    }

    await fetchMemories()
    setSelectedDate(null)
  }

  // ===============================
  // 🌅 Recent Memories
  // ===============================
  const recentMemories = Object.entries(memories)
    .map(([date, memory]) => ({ date, ...memory }))
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
    .slice(0, 5)

  return (
    <div className="min-h-screen flex flex-col items-center bg-neutral-50 py-20 px-6">
      <CalendarView onDateClick={setSelectedDate} memories={memories} />

      {recentMemories.length > 0 && (
        <div className="w-full max-w-[700px] mt-16">
          <h2 className="text-lg font-medium text-neutral-700 mb-6">
            Recent Moments
          </h2>
          <div className="flex gap-6 overflow-x-auto pb-4 snap-x snap-mandatory">
            {recentMemories.map((memory, index) => (
              <div
                key={index}
                className="
                  min-w-[260px]
                  bg-white
                  rounded-2xl
                  shadow-md
                  border border-neutral-100
                  snap-start
                  transition-all duration-300 ease-out
                  hover:-translate-y-2
                  hover:scale-[1.02]
                  hover:shadow-2xl
                "
              >
                {memory.photos.length > 0 && (
                  <img
                    src={memory.photos[0]}
                    alt="memory"
                    className="w-full h-36 object-cover rounded-t-2xl"
                  />
                )}
                <div className="p-5">
                  <div className={`w-3 h-3 rounded-full mb-3 ${memory.color}`} />
                  <p className="text-sm text-neutral-700 line-clamp-2">{memory.message}</p>
                  <p className="text-xs text-neutral-400 mt-3">{new Date(memory.date).toDateString()}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {selectedDate && (
        <DateModal
          date={selectedDate}
          existingMemory={memories[selectedDate.toISOString().split("T")[0]]}
          onSave={handleSave}
          onDelete={() => handleDelete(selectedDate)}
          onClose={() => setSelectedDate(null)}
        />
      )}
    </div>
  )
}
