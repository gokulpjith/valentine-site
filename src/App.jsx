import { useEffect, useRef, useState } from 'react'
import HeartCanvas from './components/HeartCanvas.jsx'
import Gyroscope from './components/Gyroscope.jsx'
import Petals from './components/Petals.jsx'
import PhotoCube from './components/PhotoCube.jsx'
import TiltCard from './components/TiltCard.jsx'
import { usePhase } from './hooks/usePhase.js'
import { NO_PHRASES, PHASES } from './content.js'

const NO_SPOTS = [
  { top: '-60px', left: '-80px' },
  { top: '65px', left: '90px' },
  { top: '-50px', left: '85px' },
  { top: '70px', left: '-85px' },
  { top: '0px', left: '100px' },
  { top: '0px', left: '-100px' },
]

export default function App() {
  const [phase, go] = usePhase(0)
  const [blasts, setBlasts] = useState([])
  const [playing, setPlaying] = useState(false)
  const [noSpot, setNoSpot] = useState({ top: '10px', left: '100px' })
  const [yesScale, setYesScale] = useState(1)
  const [noIndex, setNoIndex] = useState(0)

  const audioRef = useRef(null)
  const blastId = useRef(0)

  // Global pointer parallax -> CSS variables (no React re-render).
  useEffect(() => {
    let raf = 0
    const onMove = (e) => {
      cancelAnimationFrame(raf)
      raf = requestAnimationFrame(() => {
        const s = document.documentElement.style
        s.setProperty('--mx', (e.clientX / window.innerWidth - 0.5).toFixed(3))
        s.setProperty('--my', (e.clientY / window.innerHeight - 0.5).toFixed(3))
      })
    }
    window.addEventListener('pointermove', onMove)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('pointermove', onMove)
    }
  }, [])

  const origin = (e) => {
    const rect = e.currentTarget.getBoundingClientRect()
    return {
      x: e.clientX || rect.left + rect.width / 2,
      y: e.clientY || rect.top + rect.height / 2,
    }
  }

  const blast = (x, y, after) => {
    const batch = Array.from({ length: 18 }, (_, i) => {
      const angle = (i * 20 * Math.PI) / 180
      const speed = Math.random() * 90 + 70
      return {
        id: blastId.current++,
        x,
        y,
        tx: Math.cos(angle) * speed,
        ty: Math.sin(angle) * speed,
        rot: Math.random() * 360,
        emoji: Math.random() > 0.5 ? '🌸' : '✨',
      }
    })
    setBlasts((prev) => [...prev, ...batch])
    setTimeout(() => {
      setBlasts((prev) => prev.filter((p) => !batch.includes(p)))
    }, 700)
    if (after) setTimeout(after, 350)
  }

  const next = (e, to) => {
    const { x, y } = origin(e)
    blast(x, y, () => go(to, { type: PHASES[to].transition, x, y }))
  }

  const start = (e) => {
    const a = audioRef.current
    if (a && !playing) {
      a.play().then(() => setPlaying(true)).catch(() => {})
    }
    next(e, 1)
  }

  const toggleMusic = () => {
    const a = audioRef.current
    if (!a) return
    if (a.paused) a.play().then(() => setPlaying(true)).catch(() => {})
    else {
      a.pause()
      setPlaying(false)
    }
  }

  const dodge = (e) => {
    if (e.type === 'click') {
      const { x, y } = origin(e)
      blast(x, y)
    }
    setNoSpot(NO_SPOTS[Math.floor(Math.random() * NO_SPOTS.length)])
    setYesScale((s) => Math.min(s + 0.15, 1.6))
    setNoIndex((i) => (i + 1) % NO_PHRASES.length)
  }

  return (
    <div className="app-wrapper">
      <audio ref={audioRef} loop src="/bg-music.mp3" />

      <div className="bg-orbs" aria-hidden="true">
        <i className="orb orb--1" />
        <i className="orb orb--2" />
        <i className="orb orb--3" />
      </div>
      <Petals />

      <button className="music-btn" onClick={toggleMusic} aria-label="Toggle music">
        {playing ? '🔊' : '🔇'}
      </button>

      {blasts.map((p) => (
        <div
          key={p.id}
          className="blast-particle"
          style={{ left: p.x, top: p.y, '--tx': `${p.tx}px`, '--ty': `${p.ty}px`, '--rot': `${p.rot}deg` }}
        >
          {p.emoji}
        </div>
      ))}

      {phase === 0 && (
        <section key="p0" className="phase-container">
          <TiltCard>
            <div className="hero-heart"><HeartCanvas /></div>
            <h1 className="anime-title reveal" style={{ '--i': 0 }}>Hey Nimmu...</h1>
            <p className="body-text reveal" style={{ '--i': 1 }}>
              They say the most beautiful things in the palace are kept carefully hidden away. But the second you walked into my life, everything else just faded into the background.
              <br /><br />
              I built this little secret space just for you. Are you ready to step inside?
            </p>
            <button className="base-btn btn-yes reveal" style={{ '--i': 2 }} onClick={start}>
              Let's Go ✨
            </button>
          </TiltCard>
        </section>
      )}

      {phase === 1 && (
        <section key="p1" className="phase-container">
          <TiltCard>
            <Gyroscope>🧪</Gyroscope>
            <h1 className="anime-title reveal" style={{ '--i': 0 }}>Just One Question</h1>
            <p className="body-text reveal" style={{ '--i': 1 }}>
              I was going to ask an apothecary for a cure, but honestly? I'm completely addicted to you, and I really don't want an antidote. I just want you by my side.
              <br /><br />
              <strong className="gold">Will you be mine forever, Nimmu?</strong>
            </p>
            <div className="btn-wrapper reveal" style={{ '--i': 2 }}>
              <button
                className="base-btn btn-yes"
                style={{ transform: `scale(${yesScale})` }}
                onClick={(e) => next(e, 2)}
              >
                Yes! 🥰
              </button>
              <button
                className="base-btn btn-no"
                style={noSpot}
                onMouseEnter={dodge}
                onTouchStart={dodge}
                onClick={dodge}
              >
                {NO_PHRASES[noIndex]}
              </button>
            </div>
          </TiltCard>
        </section>
      )}

      {phase === 2 && (
        <section key="p2" className="phase-container">
          <TiltCard>
            <PhotoCube />
            <h1 className="anime-title reveal" style={{ '--i': 0 }}>You're Incredible</h1>
            <p className="body-text reveal" style={{ '--i': 1 }}>
              You really have no idea what you do to me, Nimmu. Thank you for your gorgeous smile, your wit, and for just being exactly who you are.
            </p>
            <div className="anime-note reveal" style={{ '--i': 2 }}>
              "You know that look Jinshi gives Maomao? That utterly captivated, completely mesmerized look? Yeah... that's exactly how I look at you. Every single time."
              <br /><br />— Yours, Gokul ❤️
            </div>
            <button className="base-btn btn-yes reveal" style={{ '--i': 3 }} onClick={(e) => next(e, 3)}>
              There's More... 💫
            </button>
          </TiltCard>
        </section>
      )}

      {phase === 3 && (
        <section key="p3" className="phase-container">
          <TiltCard>
            <div className="kissing-emojis" aria-hidden="true">
              <span className="emoji-left">🧑🏻</span>
              <span className="emoji-heart">💖</span>
              <span className="emoji-right">👩🏻</span>
            </div>
            <h1 className="anime-title reveal" style={{ '--i': 0 }}>Just For You</h1>
            <div className="video-frame reveal" style={{ '--i': 1 }}>
              <video src="/video.mp4" autoPlay loop muted playsInline className="video-content" />
            </div>
            <p className="body-text italic reveal" style={{ '--i': 2 }}>
              Every single second with you feels like absolute magic.
            </p>
            <button className="base-btn btn-yes reveal" style={{ '--i': 3 }} onClick={(e) => next(e, 4)}>
              See The Finale ✨
            </button>
          </TiltCard>
        </section>
      )}

      {phase === 4 && (
        <section key="p4" className="phase-container">
          <div className="finale-heart"><HeartCanvas /></div>
          <TiltCard>
            <div className="anime-image-container reveal" style={{ '--i': 0 }}>
              <img src="/jinshi-maomao.jpg" alt="Jinshi and Maomao" className="anime-image" />
            </div>
            <h1 className="tribute-title reveal" style={{ '--i': 1 }}>I Love You 3000</h1>
            <p className="tribute-subtitle reveal" style={{ '--i': 2 }}>My favorite mystery &amp; my perfect cure</p>
            <div className="letter reveal" style={{ '--i': 3 }}>
              Honestly, Nimmu, I could spend a thousand lifetimes trying to figure you out, and I would love every single second of it.
              <br /><br />
              You are the brightest part of my days, the reason I smile at my phone, and the only person I want holding my hand. Thank you for being my absolute favorite reality.
              <div className="signature">— Gokul P Jith</div>
            </div>
          </TiltCard>
        </section>
      )}
    </div>
  )
}
