import SplitText from './SplitText.jsx'
import TiltCard from './TiltCard.jsx'

const reveal = (d) => ({ '--d': d })

export function Welcome({ onStart }) {
  return (
    <TiltCard>
      <div className="anime-image-container reveal" style={reveal(0)}>
        <img src="/maomao.jpg" alt="Maomao" className="anime-image" onError={(e) => (e.target.style.display = 'none')} />
      </div>
      <SplitText text="Hey Nimmu..." className="anime-title" />
      <p className="body-text reveal" style={reveal(3)}>
        They say the most beautiful things in the palace are kept carefully hidden away. But the second you walked into my life, everything else just faded into the background.
        <br /><br />
        I built this little secret space just for you. Are you ready to step inside?
      </p>
      <button className="base-btn btn-yes reveal" style={reveal(5)} onClick={onStart}>
        Let's Go ✨
      </button>
    </TiltCard>
  )
}

export function Question({ onYes, onNoMove, noPosition, noText, yesScale }) {
  return (
    <TiltCard>
      <div className="gold-badge reveal" style={reveal(0)}>🧪</div>
      <SplitText text="Just One Question" className="anime-title" />
      <p className="body-text reveal" style={reveal(3)}>
        I was going to ask an apothecary for a cure, but honestly? I'm completely addicted to you, and I really don't want an antidote. I just want you by my side.
        <br /><br />
        <strong style={{ color: 'var(--imperial-gold)' }}>Will you be mine forever, Nimmu?</strong>
      </p>
      <div className="btn-wrapper reveal" style={reveal(5)}>
        <button className="base-btn btn-yes" style={{ '--yes-scale': yesScale }} onClick={onYes}>
          Yes! 🥰
        </button>
        <button
          className="base-btn btn-no"
          style={{ top: noPosition.top, left: noPosition.left }}
          onMouseEnter={onNoMove}
          onTouchStart={onNoMove}
          onClick={onNoMove}
        >
          {noText}
        </button>
      </div>
    </TiltCard>
  )
}

export function Reveal({ onNext }) {
  return (
    <TiltCard>
      <div className="gold-badge reveal" style={reveal(0)}>🌙</div>
      <SplitText text="You're Incredible" className="anime-title" />
      <p className="body-text reveal" style={reveal(3)}>
        You really have no idea what you do to me, Nimmu. Thank you for your gorgeous smile, your wit, and for just being exactly who you are.
      </p>
      <div className="anime-note reveal" style={reveal(5)}>
        "You know that look Jinshi gives Maomao? That utterly captivated, completely mesmerized look? Yeah... that's exactly how I look at you. Every single time."
        <br /><br />— Yours, Gokul ❤️
      </div>
      <br />
      <button className="base-btn btn-yes reveal" style={reveal(7)} onClick={onNext}>
        There's More... 💫
      </button>
    </TiltCard>
  )
}

export function VideoPhase({ onNext }) {
  return (
    <TiltCard>
      <div className="kissing-emojis reveal" style={reveal(0)}>
        <div className="emoji-left">🧑🏻</div>
        <div className="emoji-heart">💖</div>
        <div className="emoji-right">👩🏻</div>
      </div>
      <SplitText text="Just For You" className="anime-title" />
      <div className="video-frame reveal" style={reveal(3)}>
        <video src="/video.mp4" autoPlay loop muted playsInline className="video-content" />
      </div>
      <p className="body-text reveal" style={{ ...reveal(4), fontStyle: 'italic', marginBottom: 25 }}>
        Every single second with you feels like absolute magic.
      </p>
      <button className="base-btn btn-yes reveal" style={reveal(5)} onClick={onNext}>
        See The Finale ✨
      </button>
    </TiltCard>
  )
}

export function Finale() {
  return (
    <TiltCard>
      <div className="finale-content">
        <div className="anime-image-container reveal" style={reveal(0)}>
          <img src="/jinshi-maomao.jpg" alt="Jinshi and Maomao" className="anime-image" />
        </div>
        <SplitText text="I Love You 3000" className="tribute-title" />
        <p className="tribute-subtitle reveal" style={reveal(4)}>My favorite mystery &amp; my perfect cure</p>
        <div className="finale-letter reveal" style={reveal(6)}>
          Honestly, Nimmu, I could spend a thousand lifetimes trying to figure you out, and I would love every single second of it.
          <br /><br />
          You are the brightest part of my days, the reason I smile at my phone, and the only person I want holding my hand. Thank you for being my absolute favorite reality.
          <div style={{ textAlign: 'right', marginTop: 16 }}>
            <strong style={{ color: 'var(--imperial-gold)' }}>— Gokul P Jith</strong>
          </div>
        </div>
      </div>
    </TiltCard>
  )
}
