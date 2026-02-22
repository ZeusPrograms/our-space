import Hero from "../components/Hero"
import Features from "../components/Features"
import PhotoCarousel from "../components/PhotoCarousel"
import MusicSection from "../components/MusicSection"



export default function Home() {
  return (
    <>
      <Hero />

      {/* Features */}
      <section className="py-28 md:py-36 px-6 bg-surfaceMuted">
        <div className="max-w-6xl mx-auto">
          <Features />
        </div>
      </section>

      {/* Photos */}
      <section className="py-28 md:py-36 px-6">
        <div className="max-w-6xl mx-auto">
          <PhotoCarousel coupleId="87469957-dbf0-4294-bdd7-1c6529411385"/>
        </div>
      </section>

      {/* Music */}
      <section className="py-20 md:py-24 px-6 bg-surfaceMuted">
        <div className="max-w-6xl mx-auto">
          <MusicSection />
        </div>
      </section>
    </>
  )
}
