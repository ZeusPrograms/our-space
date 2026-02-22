import { useState, useEffect } from "react"
import { supabase } from "../lib/supabase"

type Status = "Pending" | "Sorted"

type Complaint = {
  id: string
  text: string
  author: "Arya" | "Aditi"
  createdAt: string
  status: Status
  created_by?: string
}

// --- Board Component ---
function Board({
  title,
  complaints,
  onDrop,
  onEdit,
  onDelete,
  emptyMessage,
}: {
  title: string
  complaints: Complaint[]
  onDrop: (id: string) => void
  onEdit: (c: Complaint) => void
  onDelete: (c: Complaint) => void
  emptyMessage?: string
}) {
  const cardColor = (author: "Arya" | "Aditi", status: Status) => {
    if (author === "Arya") return status === "Sorted" ? "bg-teal-50" : "bg-blue-50"
    return status === "Sorted" ? "bg-emerald-50" : "bg-rose-50"
  }

  const statusBadge = (status: Status) => {
    const base = "text-[10px] px-2 py-0.5 rounded-full border inline-block"
    return status === "Pending"
      ? `${base} border-neutral-300 text-neutral-600`
      : `${base} border-emerald-200 text-emerald-600`
  }

  return (
    <div
      onDragOver={(e) => e.preventDefault()}
      onDrop={(e) => {
        e.preventDefault()
        const id = e.dataTransfer.getData("text/plain")
        onDrop(id)
      }}
      className="min-h-[250px] rounded-3xl border border-dashed border-black/20 p-6 transition-all"
    >
      <h2 className="mb-4 text-sm text-neutral-500">{title}</h2>
      <div className="flex flex-wrap gap-4 min-h-[150px]">
        {complaints.map((c) => (
          <div
            key={c.id}
            draggable={title === "Pending"}
            onDragStart={(e) => e.dataTransfer.setData("text/plain", c.id)}
            className={`w-44 p-4 rounded-2xl text-sm shadow-md cursor-grab hover:scale-[1.02] transition transform ${cardColor(
              c.author,
              c.status
            )}`}
          >
            <div className="flex justify-between mb-2">
              <span className="text-xs font-medium">{c.author}</span>
              <span className={statusBadge(c.status)}>{c.status}</span>
            </div>
            <p className="mb-3 break-words">{c.text}</p>
            <p className="text-[10px] text-neutral-400">{c.createdAt}</p>
            <div className="flex justify-end gap-2 mt-2">
              <button
                onClick={() => onEdit(c)}
                className="text-[10px] text-blue-500 hover:underline transition"
              >
                Edit
              </button>
              <button
                onClick={() => onDelete(c)}
                className="text-[10px] text-red-500 hover:underline transition"
              >
                Delete
              </button>
            </div>
          </div>
        ))}
        {complaints.length === 0 && emptyMessage && (
          <p className="text-xs text-neutral-400">{emptyMessage}</p>
        )}
      </div>
    </div>
  )
}

// --- Modal Component ---
function Modal({
  title,
  onClose,
  onSave,
  initialText,
}: {
  title: string
  onClose: () => void
  onSave: (text: string) => void
  initialText: string
}) {
  const [text, setText] = useState(initialText)

  return (
    <div className="fixed inset-0 bg-black/30 flex items-center justify-center z-50">
      <div className="bg-white rounded-2xl p-6 w-96 shadow-lg transform transition-all scale-100">
        <h3 className="text-lg font-medium mb-4">{title}</h3>
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          className="w-full h-32 border border-neutral-200 rounded-lg p-2 resize-none focus:outline-none focus:ring-2 focus:ring-black/20"
        />
        <div className="mt-4 flex justify-end gap-2">
          <button
            className="px-4 py-2 rounded-lg bg-neutral-200 hover:bg-neutral-300 transition"
            onClick={onClose}
          >
            Cancel
          </button>
          <button
            className="px-4 py-2 rounded-lg bg-black text-white hover:bg-black/90 transition"
            onClick={() => onSave(text)}
          >
            Save
          </button>
        </div>
      </div>
    </div>
  )
}

// --- ComplaintsPage Component ---
export default function ComplaintsPage() {
  const [author, setAuthor] = useState<"Arya" | "Aditi">("Arya")
  const [input, setInput] = useState("")
  const [pending, setPending] = useState<Complaint[]>([])
  const [sorted, setSorted] = useState<Complaint[]>([])
  const [filter, setFilter] = useState<"All" | "Arya" | "Aditi">("All")
  const [editComplaintData, setEditComplaintData] = useState<Complaint | null>(null)
  const [deleteComplaintData, setDeleteComplaintData] = useState<Complaint | null>(null)

  const [userId, setUserId] = useState("")
  const [coupleId, setCoupleId] = useState("")

  // LOAD FROM DATABASE
  useEffect(() => {
    loadComplaints()
  }, [])

  const loadComplaints = async () => {
    const { data: userData } = await supabase.auth.getUser()
    const user = userData.user
    if (!user) return

    setUserId(user.id)

    const { data: profile } = await supabase
      .from("profiles")
      .select("couple_id")
      .eq("id", user.id)
      .single()

    if (!profile) return
    setCoupleId(profile.couple_id)

    const { data } = await supabase
      .from("complaints")
      .select("*")
      .eq("couple_id", profile.couple_id)
      .order("created_at", { ascending: true })

    if (!data) return

    const mapped: Complaint[] = data.map((c: any) => ({
      id: c.id,
      text: c.message,
      author: c.created_by === user.id ? "Arya" : "Aditi",
      createdAt: new Date(c.created_at).toLocaleString(),
      status: c.resolved ? "Sorted" : "Pending",
      created_by: c.created_by,
    }))

    setPending(mapped.filter((c) => c.status === "Pending"))
    setSorted(mapped.filter((c) => c.status === "Sorted"))
  }

  // ADD
  const addComplaint = async () => {
    if (!input.trim()) return

    const { data } = await supabase
      .from("complaints")
      .insert({
        message: input,
        couple_id: coupleId,
        created_by: userId,
        resolved: false,
      })
      .select()
      .single()

    if (!data) return

    const newComplaint: Complaint = {
      id: data.id,
      text: data.message,
      author,
      createdAt: new Date(data.created_at).toLocaleString(),
      status: "Pending",
    }

    setPending((prev) => [...prev, newComplaint])
    setInput("")
  }

  const filtered = (list: Complaint[]) =>
    filter === "All" ? list : list.filter((c) => c.author === filter)

  // DELETE
  const deleteComplaint = async (id: string, status: Status) => {
    await supabase.from("complaints").delete().eq("id", id)

    if (status === "Pending") setPending((prev) => prev.filter((c) => c.id !== id))
    else setSorted((prev) => prev.filter((c) => c.id !== id))
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-neutral-50 to-neutral-100 px-6 py-16 transition-all">
      <div className="max-w-5xl mx-auto">
        <h1 className="text-4xl mb-2">Complaints</h1>
        <p className="text-sm text-neutral-500 mb-6">Speak honestly. Listen gently.</p>

        {/* Filter */}
        <div className="flex gap-3 mb-8">
          {["All", "Arya", "Aditi"].map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f as any)}
              className={`px-4 py-2 rounded-full text-sm font-medium transition ${
                filter === f
                  ? "bg-black text-white shadow-sm"
                  : "bg-white text-neutral-700 border border-neutral-200 hover:bg-black/5"
              }`}
            >
              {f}
            </button>
          ))}
        </div>

        {/* Input */}
        <div className="flex flex-col md:flex-row gap-4 mb-12 items-center">
          {/* Author Toggle (unchanged) */}
          <div className="relative flex bg-white border border-black/10 rounded-full p-1 shadow-sm">
            <div
              className={`absolute top-1 left-1 h-[calc(100%-0.5rem)] w-1/2 rounded-full bg-black transition-transform duration-300 ease-out ${
                author === "Aditi" ? "translate-x-full" : ""
              }`}
            />
            <button
              onClick={() => setAuthor("Arya")}
              className={`relative z-10 px-5 py-2 text-sm rounded-full transition ${
                author === "Arya" ? "text-white" : "text-neutral-500"
              }`}
            >
              Arya
            </button>
            <button
              onClick={() => setAuthor("Aditi")}
              className={`relative z-10 px-5 py-2 text-sm rounded-full transition ${
                author === "Aditi" ? "text-white" : "text-neutral-500"
              }`}
            >
              Aditi
            </button>
          </div>

          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="I felt hurt when…"
            className="flex-1 rounded-xl border border-black/10 px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-black/10 transition"
          />

          <button
            onClick={addComplaint}
            className="px-6 py-3 rounded-xl bg-black text-white text-sm hover:scale-[1.02] transition"
          >
            Add
          </button>
        </div>

        {/* Boards */}
        <div className="grid md:grid-cols-2 gap-10">
          <Board
            title="Pending"
            complaints={filtered(pending)}
            onDrop={() => {}}
            onEdit={(c) => setEditComplaintData(c)}
            onDelete={(c) => setDeleteComplaintData(c)}
            emptyMessage="No pending complaints"
          />
          <Board
            title="Sorted 💗"
            complaints={filtered(sorted)}
            onDrop={async (id) => {
              const complaint = pending.find((c) => c.id === id)
              if (!complaint) return

              await supabase
                .from("complaints")
                .update({ resolved: true })
                .eq("id", id)

              setPending((prev) => prev.filter((c) => c.id !== id))
              setSorted((prev) => [...prev, { ...complaint, status: "Sorted" }])
            }}
            onEdit={(c) => setEditComplaintData(c)}
            onDelete={(c) => setDeleteComplaintData(c)}
            emptyMessage="Drag complaints here once you’ve addressed them"
          />
        </div>
      </div>

      {/* Edit Modal (same UI, DB update added) */}
      {editComplaintData && (
        <Modal
          title="Edit Complaint"
          onClose={() => setEditComplaintData(null)}
          onSave={async (text) => {
            if (!editComplaintData) return

            await supabase
              .from("complaints")
              .update({ message: text })
              .eq("id", editComplaintData.id)

            const updateList = (list: Complaint[], setter: Function) =>
              setter(list.map((c) => (c.id === editComplaintData.id ? { ...c, text } : c)))

            if (editComplaintData.status === "Pending") updateList(pending, setPending)
            else updateList(sorted, setSorted)

            setEditComplaintData(null)
          }}
          initialText={editComplaintData.text}
        />
      )}

      {/* Delete Popup unchanged */}
      {deleteComplaintData && (
        <div className="fixed inset-0 flex items-end justify-center z-50 pointer-events-none">
          <div className="w-full px-4 pb-6 pointer-events-auto">
            <div className="bg-white rounded-2xl shadow-lg p-4 transition-transform transform translate-y-10 animate-slide-up">
              <p className="text-sm text-neutral-800 mb-4">
                Are you sure you want to delete this complaint?
              </p>
              <div className="flex justify-end gap-2">
                <button
                  onClick={() => setDeleteComplaintData(null)}
                  className="px-4 py-2 rounded-lg bg-neutral-200 hover:bg-neutral-300 transition text-sm"
                >
                  Cancel
                </button>
                <button
                  onClick={() => {
                    if (deleteComplaintData) {
                      deleteComplaint(deleteComplaintData.id, deleteComplaintData.status)
                      setDeleteComplaintData(null)
                    }
                  }}
                  className="px-4 py-2 rounded-lg bg-red-500 hover:bg-red-600 text-white transition text-sm"
                >
                  Delete
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      <style>{`
        @keyframes slide-up {
          0% { transform: translateY(100%); opacity: 0; }
          100% { transform: translateY(0); opacity: 1; }
        }
        .animate-slide-up { animation: slide-up 0.25s ease-out forwards; }
      `}</style>
    </div>
  )
}