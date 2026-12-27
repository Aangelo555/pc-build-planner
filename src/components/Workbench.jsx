// ===== IMPORTS =====
import { useState } from 'react'
import parts from '../data/parts'
import screens from '../data/screens'
import slots from '../data/slots'
import sockets from '../data/sockets'
import BuildDrawing from './BuildDrawing'
import { checkPart, getIssues, getWarnings, getPowerNeeded } from '../utils/compatibility'
import { getSpecs } from '../utils/specs'

// ===== GROUPS =====
// CPUs and motherboards are split by socket, graphics cards by the monitor they suit
const notes = { ...sockets, ...screens }
const getGroup = (part) => part.socket || part.screen

// ===== COMPONENT =====
// the builder itself: your PC on a desk, and the choices next to it.
// used by the builder page and by the demo on the home page, so they always match
// active = the slot being picked (null shows the whole build), tab = the side that's open (null picks one for you)
// reset = the start over button, save = the save form
function Workbench({ build, active, tab, onTab, onOpen, onPick, onRemove, reset, save }) {

  // ----- State -----
  // the part you're pointing at, so it shows up on the desk before you pick it
  const [preview, setPreview] = useState(null)

  function pick(part) {
    setPreview(null)
    onPick(part)
  }

  // ----- Totals -----
  const picked = slots.filter((slot) => build[slot.key])
  const total = picked.reduce((sum, slot) => sum + build[slot.key].price, 0)
  const isDone = picked.length === slots.length

  // ----- Power -----
  const needed = build.cpu || build.gpu ? getPowerNeeded(build) : 0

  // the cheapest power supply that stays under 80%
  const bestPsu = needed > 0 ? parts.psu.find((part) => needed / part.wattage <= 0.8) : null

  let power = "Pick a part to start"
  if (needed > 0) power = build.psu ? needed + "W of " + build.psu.wattage + "W" : "Needs " + needed + "W"
  else if (picked.length > 0) power = picked.length + " of " + slots.length + " parts"

  // ----- Does it all work? -----
  const issue = getIssues(build)[0]
  const isTight = getWarnings(build).length > 0

  // ----- Choosing a part -----
  function showChoices() {

    // old parts are hidden, unless they're in the build you opened
    const all = parts[active.key].filter((part) => !part.old || part.id === build[active.key]?.id)

    // ----- Sides, like AMD or Intel -----
    const canPick = (part) => !checkPart(active.key, part, build)
    const tabs = active.group ? [...new Set(all.map(active.group))] : []

    // opens on the part you picked, or the first side that works with your build
    const start = build[active.key] || all.find(canPick) || all[0]
    const openTab = tab || (active.group && active.group(start))
    const options = active.group ? all.filter((part) => active.group(part) === openTab) : all

    // RAM and power supplies have no groups, so they're one plain list
    const groups = [...new Set(options.map(getGroup))]

    // the CPU or motherboard you already have, to point out the socket that matches
    const other = active.key === "cpu" ? build.motherboard : build.cpu
    const otherName = active.key === "cpu" ? "board" : "CPU"

    // ----- One part -----
    function showOption(part) {
      const reason = checkPart(active.key, part, build)
      const isPicked = build[active.key]?.id === part.id
      const show = () => setPreview(reason || isPicked ? null : part)

      return (
        <li key={part.id} className={isPicked ? "option picked" : "option"}>
          <button
            className="option-pick"
            disabled={Boolean(reason)}
            onClick={() => pick(part)}
            onMouseEnter={show}
            onMouseLeave={() => setPreview(null)}
            onFocus={show}
            onBlur={() => setPreview(null)}
            data-part={part.id}
          >
            {/* the brand is already in the question, so it's left out here */}
            <span className="option-name">{part.name.replace(openTab + " ", "")}</span>
            {!isPicked && (
              <span className={reason ? "option-info reason" : "option-info"}>
                {part === bestPsu && <b>Best for your build</b>}
                {reason || getSpecs(part)}
              </span>
            )}
            <span className="option-price">S${part.price.toLocaleString()}</span>
          </button>
          {isPicked && <button className="option-remove" onClick={() => onRemove(active.key)}>Remove</button>}
        </li>
      )
    }

    return (
      <div className="ask" key={active.key}>
        {/* the question is the filter: click AMD or Intel to switch sides */}
        <h2>
          {active.before && active.before + " "}
          {tabs.map((name, i) => (
            <span key={name}>
              {i > 0 && <span className="or"> or </span>}
              <button className="side" aria-pressed={name === openTab} onClick={() => onTab(name)} data-tab={name}>{name}</button>
            </span>
          ))}
          {tabs.length > 0 ? <span className="or">?</span> : active.title}
        </h2>
        <p className="hint">{active.hint}</p>

        <div className="lists" key={openTab}>
          {groups.map((group) => (
            <section className={group ? "list split" : "list"} key={group || "all"}>
              {group && (
                <div className="list-head">
                  <h3>{group}</h3>
                  {other?.socket === group
                    ? <p className="match">Fits your {otherName}</p>
                    : <p>{notes[group].note}</p>}
                </div>
              )}
              <ul>
                {options.filter((part) => getGroup(part) === group).map(showOption)}
              </ul>
            </section>
          ))}
        </div>
      </div>
    )
  }

  // ----- The whole build -----
  // opens by itself once you've picked all 5 parts. click a row to change it
  function showReview() {
    return (
      <div className="ask" key="review">
        <h2>{issue ? "Not quite yet." : isDone ? "Ready to build." : picked.length + " of " + slots.length + " picked."}</h2>
        <p className={issue ? "hint bad" : "hint"}>
          {issue || (isTight ? "It works, but a bigger power supply is safer." : isDone ? "Every part works together. Click one if you want to change it." : "Click a part to add or change it.")}
        </p>

        <ul className="lists review">
          {slots.map((slot) => {
            const part = build[slot.key]

            return (
              <li key={slot.key}>
                <button className="row" onClick={() => onOpen(slot)}>
                  <span className="row-label">{slot.label}</span>
                  <span className={part ? "row-name" : "row-name empty"}>{part ? part.name : "Not picked yet"}</span>
                  <span className="row-price">{part ? "S$" + part.price.toLocaleString() : "Add"}</span>
                </button>
              </li>
            )
          })}
        </ul>
      </div>
    )
  }

  // ----- Layout -----
  return (
    <div className="bench">
      <div className="bench-grid">

        {/* ----- Steps ----- */}
        <div className="steps">
          {slots.map((slot) => {
            const isOpen = slot.key === active?.key

            return (
              <button
                className={"step" + (isOpen ? " open" : "") + (build[slot.key] ? " filled" : "")}
                key={slot.key}
                aria-label={slot.label + (build[slot.key] ? ", picked" : "")}
                aria-current={isOpen ? "step" : undefined}
                onClick={() => onOpen(slot)}
              >
                <span className="step-label">{slot.label}</span>
                <span className="step-short">{slot.short}</span>
              </button>
            )
          })}
        </div>

        {/* ----- Your PC ----- */}
        <div className="stage">
          <BuildDrawing build={build} active={active} preview={preview} onOpen={(key) => onOpen(slots.find((slot) => slot.key === key))} />
        </div>

        {/* ----- Choices, or the whole build ----- */}
        <div className="side-text">
          {active ? showChoices() : showReview()}

          {/* ----- Price, power and buttons ----- */}
          <div className="bench-foot">
            <div className="sum">
              <p className="sum-total">S${total.toLocaleString()}</p>
              <p className={issue ? "sum-power bad" : "sum-power"}>{power}</p>
            </div>
            {reset}
            {!active && save}
            {active && picked.length > 0 && (
              <button className="btn" onClick={() => onOpen(null)}>Review build</button>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

export default Workbench
