// ===== IMPORTS =====
import { useState } from 'react'
import slots, { emptyBuild } from '../data/slots'
import TopBar from './TopBar'
import Workbench from './Workbench'
import API_URL from '../api'

// ===== COMPONENT =====
function BuilderScreen({ startBuild, token, username, onBack, onOpenSaved, onNeedLogin, onLogout }) {

  // ----- State -----
  // start with a saved build if one was opened, otherwise empty
  const [build, setBuild] = useState(startBuild || emptyBuild)

  // the slot that's open, starts on the first empty one. null shows the whole build
  const [active, setActive] = useState(slots.find((slot) => !build[slot.key]) || null)

  const [buildName, setBuildName] = useState("")
  const [saveMessage, setSaveMessage] = useState("")
  const [saving, setSaving] = useState(false)

  const [tab, setTab] = useState(null)   // AMD or Intel, null lets the builder choose
  const [oldBuild, setOldBuild] = useState(null)   // kept after starting over, so you can undo it

  // ----- Functions -----
  function openSlot(slot) {
    setActive(slot)
    setTab(null)
    setSaveMessage("")
  }

  function pickPart(part) {
    const newBuild = { ...build, [active.key]: part }
    setBuild(newBuild)
    setOldBuild(null)

    // go to the next empty slot, or to the whole build if everything's picked
    openSlot(slots.find((slot) => !newBuild[slot.key]) || null)
  }

  function removePart(key) {
    setBuild({ ...build, [key]: null })
    setSaveMessage("")
  }

  function resetBuild() {
    setOldBuild(build)
    setBuild(emptyBuild)
    openSlot(slots[0])
  }

  function undoReset() {
    setBuild(oldBuild)
    openSlot(slots.find((slot) => !oldBuild[slot.key]) || null)
    setOldBuild(null)
  }

  // ----- Total -----
  const picked = slots.filter((slot) => build[slot.key])
  const totalPrice = picked.reduce((sum, slot) => sum + build[slot.key].price, 0)

  // ----- Save build to the database -----
  async function saveBuild() {
    // not logged in yet, send them to log in (their build is kept)
    if (!token) {
      onNeedLogin(build)
      return
    }

    if (buildName.trim() === "") {
      setSaveMessage("Give your build a name first")
      return
    }

    // only send each part's id, not the whole part
    const partIds = {}
    for (const slot of slots) {
      partIds[slot.key] = build[slot.key] ? build[slot.key].id : null
    }

    setSaving(true)
    setSaveMessage("")

    try {
      const res = await fetch(API_URL + "/api/builds", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": "Bearer " + token,
        },
        body: JSON.stringify({ name: buildName, parts: partIds, totalPrice: totalPrice }),
      })

      if (res.status === 401) {
        setSaveMessage("Your login expired, please log in again")
        onLogout()
      } else if (!res.ok) {
        const data = await res.json()
        setSaveMessage(data.message || "Could not save build")
      } else {
        setSaveMessage("Build saved")
        setBuildName("")
      }
    } catch (err) {
      setSaveMessage("Can't reach the server right now")
    }

    setSaving(false)
  }

  // ----- Save box -----
  // only shows once you're looking at the whole build
  // you only see the name box once you're logged in
  const saveBox = (
    <form className={token ? "save named" : "save"} onSubmit={(e) => { e.preventDefault(); saveBuild() }}>
      {token && (
        <input
          className="input"
          type="text"
          placeholder="Name this build"
          aria-label="Build name"
          value={buildName}
          onChange={(e) => setBuildName(e.target.value)}
        />
      )}
      <button className="btn" type="submit" disabled={saving || picked.length === 0}>
        {!token ? "Log in to save" : saving ? "Saving..." : "Save build"}
      </button>
      {saveMessage && <p className="save-message" role="status">{saveMessage}</p>}
    </form>
  )

  // ----- Start over -----
  // turns into undo right after, until you pick a new part
  let resetButton = null
  if (picked.length > 0) resetButton = <button className="btn soft reset" onClick={resetBuild}>Start over</button>
  else if (oldBuild) resetButton = <button className="btn soft reset" onClick={undoReset}>Undo</button>

  // ----- Layout -----
  return (
    <main className="page builder">
      <TopBar onHome={onBack}>
        <button onClick={onOpenSaved}>My builds</button>
        {username
          ? <button onClick={onLogout}>Log out</button>
          : <button onClick={() => onNeedLogin(build)}>Log in</button>}
      </TopBar>

      <Workbench
        build={build}
        active={active}
        tab={tab}
        onTab={setTab}
        onOpen={openSlot}
        onPick={pickPart}
        onRemove={removePart}
        reset={resetButton}
        save={saveBox}
      />
    </main>
  )
}

export default BuilderScreen
