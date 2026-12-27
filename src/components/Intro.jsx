// ===== IMPORTS =====
import { useEffect, useRef, useState } from 'react'

// ===== FILES =====
const FILES = import.meta.env.BASE_URL
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches

// ===== COMPONENT =====
function Intro({ onStart }) {

  // ----- State -----
  const [paused, setPaused] = useState(false)
  const videoRef = useRef(null)

  // ----- Play in a loop, but only while it's on screen -----
  useEffect(() => {
    const video = videoRef.current
    if (!video || paused) return

    const observer = new IntersectionObserver(([entry]) => {
      // if the browser blocks autoplay, the first frame just stays there
      if (entry.isIntersecting) video.play().catch(() => {})
      else video.pause()
    })
    observer.observe(video)

    return () => {
      observer.disconnect()
      video.pause()
    }
  }, [paused])

  // ----- See how it works: go to the next section -----
  function scrollDown(e) {
    const next = e.currentTarget.closest('.hero').nextElementSibling
    next.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth' })
  }

  // ----- Layout -----
  return (
    <section className="hero">
      {reduceMotion
        ? <img className="hero-video" src={FILES + "intro-end.webp"} alt="" />
        : (
          <video
            className="hero-video"
            ref={videoRef}
            src={FILES + "intro.mp4"}
            poster={FILES + "intro-start.webp"}
            muted
            loop
            playsInline
            preload="auto"
          />
        )}

      {/* headline on the left, what it does on the right */}
      <div className="hero-text wrap">
        <h1>Build it once.</h1>
        <div className="hero-side">
          <p>Plan your PC and find the parts that won't work together before you pay for them.</p>
          <div className="hero-actions">
            <button className="btn" onClick={onStart}>Start your build</button>
            <button className="hero-more" onClick={scrollDown}>
              See how it works
              <svg viewBox="0 0 12 14" width="12" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M6 1v12M1 8l5 5 5-5" />
              </svg>
            </button>
          </div>
        </div>
      </div>

      {!reduceMotion && (
        <button className="hero-pause" onClick={() => setPaused(!paused)} aria-label={paused ? "Play video" : "Pause video"}>
          <svg viewBox="0 0 16 16" width="16" fill="currentColor" aria-hidden="true">
            <path d={paused ? "M4 2.2v11.6L13.6 8z" : "M3.5 2.5h3v11h-3zM9.5 2.5h3v11h-3z"} />
          </svg>
        </button>
      )}
    </section>
  )
}

export default Intro
