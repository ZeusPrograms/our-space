// /components/IdeasPage.tsx
// /components/IdeasPage.tsx
import { useState, useEffect, useRef } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { supabase } from "../lib/supabase"

type Category = "Date" | "Gift" | "Surprise" | "SelfCare"

export type Idea = {
  id: string
  title: string
  description: string
  category: Category | string
  createdAt: string
  image?: string
  link?: string
  liked?: boolean
}

// helper
function parseDescription(desc: string) {
  try {
    const parsed = JSON.parse(desc)
    return parsed
  } catch {
    return { description: desc }
  }
}
// --- Modal Component ---
function Modal({
  title,
  onClose,
  onSave,
  initialIdea,
}: {
  title: string
  onClose: () => void
  onSave: (idea: Partial<Idea>) => void
  initialIdea?: Idea
}) {
  const [ideaTitle, setIdeaTitle] = useState(initialIdea?.title || "")
  const [description, setDescription] = useState(initialIdea?.description || "")
  const [category, setCategory] = useState<Category | string>(
    initialIdea?.category || "Date"
  )
  const [image, setImage] = useState<File | null>(null)
  const [link, setLink] = useState(initialIdea?.link || "")

  const handleSave = () => {
    onSave({
      title: ideaTitle,
      description,
      category,
      image: image ? URL.createObjectURL(image) : initialIdea?.image,
      link,
    })
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30">
      <div className="bg-white rounded-2xl p-6 w-full max-w-md shadow-lg transform transition-all animate-scale-up relative">
        <h3 className="text-lg font-medium mb-4">{title}</h3>

        <input
          type="text"
          placeholder="Title"
          value={ideaTitle}
          onChange={(e) => setIdeaTitle(e.target.value)}
          className="w-full mb-3 px-3 py-2 border border-neutral-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-black/20 transition"
        />

        <textarea
          placeholder="Description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          className="w-full mb-3 px-3 py-2 border border-neutral-200 rounded-lg resize-none h-24 focus:outline-none focus:ring-2 focus:ring-black/20 transition"
        />

        <div className="flex gap-2 mb-3 flex-wrap">
          {["Date", "Gift", "Surprise", "SelfCare"].map((c) => (
            <button
              key={c}
              onClick={() => setCategory(c)}
              className={`px-4 py-2 rounded-full text-sm font-medium transition ${
                category === c
                  ? "bg-black text-white shadow-sm"
                  : "bg-white text-neutral-700 border border-neutral-200 hover:bg-black/5"
              }`}
            >
              {c}
            </button>
          ))}
        </div>

        <input
          type="url"
          placeholder="Inspiration link (optional)"
          value={link}
          onChange={(e) => setLink(e.target.value)}
          className="w-full mb-3 px-3 py-2 border border-neutral-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-black/20 transition"
        />

        <div className="mb-4 flex items-center gap-3">
          <label className="px-4 py-2 bg-black text-white rounded-lg cursor-pointer hover:bg-black/90 transition text-sm">
            Choose Image
            <input
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => e.target.files && setImage(e.target.files[0])}
            />
          </label>
          {image && <span className="text-xs text-neutral-600 truncate">{image.name}</span>}
        </div>

        <div className="flex justify-end gap-2">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-lg bg-neutral-200 hover:bg-neutral-300 text-sm transition"
          >
            Cancel
          </button>
          <button
            onClick={handleSave}
            className="px-4 py-2 rounded-lg bg-black text-white hover:bg-black/90 text-sm transition"
          >
            Save
          </button>
        </div>
      </div>

      <style>{`
        @keyframes scale-up {
          0% { transform: scale(0.9); opacity: 0; }
          100% { transform: scale(1); opacity: 1; }
        }
        .animate-scale-up { animation: scale-up 0.2s ease-out forwards; }
      `}</style>
    </div>
  )
}

// --- Bottom Sheet Detail View with Swipe-to-Close & Hint ---
function DetailBottomSheet({
  idea,
  onClose,
}: {
  idea: Idea
  onClose: () => void
}) {
  const [y, setY] = useState(0)
  const [dragging, setDragging] = useState(false)
  const startYRef = useRef<number>(0)

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    setDragging(true)
    startYRef.current = e.clientY
    e.currentTarget.setPointerCapture(e.pointerId)
  }

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragging) return
    const diff = e.clientY - startYRef.current
    if (diff > 0) setY(diff)
  }

  const handlePointerUp = () => {
    if (y > 150) onClose()
    else setY(0)
    setDragging(false)
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/30" onClick={onClose}>
      <div
        className="w-full max-w-md bg-white rounded-t-2xl shadow-lg pointer-events-auto animate-slide-up max-h-[90vh] overflow-y-auto relative"
        onClick={(e) => e.stopPropagation()}
        style={{ transform: `translateY(${y}px)` }}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
      >
        {/* Swipe down hint */}
        <div className="flex justify-center mt-2 mb-4">
          <span className="text-[10px] text-neutral-400 animate-pulse-slow">Swipe down to close</span>
        </div>

        <div className="px-4 pb-4">
          <h3 className="text-lg font-medium mb-2">{idea.title}</h3>
          {idea.image && <img src={idea.image} alt={idea.title} className="w-full rounded-xl mb-4 object-cover" />}
          <div className="flex gap-2 mb-2 flex-wrap">
            <span className={`text-[10px] px-2 py-0.5 rounded-full border inline-block bg-black/5 text-black`}>{idea.category}</span>
            {idea.liked && <span className="text-[10px] px-2 py-0.5 rounded-full border bg-rose-50 text-rose-600">Liked</span>}
          </div>
          <p className="text-sm text-neutral-700 mb-2">{idea.description}</p>
          {idea.link && (
            <a href={idea.link} target="_blank" rel="noopener noreferrer" className="text-xs text-blue-500 hover:underline mb-2 block truncate">
              {idea.link}
            </a>
          )}
          <p className="text-[10px] text-neutral-400 pb-4">{idea.createdAt}</p>
        </div>
      </div>

      <style>{`
        @keyframes slide-up {
          0% { transform: translateY(100%); opacity: 0; }
          100% { transform: translateY(0); opacity: 1; }
        }
        .animate-slide-up { animation: slide-up 0.25s ease-out forwards; }

        @keyframes pulse-slow {
          0%, 100% { opacity: 0.5; }
          50% { opacity: 1; }
        }
        .animate-pulse-slow { animation: pulse-slow 1.5s ease-in-out infinite; }
      `}</style>
    </div>
  )
}

// --- Delete Popup ---
function DeletePopup({ onCancel, onDelete }: { onCancel: () => void; onDelete: () => void }) {
  return (
    <div className="fixed inset-0 flex items-center justify-center z-50 pointer-events-none bg-black/20">
      <div className="w-full max-w-sm px-4 pointer-events-auto">
        <div className="bg-white rounded-2xl shadow-lg p-6 transition-transform transform animate-slide-up">
          <p className="text-sm text-neutral-800 mb-6 text-center">Are you sure you want to delete this idea?</p>
          <div className="flex justify-center gap-4">
            <button
              onClick={onCancel}
              className="px-4 py-2 rounded-lg bg-neutral-200 hover:bg-neutral-300 text-sm transition"
            >
              Cancel
            </button>
            <button
              onClick={onDelete}
              className="px-4 py-2 rounded-lg bg-red-500 hover:bg-red-600 text-white text-sm transition"
            >
              Delete
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

// --- Idea Card ---
function IdeaCard({
  idea,
  onEdit,
  onDelete,
  onToggleLike,
  onClick,
  draggableProps,
  dragHandleProps,
}: {
  idea: Idea
  onEdit: (idea: Idea) => void
  onDelete: (idea: Idea) => void
  onToggleLike: (id: string) => void
  onClick?: () => void
  draggableProps?: any
  dragHandleProps?: any
}) {
  const categoryColors: Record<string, string> = {
    Date: "bg-blue-50 text-blue-600",
    Gift: "bg-rose-50 text-rose-600",
    Surprise: "bg-amber-50 text-amber-600",
    SelfCare: "bg-emerald-50 text-emerald-600",
  }

  return (
    <div
      {...draggableProps}
      {...dragHandleProps}
      className="relative bg-white rounded-2xl shadow-md overflow-hidden cursor-pointer hover:scale-[1.03] transition transform"
      onClick={onClick}
    >
      {idea.image && <img src={idea.image} alt={idea.title} className="w-full object-cover" />}
      <div className="p-4">
        <div className="flex justify-between items-start mb-2">
          <span
            className={`text-[10px] px-2 py-0.5 rounded-full border inline-block ${
              categoryColors[idea.category] || "bg-neutral-100 text-neutral-700"
            }`}
          >
            {idea.category}
          </span>
          <button
            onClick={(e) => {
              e.stopPropagation()
              onToggleLike(idea.id)
            }}
            className={`text-sm ${idea.liked ? "text-rose-500" : "text-neutral-400"}`}
          >
            ♥
          </button>
        </div>
        <h4 className="font-medium mb-1">{idea.title}</h4>
        <p className="text-sm text-neutral-600 mb-2 line-clamp-3">{idea.description}</p>
        {idea.link && (
          <a
            href={idea.link}
            target="_blank"
            rel="noopener noreferrer"
            className="text-xs text-blue-500 hover:underline mb-2 block truncate"
            onClick={(e) => e.stopPropagation()}
          >
            {idea.link}
          </a>
        )}
      </div>
      <div className="flex justify-end gap-2 p-2">
        <button
          onClick={(e) => {
            e.stopPropagation()
            onEdit(idea)
          }}
          className="text-[10px] text-blue-500 hover:underline"
        >
          Edit
        </button>
        <button
          onClick={(e) => {
            e.stopPropagation()
            onDelete(idea)
          }}
          className="text-[10px] text-red-500 hover:underline"
        >
          Delete
        </button>
      </div>
    </div>
  )
}

// --- Cute Feed Section ---
type CuteIdea = { id: string; text: string }

const pickUpLines: CuteIdea[] = [
  { id: "p1", text: "Are you a magician? Because whenever I look at you, everyone else disappears." },
  { id: "p2", text: "Do you have a map? I just got lost in your eyes." },
  { id: "p3", text: "If kisses were snowflakes, I'd send you a blizzard." },
  { id: "p4", text: "Are you French? Because Eiffel for you." },
  { id: "p5", text: "Is your name Wi-Fi? Because I'm feeling a connection." },
  { id: "p6", text: "Do you have a Band-Aid? I just scraped my knee falling for you." },
  { id: "p7", text: "Are you a camera? Because every time I look at you, I smile." },
  { id: "p8", text: "Are you a time traveler? Because I see you in my future." },
  { id: "p9", text: "You must be made of copper and tellurium because you’re Cu-Te." },
  { id: "p10", text: "Are you a parking ticket? Because you’ve got ‘Fine’ written all over you." },
  { id: "p11", text: "If beauty were a crime, you’d be serving a life sentence." },
  { id: "p12", text: "Are you a star? Because your beauty lights up the night." },
  { id: "p13", text: "Do you like raisins? How about a date with me?" },
  { id: "p14", text: "Are you a keyboard? Because you’re just my type." },
  { id: "p15", text: "Is it hot in here, or is it just you?" },
  { id: "p16", text: "If you were a vegetable, you’d be a cute-cumber." },
  { id: "p17", text: "Are you a campfire? Because you’re hot and I want s’more." },
  { id: "p18", text: "You must be tired because you’ve been running through my mind all day." },
  { id: "p19", text: "Are you a snowstorm? Because you just swept me off my feet." }
]

const quotes: CuteIdea[] = [
  { id: "q1", text: "You are my favorite notification." },
  { id: "q2", text: "Life is better with you." },
  { id: "q3", text: "You + Me = ❤️" },
  { id: "q4", text: "Every moment with you is a treasure." },
  { id: "q5", text: "Happiness is homemade, especially with you." },
  { id: "q6", text: "Home is wherever I’m with you." },
  { id: "q7", text: "Love is not about how many days, but how many moments we share." },
  { id: "q8", text: "You make ordinary moments extraordinary." },
  { id: "q9", text: "You are the cheese to my macaroni." },
  { id: "q10", text: "Together is my favorite place to be." },
  { id: "q11", text: "My heart beats your name." },
  { id: "q12", text: "You’re the reason I check my phone with a smile." },
  { id: "q13", text: "I still get butterflies, even though I’ve seen you a hundred times." },
  { id: "q14", text: "You are the melody in my life’s song." },
  { id: "q15", text: "I never want to stop making memories with you." },
  { id: "q16", text: "You are my today and all of my tomorrows." },
  { id: "q17", text: "I love the way you make my soul happy." },
  { id: "q18", text: "With you, every day feels like a fairytale." },
  { id: "q19", text: "You’re my favorite hello and hardest goodbye." }
]

const funFacts: CuteIdea[] = [
  { id: "f1", text: "Did you know? Kissing can burn up to 6 calories per minute!" },
  { id: "f2", text: "Holding hands reduces stress and increases bonding." },
  { id: "f3", text: "Laughing together strengthens your emotional connection." },
  { id: "f4", text: "Couples who play together, stay happier together." },
  { id: "f5", text: "Looking into each other’s eyes for 4 minutes synchronizes heartbeats." },
  { id: "f6", text: "Sharing a meal can increase feelings of closeness and trust." },
  { id: "f7", text: "Touching someone you love releases oxytocin, the bonding hormone." },
  { id: "f8", text: "Couples who cuddle often have lower stress levels." },
  { id: "f9", text: "Expressing gratitude to your partner improves relationship satisfaction." },
  { id: "f10", text: "A simple compliment can make someone’s day instantly brighter." },
  { id: "f11", text: "Doing fun activities together strengthens long-term relationships." },
  { id: "f12", text: "Writing love notes increases feelings of intimacy." },
  { id: "f13", text: "Couples who travel together report higher happiness levels." },
  { id: "f14", text: "Random acts of kindness increase relationship satisfaction." },
  { id: "f15", text: "Physical touch strengthens trust and security between partners." },
  { id: "f16", text: "Talking about your dreams together builds deeper emotional connection." },
  { id: "f17", text: "Celebrating small achievements together boosts happiness." },
  { id: "f18", text: "Playful teasing can improve emotional bonding." },
  { id: "f19", text: "Listening actively to your partner improves empathy and closeness." }
]


function CuteFeedSection({ title, items, interval = 5000, direction = "left" }: { title: string; items: CuteIdea[]; interval?: number; direction?: "left" | "right" }) {
  const [index, setIndex] = useState(0)
  useEffect(() => {
    const id = setInterval(() => setIndex((prev) => (prev + 1) % items.length), interval)
    return () => clearInterval(id)
  }, [items.length, interval])
  return (
    <div className="mb-12">
      <h3 className="text-xl font-medium mb-4">{title}</h3>
      <div className="relative h-28">
        <AnimatePresence mode="wait">
          <motion.div
            key={items[index].id}
            initial={{ opacity: 0, x: direction === "left" ? -50 : 50 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: direction === "left" ? 50 : -50 }}
            transition={{ duration: 0.5 }}
            className="absolute w-full h-full flex items-center justify-center bg-white rounded-2xl shadow-md p-4 text-center"
          >
            {items[index].text}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  )
}

// --- Main Ideas Page ---
export default function IdeasPage() {
  const [ideas, setIdeas] = useState<Idea[]>([])
  const [filter, setFilter] = useState<Category | "All">("All")
  const [editIdeaData, setEditIdeaData] = useState<Idea | null>(null)
  const [deleteIdeaData, setDeleteIdeaData] = useState<Idea | null>(null)
  const [addModalOpen, setAddModalOpen] = useState(false)
  const [detailIdea, setDetailIdea] = useState<Idea | null>(null)
  const [tab, setTab] = useState<"MyIdeas" | "LikedIdeas">("MyIdeas")
  const [draggedId, setDraggedId] = useState<string | null>(null)

  const [userId, setUserId] = useState<string | null>(null)
  const [coupleId, setCoupleId] = useState<string | null>(null)

  useEffect(() => {
    init()
  }, [])

  async function init() {
    const { data: userData } = await supabase.auth.getUser()
    if (!userData.user) return

    setUserId(userData.user.id)

    const { data: profile } = await supabase
      .from("profiles")
      .select("couple_id")
      .eq("id", userData.user.id)
      .single()

    if (!profile) return
    setCoupleId(profile.couple_id)

    loadIdeas(profile.couple_id)
  }

  async function loadIdeas(cId: string) {
    const { data } = await supabase
      .from("ideas")
      .select("*")
      .eq("couple_id", cId)
      .order("created_at", { ascending: false })

    if (!data) return

    const formatted: Idea[] = data.map((i: any) => {
      const parsed = parseDescription(i.description)

      return {
        id: i.id,
        title: i.title,
        description: parsed.description || "",
        category: parsed.category || "Date",
        image: parsed.image,
        link: parsed.link,
        liked: parsed.liked || false,
        createdAt: new Date(i.created_at).toLocaleString(),
      }
    })

    setIdeas(formatted)
  }

  const filtered = (list: Idea[]) =>
    filter === "All" ? list : list.filter((i) => i.category === filter)

  const displayIdeas = () =>
    tab === "MyIdeas" ? filtered(ideas) : ideas.filter((i) => i.liked)

  const handleDragStart = (id: string) => setDraggedId(id)
  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => e.preventDefault()

  const handleDrop = (targetId: string) => {
    if (!draggedId || draggedId === targetId) return
    const newIdeas = [...ideas]
    const draggedIndex = newIdeas.findIndex((i) => i.id === draggedId)
    const targetIndex = newIdeas.findIndex((i) => i.id === targetId)
    const [removed] = newIdeas.splice(draggedIndex, 1)
    newIdeas.splice(targetIndex, 0, removed)
    setIdeas(newIdeas)
    setDraggedId(null)
  }

async function addIdea(newIdea: Partial<Idea>) {
  if (!userId || !coupleId) return

  let imageUrl = newIdea.image

  // Upload image if it's a local blob
  if (newIdea.image && newIdea.image.startsWith("blob:")) {
    try {
      const res = await fetch(newIdea.image)
      const blob = await res.blob()

      const fileExt = blob.type.split("/")[1] || "png"
      const fileName = `${Date.now()}.${fileExt}`

      const { error: uploadError } = await supabase.storage
        .from("ideas-images")
        .upload(fileName, blob, {
          contentType: blob.type,
        })

      if (uploadError) {
        console.error("Image upload failed:", uploadError)
      } else {
        const { data } = supabase.storage
          .from("ideas-images")
          .getPublicUrl(fileName)

        imageUrl = data.publicUrl
      }
    } catch (err) {
      console.error("Blob conversion failed:", err)
    }
  }

  const payload = {
    description: newIdea.description,
    category: newIdea.category,
    image: imageUrl,
    link: newIdea.link,
    liked: false,
  }

  const { data, error } = await supabase
    .from("ideas")
    .insert({
      title: newIdea.title,
      description: JSON.stringify(payload),
      couple_id: coupleId,
      created_by: userId,
    })
    .select()
    .single()

  if (error) {
    console.error("Insert error:", error)
    return
  }

  if (data) loadIdeas(coupleId)
}
async function updateIdea(id: string, updated: Partial<Idea>) {
  let imageUrl = updated.image

  if (updated.image && updated.image.startsWith("blob:")) {
    const res = await fetch(updated.image)
    const blob = await res.blob()

    const fileName = `${Date.now()}.png`

    await supabase.storage
      .from("ideas-images")
      .upload(fileName, blob)

    const { data } = supabase.storage
      .from("ideas-images")
      .getPublicUrl(fileName)

    imageUrl = data.publicUrl
  }

  const payload = {
    description: updated.description,
    category: updated.category,
    image: imageUrl,
    link: updated.link,
    liked: updated.liked,
  }

  await supabase
    .from("ideas")
    .update({
      title: updated.title,
      description: JSON.stringify(payload),
    })
    .eq("id", id)

  loadIdeas(coupleId!)
}

  async function deleteIdea(id: string) {
    await supabase.from("ideas").delete().eq("id", id)
    setIdeas((prev) => prev.filter((i) => i.id !== id))
  }

  async function toggleLike(id: string) {
    const idea = ideas.find((i) => i.id === id)
    if (!idea) return

    const updated = { ...idea, liked: !idea.liked }

    await updateIdea(id, updated)
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-neutral-50 to-neutral-100 px-6 py-16 transition-all">
      <div className="max-w-6xl mx-auto">
        <h1 className="text-4xl mb-2">Ideas</h1>
        <p className="text-sm text-neutral-500 mb-6">
          {tab === "MyIdeas"
            ? "Save your favorite ideas here"
            : "All your liked ideas in one place"}
        </p>

        {/* Tabs */}
        <div className="flex gap-3 mb-6">
          {["MyIdeas", "LikedIdeas"].map((t) => (
            <button
              key={t}
              onClick={() => setTab(t as any)}
              className={`px-4 py-2 rounded-full text-sm font-medium transition ${
                tab === t
                  ? "bg-black text-white"
                  : "bg-white text-neutral-700 border border-neutral-200"
              }`}
            >
              {t === "MyIdeas" ? "My Ideas" : "Liked Ideas"}
            </button>
          ))}
        </div>

        {/* Filters */}
        <div className="flex gap-2 flex-wrap mb-6">
          {["All", "Date", "Gift", "Surprise", "SelfCare"].map((c) => (
            <button
              key={c}
              onClick={() => setFilter(c as any)}
              className={`px-4 py-2 rounded-full text-sm font-medium transition ${
                filter === c
                  ? "bg-black text-white shadow-sm"
                  : "bg-white text-neutral-700 border border-neutral-200 hover:bg-black/5"
              }`}
            >
              {c}
            </button>
          ))}
        </div>

        {/* Add Idea */}
        <div className="mb-6 flex justify-end">
          <button
            onClick={() => setAddModalOpen(true)}
            className="px-6 py-2 bg-black text-white rounded-full shadow-md hover:bg-black/90 transition"
          >
            + Add Idea
          </button>
        </div>

        {/* Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
          {displayIdeas().map((idea) => (
            <div
              key={idea.id}
              draggable
              onDragStart={() => handleDragStart(idea.id)}
              onDragOver={handleDragOver}
              onDrop={() => handleDrop(idea.id)}
            >
              <IdeaCard
                idea={idea}
                onEdit={(i) => setEditIdeaData(i)}
                onDelete={(i) => setDeleteIdeaData(i)}
                onToggleLike={toggleLike}
                onClick={() => setDetailIdea(idea)}
              />
            </div>
          ))}
        </div>

        {/* Cute feeds unchanged */}
        <div className="mt-16">
          <CuteFeedSection title="Pick-up Lines" items={pickUpLines} direction="left" />
          <CuteFeedSection title="Things You Should Know" items={quotes} direction="right" />
          <CuteFeedSection title="Fun Facts" items={funFacts} direction="left" />
        </div>
      </div>

      {/* Add Modal */}
      {addModalOpen && (
        <Modal
          title="Add Idea"
          onClose={() => setAddModalOpen(false)}
          onSave={(idea) => {
            addIdea(idea)
            setAddModalOpen(false)
          }}
        />
      )}

      {/* Edit */}
      {editIdeaData && (
        <Modal
          title="Edit Idea"
          initialIdea={editIdeaData}
          onClose={() => setEditIdeaData(null)}
          onSave={(updated) => {
            updateIdea(editIdeaData.id, { ...editIdeaData, ...updated })
            setEditIdeaData(null)
          }}
        />
      )}

      {/* Delete */}
      {deleteIdeaData && (
        <DeletePopup
          onCancel={() => setDeleteIdeaData(null)}
          onDelete={() => {
            deleteIdea(deleteIdeaData.id)
            setDeleteIdeaData(null)
          }}
        />
      )}

      {detailIdea && (
        <DetailBottomSheet
          idea={detailIdea}
          onClose={() => setDetailIdea(null)}
        />
      )}
    </div>
  )
}