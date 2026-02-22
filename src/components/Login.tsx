import { useState } from "react"
import { supabase } from "../lib/supabase"

export default function Login() {
  const [email, setEmail] = useState("")
  const [message, setMessage] = useState("")

  const handleLogin = async () => {
    setMessage("")
    const { error } = await supabase.auth.signInWithOtp({
      email,
      options: {
        emailRedirectTo: `${window.location.origin}` // redirect after magic link login
      }
    })

    if (error) {
      setMessage("Error: " + error.message)
    } else {
      setMessage(
        "✨ Magic link sent! Check your email to log in."
      )
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-purple-200 via-pink-200 to-indigo-200">
      <div className="bg-white/90 backdrop-blur-md p-10 rounded-3xl shadow-xl w-96 flex flex-col items-center">
        <h1 className="text-3xl font-bold mb-6 text-purple-800">Our Space</h1>
        <p className="text-gray-700 text-center mb-8">
          Enter your email to log in.
        </p>

        <input
          type="email"
          placeholder="you@example.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="w-full p-4 mb-4 rounded-xl border border-gray-300 focus:outline-none focus:ring-2 focus:ring-purple-400 transition"
        />

        <button
          onClick={handleLogin}
          className="w-full py-4 bg-gray-200 text-gray-800 font-medium rounded-xl shadow-sm hover:bg-gray-300 transition"
        >
          Send Magic Link
        </button>

        {message && (
          <p className="mt-4 text-center text-gray-800 text-sm">{message}</p>
        )}
      </div>
    </div>
  )
}
