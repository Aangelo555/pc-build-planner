// ===== IMPORTS =====
import { useEffect, useLayoutEffect, useRef, useState } from 'react'

// ===== PICTURES =====
// every part is its own see-through picture with its own shadow, placed on one big sheet
const FILES = import.meta.env.BASE_URL + "parts/"

// where each picture goes on the sheet: left, top, width
const places = {
  "board-atx": [-12, -22, 630],
  "board-matx": [-12, -22, 630],
  "cpu-am5": [164, 92, 164],
  "cpu-am4": [164, 92, 164],
  "cpu-intel": [164, 92, 164],
  "ram": [354, 28, 160],
  "gpu-short": [-62, 328, 780],
  "gpu-long": [-62, 328, 890],
  "psu": [658, 298, 460],
  "cable-board": [488, 158, 360],
  "cable-short": [418, 258, 360],
  "cable-long": [528, 258, 260],
}

// which picture goes with which part. the first one is used while the spot is empty
const pictures = {
  motherboard: ["board-atx", "board-matx"],
  cpu: ["cpu-am5", "cpu-am4", "cpu-intel"],
  ram: ["ram"],
  gpu: ["gpu-short", "gpu-long"],
  psu: ["psu"],
}

const longCards = ["gpu4", "gpu5", "gpu9", "gpu10", "gpu12", "gpu13"]

function getPicture(key, part) {
  if (!part) return pictures[key][0]
  if (key === "motherboard") return part.size === "ATX" ? "board-atx" : "board-matx"
  if (key === "cpu") return part.socket === "AM4" ? "cpu-am4" : part.socket === "AM5" ? "cpu-am5" : "cpu-intel"
  if (key === "gpu") return longCards.includes(part.id) ? "gpu-long" : "gpu-short"
  return pictures[key][0]
}

// ===== OUTLINES =====
// the yellow line around the part you're choosing. it follows the real shape of each picture
const cpuLine = "M168 105Q168 96 177 96L304 96Q313 96 313 105L313 245Q313 254 304 254L177 254Q168 254 168 245z"

const outlines = {
  "cpu-am5": cpuLine,
  "cpu-am4": cpuLine,
  "cpu-intel": cpuLine,
  "board-atx": "M31 25Q31 16 40 16L523 16Q532 16 532 25L532 630Q532 639 523 639L40 639Q31 639 31 630L31 309Q31 300 24 300L24 300Q17 300 17 291L17 55Q17 46 24 46L24 46Q31 46 31 37z",
  "board-matx": "M31 25Q31 16 40 16L523 16Q532 16 532 25L532 508Q532 517 523 517L40 517Q31 517 31 508L31 309Q31 300 24 300L24 300Q17 300 17 291L17 55Q17 46 24 46L24 46Q31 46 31 37z",
  "ram": "M387 55Q387 46 396 46L407 46Q416 46 416 55L416 313Q416 322 407 322L396 322Q387 322 387 313zM435 55Q435 46 444 46L455 46Q464 46 464 55L464 313Q464 322 455 322L444 322Q435 322 435 313z",
  "gpu-short": "M-3 371Q-3 366 2 366L28 366Q33 366 33 371L33 372Q33 377 38 377L423 377Q428 377 428 373.5L428 373.5Q428 370 433 370L485 370Q490 370 490 373.5L490 373.5Q490 377 495 377L506 377Q511 377 514.8 380.3L521.2 385.7Q525 389 525 394L525 465Q525 470 522.1 474.1L515.9 482.9Q513 487 508 487L38 487Q33 487 33 492L33 492Q33 497 28 497.4L2 499.6Q-3 500 -3 495z",
  "gpu-long": "M-3 371Q-3 366 2 366L28 366Q33 366 33 371L33 372Q33 377 38 377L537 377Q542 377 542 373.5L542 373.5Q542 370 547 370L599 370Q604 370 604 373.5L604 373.5Q604 377 609 377L620 377Q625 377 628.8 380.3L635.2 385.7Q639 389 639 394L639 465Q639 470 636.1 474.1L629.9 482.9Q627 487 622 487L38 487Q33 487 33 492L33 492Q33 497 28 497.4L2 499.6Q-3 500 -3 495z",
  "psu": "M692 342Q692 332 702 332L998 332Q1008 332 1008 342L1008 617Q1008 627 998 627L702 627Q692 627 692 617z",
}

// ===== CAMERA =====
// the area it looks at for each part: left, top, width, height
const shots = {
  all: [0, -4, 1024, 668],
  cpu: [36, 10, 400, 330],
  motherboard: [12, 0, 540, 660],
  ram: [226, 10, 390, 350],
  gpu: [-20, 0, 740, 656],
  psu: [610, 270, 440, 390],
}

// ===== CLICK AREAS =====
// invisible shapes on top of the pictures, with the name of the part
const spots = [
  { key: "motherboard", label: "Motherboard", x: 266, y: 299, shape: "M32 20H530V636H32z" },
  { key: "cpu", label: "CPU", x: 240, y: 175, shape: "M176 104H304V246H176z" },
  { key: "ram", label: "RAM", x: 427, y: 186, turn: true, shape: "M366 42H466V330H366z" },
  { key: "gpu", label: "Graphics card", x: 150, y: 460, shape: "M6 380H638V484H6z" },
  { key: "psu", label: "Power supply", x: 850, y: 594, shape: "M696 336H1004V622H696z" },
]

// ===== COMPONENT =====
// your PC lying on a desk, seen from above. empty spots are faint prints, picked parts are solid.
// active = the part the camera moves to (null shows everything), preview = the part you're pointing at in the list
function BuildDrawing({ build, active, preview, onOpen }) {

  // ----- State -----
  const frameRef = useRef(null)
  const [size, setSize] = useState(null)   // size of the space it has on the page
  const [moving, setMoving] = useState(false)   // starts on the whole PC, then moves in

  useLayoutEffect(() => {
    const observer = new ResizeObserver(([entry]) => setSize(entry.contentRect))
    observer.observe(frameRef.current)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    const timer = setTimeout(() => setMoving(true), 500)
    return () => clearTimeout(timer)
  }, [])

  // ----- Camera -----
  const [x, y, width, height] = shots[moving && active ? active.key : "all"]
  const zoom = size ? Math.min(size.width / width, size.height / height) : 1
  const moveX = size ? size.width / 2 - (x + width / 2) * zoom : 0
  const moveY = size ? size.height / 2 - (y + height / 2) * zoom : 0

  // ----- What's on the desk -----
  const shown = preview ? { ...build, [active.key]: preview } : build
  const { cpu, motherboard, ram, gpu, psu } = shown
  const cpuWords = cpu ? cpu.name.replace(" Plus", "").split(" ") : []

  function showPicture(name, state) {
    const [left, top, width] = places[name]
    return <img className={"piece " + state} key={name} src={FILES + name + ".webp"} style={{ left, top, width }} alt="" />
  }

  // ----- One part -----
  function showPart(key) {
    const isActive = active?.key === key
    const state = isActive && preview ? "preview" : build[key] ? "on" : isActive ? "open" : "empty"
    const picture = getPicture(key, shown[key])
    return pictures[key].map((name) => showPicture(name, name === picture ? state : "hidden"))
  }

  // cables only show up when there's something on both ends
  function showCable(name, connected) {
    return showPicture(name, connected ? "cable" : "hidden")
  }

  // ----- Layout -----
  // clicking is a shortcut for the mouse. the steps at the top do the same for keyboards
  return (
    <div className="desk" ref={frameRef} aria-hidden="true">
      {size && (
        <div className={active ? "sheet close-up" : "sheet"} style={{ transform: "translate(" + moveX + "px, " + moveY + "px) scale(" + zoom + ")", "--zoom": zoom }}>
          {showPart("motherboard")}
          {showPart("cpu")}
          {showPart("ram")}
          {showCable("cable-board", build.psu && build.motherboard)}
          {showPart("gpu")}
          {["short", "long"].map((length) => showCable("cable-" + length, build.psu && build.gpu && getPicture("gpu", shown.gpu) === "gpu-" + length))}
          {showPart("psu")}

          <svg viewBox="0 0 1024 660">
            {/* names printed on the parts */}
            {cpu && (
              <g className="print dark" key={cpu.id}>
                <text x="240" y="170" fontSize="11">{cpuWords.slice(1, -1).join(" ")}</text>
                <text x="240" y="187" fontSize="14" fontWeight="700">{cpuWords[cpuWords.length - 1]}</text>
              </g>
            )}
            {motherboard && <text className="print center" key={motherboard.id} x="266" y="304" fontSize="14">{motherboard.name}</text>}
            {ram && <text className="print center" key={ram.id} x="427" y="186" fontSize="14" dominantBaseline="central" transform="rotate(90 427 186)">{ram.size} {ram.ramType}</text>}
            {gpu && <text className="print name" key={gpu.id} x="50" y="443" fontSize="25">{gpu.name.replace("NVIDIA ", "").replace("AMD ", "")}</text>}
            {psu && <text className="print name" key={psu.id} x="718" y="602" fontSize="21">{psu.wattage}W</text>}

            {/* click areas */}
            {onOpen && spots.map((spot) => (
              <g key={spot.key} className={"spot" + (active?.key === spot.key ? " open" : "") + (build.motherboard && spot.key !== "psu" ? " light" : "")} onClick={() => onOpen(spot.key)}>
                <path className="spot-area" d={spot.shape} />
                <path className="outline" d={outlines[getPicture(spot.key, shown[spot.key])]} pathLength="1" />
                {!shown[spot.key] && <text x={spot.x} y={spot.y} transform={spot.turn ? "rotate(90 " + spot.x + " " + spot.y + ")" : undefined}>{spot.label}</text>}
              </g>
            ))}
          </svg>
        </div>
      )}
    </div>
  )
}

export default BuildDrawing
