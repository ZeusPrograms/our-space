import { Link, useNavigate } from "react-router-dom"
import { supabase } from "../lib/supabase"

export default function Navbar() {
  const navigate = useNavigate()

  const handleLogout = async () => {
    await supabase.auth.signOut()
    navigate("/")
    window.location.reload()
  }

  return (
    <nav className="flex justify-between items-center px-12 py-6 max-w-6xl mx-auto">
      <h1 className="text-xl font-semibold tracking-wide">
        Our Space
      </h1>

      <div className="flex items-center gap-10 text-sm text-gray-600">
        <Link to="/" className="hover:text-black transition">
          Home
        </Link>
        <Link to="/calendar" className="hover:text-black transition">
          Calendar
        </Link>
        <Link to="/complaints" className="hover:text-black transition">
          Complaints
        </Link>
        <Link to="/ideas" className="hover:text-black transition">
          Ideas
        </Link>

        <button
          onClick={handleLogout}
          className="ml-4 px-4 py-2 rounded-full border border-gray-300 hover:bg-gray-100 transition"
        >
          Logout
        </button>
      </div>
    </nav>
  )
}
