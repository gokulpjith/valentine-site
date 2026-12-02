import { useEffect, useRef } from 'react'

/**
 * A real 3D object with zero dependencies: ~2400 points sampled on a puffy
 * heart-shaped volume, rotated in 3D, perspective-projected and drawn with
 * additive glow on a 2D canvas. Reacts to the pointer and "beats".
 */
const COUNT = 2400
const COLORS = ['#ff7eb6', '#fbcce7', '#e8c566', '#ff5c8a']

function buildHeart() {
  const pts = []
  for (let i = 0; i < COUNT; i++) {
    const t = Math.random() * Math.PI * 2
    const u = Math.random() * 2 - 1 // depth slice
    const k = Math.sqrt(1 - u * u) // shrink outline toward the front/back
    const inner = i < COUNT * 0.8 ? 1 : Math.cbrt(Math.random())
    const hx = 16 * Math.sin(t) ** 3
    const hy =
      13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)
    pts.push({
      x: hx * k * inner,
      y: -hy * k * inner,
      z: u * 8 * inner,
      c: COLORS[(Math.random() * COLORS.length) | 0],
      s: Math.random() * 1.2 + 0.6,
    })
  }
  return pts
}

export default function HeartCanvas({ className = '', interactive = true }) {
  const ref = useRef(null)

  useEffect(() => {
    const canvas = ref.current
    const ctx = canvas.getContext('2d')
    const points = buildHeart()
    const pointer = { x: 0, y: 0, tx: 0, ty: 0 }
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let w = 0
    let h = 0
    let raf = 0
    let start = performance.now()

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      const rect = canvas.getBoundingClientRect()
      w = rect.width
      h = rect.height
      canvas.width = Math.max(1, Math.floor(w * dpr))
      canvas.height = Math.max(1, Math.floor(h * dpr))
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }

    const onMove = (e) => {
      pointer.tx = (e.clientX / window.innerWidth - 0.5) * 2
      pointer.ty = (e.clientY / window.innerHeight - 0.5) * 2
    }

    const draw = (now) => {
      const time = reduce ? 0.6 : (now - start) / 1000
      pointer.x += (pointer.tx - pointer.x) * 0.06
      pointer.y += (pointer.ty - pointer.y) * 0.06

      const beat = 1 + 0.08 * Math.pow(Math.abs(Math.sin(time * 1.7)), 14)
      const scale = (Math.min(w, h) / 42) * beat
      const angY = Math.sin(time * 0.8) * 0.6 + pointer.x * 0.7
      const angX = -0.25 + pointer.y * 0.4
      const cy = Math.cos(angY)
      const sy = Math.sin(angY)
      const cx = Math.cos(angX)
      const sx = Math.sin(angX)
      const cam = 70

      ctx.clearRect(0, 0, w, h)
      ctx.globalCompositeOperation = 'lighter'

      for (const p of points) {
        // rotate around Y then X
        const x1 = p.x * cy + p.z * sy
        const z1 = -p.x * sy + p.z * cy
        const y2 = p.y * cx - z1 * sx
        const z2 = p.y * sx + z1 * cx

        const f = cam / (cam - z2) // perspective
        const px = w / 2 + x1 * scale * f
        const py = h / 2 + y2 * scale * f
        const depth = Math.min(1, Math.max(0.15, (z2 + 16) / 32))

        ctx.globalAlpha = 0.25 + depth * 0.6
        ctx.fillStyle = p.c
        ctx.beginPath()
        ctx.arc(px, py, p.s * f * (0.6 + depth * 0.8) * (scale / 7), 0, Math.PI * 2)
        ctx.fill()
      }
      ctx.globalAlpha = 1
      ctx.globalCompositeOperation = 'source-over'
    }

    const loop = (now) => {
      draw(now)
      raf = requestAnimationFrame(loop)
    }

    const onVisibility = () => {
      cancelAnimationFrame(raf)
      if (!document.hidden && !reduce) raf = requestAnimationFrame(loop)
    }

    resize()
    if (reduce) draw(start)
    else raf = requestAnimationFrame(loop)

    const ro = new ResizeObserver(() => {
      resize()
      if (reduce) draw(start)
    })
    ro.observe(canvas)
    if (interactive) window.addEventListener('pointermove', onMove)
    document.addEventListener('visibilitychange', onVisibility)

    return () => {
      cancelAnimationFrame(raf)
      ro.disconnect()
      window.removeEventListener('pointermove', onMove)
      document.removeEventListener('visibilitychange', onVisibility)
    }
  }, [interactive])

  return <canvas ref={ref} className={`heart-canvas ${className}`} aria-hidden="true" />
}
