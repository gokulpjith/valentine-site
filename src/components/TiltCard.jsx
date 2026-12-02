import { useRef } from 'react'

/**
 * Glass card that tilts in 3D toward the pointer, with a moving glare.
 * Layers (back to front): glass-bg -> card-body -> floating badge.
 * The glass blur sits on its own layer because backdrop-filter and
 * overflow flatten `preserve-3d` if applied to the 3D parent.
 */
export default function TiltCard({ badge, children, wide = false }) {
  const ref = useRef(null)

  const onMove = (e) => {
    const el = ref.current
    if (!el) return
    const r = el.getBoundingClientRect()
    const px = (e.clientX - r.left) / r.width
    const py = (e.clientY - r.top) / r.height
    el.style.setProperty('--ry', `${(px - 0.5) * 14}deg`)
    el.style.setProperty('--rx', `${(0.5 - py) * 12}deg`)
    el.style.setProperty('--gx', `${px * 100}%`)
    el.style.setProperty('--gy', `${py * 100}%`)
  }

  const onLeave = () => {
    const el = ref.current
    if (!el) return
    el.style.setProperty('--ry', '0deg')
    el.style.setProperty('--rx', '0deg')
  }

  return (
    <div className="tilt-stage">
      <div
        ref={ref}
        className={`tilt-card ${wide ? 'tilt-card--wide' : ''}`}
        onPointerMove={onMove}
        onPointerLeave={onLeave}
      >
        <div className="glass-bg" />
        <div className="glare" />
        {badge && <div className="gold-badge">{badge}</div>}
        <div className="card-body">{children}</div>
      </div>
    </div>
  )
}
