type Props = {
  title: string
  description: string
}

export default function FeatureCard({ title, description }: Props) {
  return (
    <div
      className="
        bg-surface
        p-8
        rounded-2xl
        border border-borderSubtle
        hover:border-accent
        transition-colors
      "
    >
      <h3 className="text-lg font-medium mb-2 text-textPrimary">
        {title}
      </h3>

      <p className="text-sm text-textSecondary leading-relaxed">
        {description}
      </p>
    </div>
  )
}
