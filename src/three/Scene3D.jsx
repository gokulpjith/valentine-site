import { useEffect, useRef } from 'react'
import { createScene } from './createScene.js'
import { sceneBus } from '../lib/bus.js'
import { prefersReducedMotion } from '../lib/transition.js'

export default function Scene3D({ phase }) {
  const hostRef = useRef(null)
  const apiRef = useRef(null)
  const firstPhase = useRef(phase)

  useEffect(() => {
    let api = null
    try {
      api = createScene(hostRef.current, { reducedMotion: prefersReducedMotion() })
      api.setPhase(firstPhase.current, true)
      apiRef.current = api
    } catch (err) {
      // No WebGL: the CSS gradient behind the canvas keeps the page usable.
      console.warn('3D scene disabled:', err)
    }
    const off = sceneBus.on((e) => {
      if (e.type === 'burst') api?.burst(e.x, e.y)
    })
    return () => {
      off()
      api?.dispose()
      apiRef.current = null
    }
  }, [])

  useEffect(() => {
    apiRef.current?.setPhase(phase)
  }, [phase])

  return <div ref={hostRef} className="scene3d" aria-hidden="true" />
}
