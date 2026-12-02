/** Auto-rotating CSS 3D cube. Photos on two faces, glowing symbols on the rest. */
const FACES = [
  { cls: 'front', img: '/maomao.jpg' },
  { cls: 'right', sym: '💖' },
  { cls: 'back', img: '/jinshi-maomao.jpg' },
  { cls: 'left', sym: '🌸' },
  { cls: 'top', sym: '🌙' },
  { cls: 'bottom', sym: '✨' },
]

export default function PhotoCube() {
  return (
    <div className="cube-scene" aria-hidden="true">
      <div className="cube">
        {FACES.map((f) => (
          <div key={f.cls} className={`cube-face cube-face--${f.cls}`}>
            {f.img ? <img src={f.img} alt="" draggable="false" /> : <span>{f.sym}</span>}
          </div>
        ))}
      </div>
    </div>
  )
}
