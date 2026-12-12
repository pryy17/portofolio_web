export function RollText({ text, className = "" }: { text: string; className?: string }) {
  return (
    <span className={`roll-wrap ${className}`} aria-hidden="true">
      <span>{text}</span>
      <span>{text}</span>
    </span>
  )
}
