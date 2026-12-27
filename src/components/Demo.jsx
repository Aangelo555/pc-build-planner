// ===== IMPORTS =====
import { useEffect, useRef, useState } from 'react'
import parts from '../data/parts'
import slots, { emptyBuild } from '../data/slots'
import Workbench from './Workbench'

// ===== WHAT THE DEMO DOES =====
// pick = click a part, tab = click a tab. wait = pause after, in ms
const moves = [
  { slot: "cpu", id: "cpu3", pick: true, wait: 700 },
  { slot: "motherboard", id: "mb3", pick: true, wait: 900 },
  { slot: "ram", tab: "DDR4", wait: 1700 },   // crossed out on this board
  { slot: "ram", tab: "DDR5", wait: 500 },
  { slot: "ram", id: "ram3", pick: true, wait: 700 },
  { slot: "gpu", id: "gpu8", pick: true, wait: 700 },
  { slot: "psu", id: "psu3", pick: true, wait: 4000 },
]
const MOUSE_TIME = 750   // same as the mouse transition in App.css

const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
const findPart = (slot, id) => parts[slot].find((part) => part.id === id)

// stopped on the RAM list, for people who turned animations off
const stillBuild = { ...emptyBuild, cpu: findPart("cpu", "cpu3"), motherboard: findPart("motherboard", "mb3") }

// ===== COMPONENT =====
// plays the real builder by itself, like someone's using it
function Demo() {

  // ----- State -----
  const [build, setBuild] = useState(reduceMotion ? stillBuild : emptyBuild)
  const [active, setActive] = useState(reduceMotion ? slots[2] : slots[0])
  const [tab, setTab] = useState(reduceMotion ? "DDR4" : null)
  const [mouse, setMouse] = useState({ x: 0, y: 0, shown: false, down: false })
  const [onScreen, setOnScreen] = useState(false)
  const frameRef = useRef(null)

  // ----- Only play while it's on screen -----
  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => setOnScreen(entry.isIntersecting), { threshold: 0.3 })
    observer.observe(frameRef.current)
    return () => observer.disconnect()
  }, [])

  // ----- Play -----
  useEffect(() => {
    if (!onScreen || reduceMotion) return
    let stopped = false
    const wait = (ms) => new Promise((done) => setTimeout(done, ms))

    async function run() {
      while (!stopped) {
        // start again from an empty build
        setBuild(emptyBuild)
        setActive(slots[0])
        setTab(null)
        setMouse({ x: 0.8, y: 0.85, shown: false, down: false })
        await wait(700)

        for (const move of moves) {
          if (stopped) return

          // move the mouse onto the part
          const frame = frameRef.current.getBoundingClientRect()
          const target = frameRef.current.querySelector(move.tab ? '[data-tab="' + move.tab + '"]' : '[data-part="' + move.id + '"]').getBoundingClientRect()
          const x = (target.left - frame.left + target.width * 0.4) / frame.width
          const y = (target.top - frame.top + target.height * 0.55) / frame.height
          setMouse({ x, y, shown: true, down: false })
          await wait(MOUSE_TIME + 150)
          if (stopped) return

          // click
          setMouse({ x, y, shown: true, down: true })
          await wait(140)
          if (stopped) return
          setMouse({ x, y, shown: true, down: false })

          if (move.tab) setTab(move.tab)
          if (move.pick) {
            setBuild((old) => ({ ...old, [move.slot]: findPart(move.slot, move.id) }))

            // open the next slot, or the whole build after the last one. same as the real builder
            setActive(slots[slots.findIndex((slot) => slot.key === move.slot) + 1] || null)
            setTab(null)
          }
          await wait(move.wait)
        }
      }
    }

    run()
    return () => { stopped = true }
  }, [onScreen])

  // ----- Layout -----
  // inert = can't be clicked or tabbed into, it's only a preview
  return (
    <div className="demo" ref={frameRef} inert role="img" aria-label="The builder being used: a CPU and motherboard are picked, DDR4 RAM is crossed out because the board needs DDR5, then the rest of the build is filled in.">
      <Workbench build={build} active={active} tab={tab} onTab={() => {}} onOpen={() => {}} onPick={() => {}} onRemove={() => {}} save={<span className="btn save">Save build</span>} />

      <svg
        className={mouse.shown ? "demo-mouse shown" : "demo-mouse"}
        style={{ left: mouse.x * 100 + "%", top: mouse.y * 100 + "%", scale: mouse.down ? 0.82 : 1 }}
        viewBox="0 0 24 24"
        aria-hidden="true"
      >
        <path d="M4 2l15.5 12.2-7 .9L8.7 21z" fill="#0a0b0c" stroke="#fff" strokeWidth="1.6" strokeLinejoin="round" />
      </svg>
    </div>
  )
}

export default Demo
