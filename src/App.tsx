import { useState } from "react"
import { BrowserRouter, Routes, Route } from "react-router-dom"
import Navbar from "./components/Navbar"
import Home from "./pages/Home"
import Calendar from "./pages/Calendar"
import Complaints from "./pages/Complaints"
import Ideas from "./pages/Ideas"
import FloatingPlayer from "./components/FloatingPlayer"
import SecretGate from "./components/SecretGate"
import Login from "./components/Login"
import { useAuth } from "./context/AuthContext"
//temporary page to handle password reset flow, can be removed once flow is tested and working correctly


export default function App() {
  const [unlocked, setUnlocked] = useState(false)
  const { session, loading } = useAuth()

  // Step 1: Secret code gate
  if (!unlocked) {
    return <SecretGate onUnlock={() => setUnlocked(true)} />
  }

  // Step 2: Wait for Supabase session check
  if (loading) return null

  // Step 3: Not logged in → show login screen
  if (!session) {
    return <Login />
  }

  // Step 4: Logged in → show actual app
  return (
    <BrowserRouter>
      <div className="min-h-screen bg-background text-textPrimary antialiased">
        <Navbar />

        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/calendar" element={<Calendar />} />
          <Route path="/complaints" element={<Complaints />} />
          <Route path="/ideas" element={<Ideas />} />
          
        </Routes>

        <FloatingPlayer />
      </div>
    </BrowserRouter>
  )
}
