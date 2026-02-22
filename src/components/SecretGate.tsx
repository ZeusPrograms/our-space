import { useState } from "react"

type Props = {
  onUnlock: () => void
}

export default function SecretGate({ onUnlock }: Props) {
  const [input, setInput] = useState("")
  const [error, setError] = useState(false)

  const SECRET = "ours"

  const handleUnlock = () => {
    if (input.toLowerCase() === SECRET.toLowerCase()) {
      onUnlock()
    } else {
      setError(true)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-pink-100 via-rose-50 to-purple-100">
      <div className="bg-white/80 backdrop-blur-xl p-10 rounded-3xl shadow-2xl w-[380px] text-center space-y-6">
        <h1 className="text-2xl font-semibold tracking-wide">
          Our Space 💞
        </h1>

        <p className="text-sm text-gray-500">
          Enter the secret word
        </p>

        <input
          type="password"
          value={input}
          onChange={(e) => {
            setInput(e.target.value)
            setError(false)
          }}
          className={`w-full px-4 py-3 rounded-xl border focus:outline-none transition ${
            error
              ? "border-red-400"
              : "border-gray-200 focus:border-pink-400"
          }`}
          placeholder="Secret word"
        />

        {error && (
          <p className="text-sm text-red-500">
            That’s not it 👀
          </p>
        )}

        <button
          onClick={handleUnlock}
          className="w-full py-3 rounded-full bg-black text-white font-medium hover:scale-[1.02] transition"
        >
          Enter
        </button>
      </div>
    </div>
  )
}
