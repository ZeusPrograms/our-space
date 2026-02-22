export default function Heading({ children }: { children: React.ReactNode }) {
  return (
    <h2 className="font-playfair text-4xl md:text-5xl tracking-tight mb-6">
      {children}
    </h2>
  )
}
