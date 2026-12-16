// ===== IMPORTS =====
import { Suspense, useState } from 'react'
import { Canvas } from '@react-three/fiber'
import { OrbitControls, Environment, useProgress } from '@react-three/drei'
import GPUModel from './GPUModel'

// ===== COMPONENT =====
function WelcomeScreen({ onStart }) {

  // ----- 3D loading progress -----
  // progress goes from 0 to 100 while the GPU model and lighting download
  const { progress } = useProgress()
  const loaded = progress === 100

  // ----- State -----
  const [hovering, setHovering] = useState(false)   // fans spin while the button is hovered
  const [leaving, setLeaving] = useState(false)

  // fade the page out first, then open the builder
  function handleStart() {
    setLeaving(true)
    setTimeout(onStart, 400)
  }

  // ----- Layout -----
  return (
    <section className={leaving ? "welcome leaving" : "welcome"}>

      {/* Top bar */}
      <nav className="welcome-nav">
        <span className="logo">PC Build Planner</span>

        <div className="nav-right">
          <a className="built-by" href="https://angelohowe.vercel.app" target="_blank" rel="noreferrer">
            Built by <strong>Angelo</strong>
          </a>
          {/* GitHub logo */}
          <a className="github-btn" href="https://github.com/Aangelo555/pc-build-planner" target="_blank" rel="noreferrer" aria-label="GitHub">
            <svg viewBox="0 0 24 24" fill="currentColor">
              <path d="M12 .5a12 12 0 0 0-3.8 23.4c.6.1.8-.3.8-.6v-2.1c-3.3.7-4-1.4-4-1.4-.6-1.4-1.4-1.8-1.4-1.8-1.1-.7.1-.7.1-.7 1.2.1 1.8 1.2 1.8 1.2 1.1 1.8 2.8 1.3 3.5 1 .1-.8.4-1.3.8-1.6-2.7-.3-5.5-1.3-5.5-5.9 0-1.3.5-2.4 1.2-3.2-.1-.3-.5-1.5.1-3.2 0 0 1-.3 3.3 1.2a11.5 11.5 0 0 1 6 0C17 4.7 18 5 18 5c.7 1.7.2 2.9.1 3.2.8.8 1.2 1.9 1.2 3.2 0 4.6-2.8 5.6-5.5 5.9.4.4.8 1.1.8 2.2v3.3c0 .3.2.7.8.6A12 12 0 0 0 12 .5z" />
            </svg>
          </a>
        </div>
      </nav>

      {/* Big headline, sits behind the GPU */}
      <h1 className="welcome-title"><span>Every part fits.</span></h1>

      {/* 3D GPU, floats in front of the headline */}
      <div className="welcome-model">

        {/* shows until the 3D model has finished loading */}
        <p className={loaded ? "model-loading hidden" : "model-loading"}>
          Loading 3D model {Math.round(progress)}%
        </p>

        <Canvas camera={{ position: [0, 0.6, 5.6], fov: 38 }} dpr={[1, 2]}>
          <ambientLight intensity={0.4} />
          <directionalLight position={[4, 6, 5]} intensity={2} />
          {/* lights from behind, they catch the edges so it stands out on black */}
          <directionalLight position={[-5, 2, -4]} intensity={2.5} color="#dfe6ff" />
          <directionalLight position={[5, 1, -4]} intensity={1.5} color="#dfe6ff" />
          <Suspense fallback={null}>
            {/* floats with its reflection underneath */}
            <GPUModel spinning={hovering} />
            {/* lighting file is kept in /public so it never depends on another site */}
            <Environment files="/studio_small_03_1k.hdr" />
          </Suspense>
          {/* drag to turn it, but never from below the floor */}
          <OrbitControls enableZoom={false} enablePan={false} minPolarAngle={Math.PI / 3} maxPolarAngle={Math.PI / 2} />
        </Canvas>
      </div>

      {/* Text + buttons under the GPU */}
      <div className="welcome-bottom">
        <p className="welcome-sub">
          Plan your PC build and see straight away<br />
          if the parts work together.
        </p>
        <div className="welcome-actions">
          <button
            className="btn-light"
            onClick={handleStart}
            onMouseEnter={() => setHovering(true)}
            onMouseLeave={() => setHovering(false)}
            onFocus={() => setHovering(true)}
            onBlur={() => setHovering(false)}
          >
            {/* little fan, spins with the GPU's fans on hover */}
            <svg className="btn-fan" viewBox="0 0 24 24" aria-hidden="true">
              <circle cx="12" cy="12" r="10.5" fill="none" stroke="currentColor" strokeWidth="1.5" />
              {[0, 72, 144, 216, 288].map((angle) => (
                <path
                  key={angle}
                  d="M12 12 C12 7.5 14.5 4.5 17 5.2 C16 8 14.5 10.3 12 12 Z"
                  fill="currentColor"
                  transform={"rotate(" + angle + " 12 12)"}
                />
              ))}
              <circle cx="12" cy="12" r="2" fill="currentColor" />
            </svg>
            Start building
          </button>
        </div>
      </div>

      {/* Quick facts along the bottom */}
      <ul className="welcome-facts">
        <li><strong>24</strong>Parts to pick from</li>
        <li><strong>3</strong>Live compatibility checks</li>
        <li><strong>Free</strong>Save builds to your account</li>
      </ul>

    </section>
  )
}

export default WelcomeScreen
