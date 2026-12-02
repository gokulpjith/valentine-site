// Splits text into words → letters so each letter can flip in with a 3D stagger.
export default function SplitText({ text, as: Tag = 'h1', className = '', start = 0 }) {
  let n = start
  return (
    <Tag className={`split ${className}`} aria-label={text}>
      {text.split(' ').map((word, wi) => (
        <span key={wi} className="word" aria-hidden="true">
          {[...word].map((ch) => (
            <span key={n} className="ch" style={{ '--i': n++ }}>
              {ch}
            </span>
          ))}
          {' '}
        </span>
      ))}
    </Tag>
  )
}
