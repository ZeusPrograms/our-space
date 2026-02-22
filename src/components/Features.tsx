import { useState } from "react"
import FeatureCard from "./FeatureCard"
import FeatureModal from "./FeatureModal"

const features = [
  {
    title: "Moments",
    description: "Photos, memories, and feelings — saved without noise.",
    modalMessage:
      "Some moments don’t need an audience. Just a place where they can rest quietly.",
    to: "/", // Home / Hero
  },
  {
    title: "Dates",
    description: "Special days, reminders, and shared milestones.",
    modalMessage:
      "Time passes quickly, but some days deserve to be held a little longer.",
    to: "/calendar",
  },
  {
    title: "Talk it out",
    description: "A calm space for clarity, honesty, and understanding.",
    modalMessage:
      "Words feel safer when they’re written slowly, without interruption.",
    to: "/complaints",
  },
  {
    title: "Ideas",
    description: "Save sparks, plans, and little joys for later.",
    modalMessage:
      "Tiny thoughts often become the most meaningful things we build together.",
    to: "/ideas",
  },
]

export default function Features() {
  const [active, setActive] = useState<number | null>(null)

  return (
    <>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
        {features.map((feature, index) => (
          <button
            key={feature.title}
            onClick={() => setActive(index)}
            className="text-left"
          >
            {/* EXISTING CARD – untouched */}
            <FeatureCard
              title={feature.title}
              description={feature.description}
            />
          </button>
        ))}
      </div>

      <FeatureModal
        open={active !== null}
        onClose={() => setActive(null)}
        title={active !== null ? features[active].title : ""}
        message={active !== null ? features[active].modalMessage : ""}
        to={active !== null ? features[active].to : ""}
      />
    </>
  )
}
