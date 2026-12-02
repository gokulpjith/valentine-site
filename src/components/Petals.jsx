import { useState } from 'react'

/** 3D falling petals: each has its own depth (translateZ) and tumbling spin. */
export default function Petals({ count = 26 }) {
  const [petals] = useState(() =>
    Array.from({ length: count }, (_, i) => ({
      id: i,
      left: Math.random() * 100,
      z: Math.round(Math.random() * 500 - 250),
      size: Math.random() * 10 + 10,
      fall: Math.random() * 8 + 11,
      delay: -Math.random() * 18,
      drift: Math.round(Math.random() * 200 - 100),
      spin: Math.random() * 4 + 4,
    })),
  )

  return (
    <div className="petals-bg" aria-hidden="true">
      {petals.map((p) => (
        <div
          key={p.id}
          className="petal-wrap"
          style={{
            left: `${p.left}%`,
            '--z': `${p.z}px`,
            '--drift': `${p.drift}px`,
            animationDuration: `${p.fall}s`,
            animationDelay: `${p.delay}s`,
          }}
        >
          <div
            className="petal"
            style={{ width: p.size, height: p.size, animationDuration: `${p.spin}s` }}
          />
        </div>
      ))}
    </div>
  )
}
