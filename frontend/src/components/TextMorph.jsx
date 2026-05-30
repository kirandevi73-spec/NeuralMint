export default function TextMorph({ text, className = '' }) {
  return (
    <span className={`text-morph ${className}`}>
      <span key={text}>{text}</span>
    </span>
  )
}
