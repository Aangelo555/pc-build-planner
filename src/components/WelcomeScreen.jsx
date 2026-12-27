// ===== IMPORTS =====
import { useEffect, useRef, useState } from 'react'
import Demo from './Demo'
import Intro from './Intro'
import Logo from './Logo'

// ===== LINKS =====
const links = [
  { name: "Portfolio", url: "https://angelohowe.vercel.app" },
  { name: "GitHub", url: "https://github.com/Aangelo555/pc-build-planner" },
  { name: "LinkedIn", url: "https://www.linkedin.com/in/angelo-h-a74b47377/" },
]

const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches

// ===== COMPONENT =====
function WelcomeScreen({ onStart }) {

  // ----- State -----
  const [leaving, setLeaving] = useState(false)
  const lightRef = useRef(null)
  const light = useRef({ now: 72, target: 72, frame: 0 })   // in % across the page

  // fade the page out first, then open the builder
  function handleStart() {
    setLeaving(true)
    setTimeout(() => onStart(null), 300)
  }

  // ----- Light on the footer name -----
  // the mouse only sets the target, slideLight does the moving
  function moveLight(e) {
    light.current.target = (e.clientX / window.innerWidth) * 100
    if (!light.current.frame) light.current.frame = requestAnimationFrame((time) => slideLight(time, time - 16))
  }

  // moves part of the way there every frame, then stops when it arrives
  function slideLight(time, lastTime) {
    const { now, target } = light.current
    const step = reduceMotion ? 1 : 1 - Math.exp(-(time - lastTime) / 110)
    const next = Math.abs(target - now) < 0.05 ? target : now + (target - now) * step

    light.current.now = next
    lightRef.current.style.transform = `translateX(${next - 50}%)`
    light.current.frame = next === target ? 0 : requestAnimationFrame((newTime) => slideLight(newTime, time))
  }

  // stop it when you leave the page
  useEffect(() => {
    const current = light.current
    return () => {
      cancelAnimationFrame(current.frame)
      current.frame = 0
    }
  }, [])

  // ----- Layout -----
  return (
    <main className={leaving ? "home leaving" : "home"}>

      {/* ===== TOP BAR ===== */}
      <header className="nav wrap">
        <Logo />
      </header>

      {/* ===== HERO ===== */}
      <Intro onStart={handleStart} />

      {/* ===== WHAT IT IS ===== */}
      <section className="about">
        <div className="wrap">
          <div className="about-head">
            <h2>A free planner for building your own PC.</h2>
            <p>Pick your parts one by one. Anything that won't work with the rest is crossed out, with the reason.</p>
          </div>

          {/* people try to click the demo, so it opens the real builder */}
          <div className="demo-link" onClick={handleStart}>
            <Demo />
          </div>
        </div>
      </section>

      {/* ===== FOOTER ===== */}
      <footer className="foot wrap" onMouseMove={moveLight}>
        <div className="foot-top">
          <p>A student project. Prices are rough estimates in SGD.</p>
          <nav className="foot-links">
            {links.map((link) => (
              <a key={link.name} href={link.url} target="_blank" rel="noreferrer">{link.name}</a>
            ))}
          </nav>
        </div>

        <h2 className="foot-name">
          <span className="foot-shine" aria-hidden="true">
            <span className="foot-light" ref={lightRef} />
          </span>
          <span className="foot-text">Built by Angelo</span>
        </h2>

        <p className="foot-credit">
          RTX 4090 model by <a href="https://sketchfab.com/3d-models/geforce-rtx-4090-founders-edition-d417c0b4c3bd475eb9669afcd14a2601" target="_blank" rel="noreferrer">exéla</a>, CC BY-NC 4.0
        </p>
      </footer>

    </main>
  )
}

export default WelcomeScreen
