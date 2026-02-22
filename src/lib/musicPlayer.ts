export type Track = {
  id: number
  title: string
  artist: string
  src: string
  gradient?: string
  bg?: string
}

export const tracks: Track[] = [
  {
    id: 1,
    title: "Until I Found You",
    artist: "Stephen Sanchez",
    src: "/music/until-i-found-you.mp3",
    gradient: "from-rose-200 via-pink-200 to-amber-200",
    bg: "bg-rose-50",
  },
  {
    id: 2,
    title: "Perfect",
    artist: "Ed Sheeran",
    src: "/music/perfect.mp3",
    gradient: "from-indigo-200 via-blue-200 to-sky-200",
    bg: "bg-blue-50",
  },
  {
    id: 3,
    title: "Yellow",
    artist: "Coldplay",
    src: "/music/yellow.mp3",
    gradient: "from-emerald-200 via-teal-200 to-cyan-200",
    bg: "bg-emerald-50",
  },
  {
    id: 4,
    title: "At My Worst",
    artist: "Pink Sweat$",
    src: "/music/at-my-worst.mp3",
    gradient: "from-pink-200 via-purple-200 to-indigo-200",
    bg: "bg-pink-50",
  },
  {
    id: 5,
    title: "Dil Tu Jaan Tu",
    artist: "Gurnazar, Chet Singh",
    src: "/music/dil-tu-jaan-tu.mp3",
    gradient: "from-red-200 via-orange-200 to-yellow-200",
    bg: "bg-red-50",
  },
  {
    id: 6,
    title: "Hossana",
    artist: "A.R. Rahman",
    src: "/music/hossana.mp3",
    gradient: "from-green-200 via-lime-200 to-teal-200",
    bg: "bg-green-50",
  },
  {
    id: 7,
    title: "Nakhre Wali",
    artist: "Unknown Artist",
    src: "/music/nakhre-wali.mp3",
    gradient: "from-pink-200 via-red-200 to-purple-200",
    bg: "bg-pink-50",
  },
  {
    id: 8,
    title: "Ishq Hai",
    artist: "Unknown Artist",
    src: "/music/ishq-hai.mp3",
    gradient: "from-indigo-200 via-blue-200 to-cyan-200",
    bg: "bg-indigo-50",
  },
  {
    id: 9,
    title: "Maahi Ve",
    artist: "Unknown Artist",
    src: "/music/maahi-ve.mp3",
    gradient: "from-amber-200 via-orange-200 to-red-200",
    bg: "bg-amber-50",
  },
  {
    id: 10,
    title: "Khwab",
    artist: "Unknown Artist",
    src: "/music/khwab.mp3",
    gradient: "from-purple-200 via-pink-200 to-indigo-200",
    bg: "bg-purple-50",
  },
  {
    id: 11,
    title: "Savera",
    artist: "Unknown Artist",
    src: "/music/savera.mp3",
    gradient: "from-yellow-200 via-amber-200 to-orange-200",
    bg: "bg-yellow-50",
  },
  {
    id: 12,
    title: "Tere Hawale",
    artist: "Unknown Artist",
    src: "/music/tere-hawale.mp3",
    gradient: "from-blue-200 via-indigo-200 to-purple-200",
    bg: "bg-blue-50",
  },
  {
    id: 13,
    title: "Ordinary",
    artist: "Alex Warren",
    src: "/music/ordinary.mp3",
    gradient: "from-teal-200 via-cyan-200 to-blue-200",
    bg: "bg-teal-50",
  },
  {
    id: 14,
    title: "Say You Won't Let Go",
    artist: "James Arthur",
    src: "/music/say-you-wont-let-go.mp3",
    gradient: "from-pink-200 via-red-200 to-rose-200",
    bg: "bg-pink-50",
  },
  {
    id: 15,
    title: "Dil Ke Dastak",
    artist: "Unknown Artist",
    src: "/music/dil-ke-dastak.mp3",
    gradient: "from-amber-200 via-yellow-200 to-lime-200",
    bg: "bg-amber-50",
  },
]

let audio: HTMLAudioElement | null = null
let currentTrackId: number | null = null
let listeners: (() => void)[] = []

function notify() {
  listeners.forEach((l) => l())
}

export function subscribe(listener: () => void) {
  listeners.push(listener)
  return () => {
    listeners = listeners.filter((l) => l !== listener)
  }
}

export function getCurrentTrack() {
  return tracks.find((t) => t.id === currentTrackId) || null
}

export function isPlaying() {
  return !!audio && !audio.paused
}

export function toggleTrack(track: Track) {
  if (!audio) audio = new Audio()

  // If clicking the same track, toggle play/pause
  if (currentTrackId === track.id) {
    if (audio.paused) {
      audio.play() // resume
    } else {
      audio.pause() // pause
    }
    notify()
    return
  }

  // Switching to a different track
  if (audio) {
    audio.pause()
    audio.currentTime = 0
  }

  audio.src = track.src
  audio.play()
  currentTrackId = track.id

  notify()
}
