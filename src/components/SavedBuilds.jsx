// ===== IMPORTS =====
import { useState, useEffect } from 'react'
import parts from '../data/parts'
import API_URL from '../api'
import BuildDrawing from './BuildDrawing'
import TopBar from './TopBar'

// ===== SLOTS =====
const slots = ["cpu", "motherboard", "ram", "gpu", "psu"]

// ===== HELPER =====
// turns a part id (like "cpu3") back into the full part
function findPart(slotKey, id) {
  if (!id) return null
  return parts[slotKey].find((part) => part.id === id) || null
}

// same for a whole saved build
function getBuild(saved) {
  const fullBuild = {}
  for (const slot of slots) {
    fullBuild[slot] = findPart(slot, saved.parts[slot])
  }
  return fullBuild
}

// ===== COMPONENT =====
function SavedBuilds({ token, onHome, onBack, onLoad, onLogout }) {

  // ----- State -----
  const [builds, setBuilds] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")
  const [askDelete, setAskDelete] = useState(null)   // the build that's waiting for a second click

  // ----- Load builds -----
  async function getBuilds() {
    setLoading(true)
    setError("")

    try {
      const res = await fetch(API_URL + "/api/builds", {
        headers: { "Authorization": "Bearer " + token },
      })

      // login expired, send them back to log in
      if (res.status === 401) {
        onLogout()
        return
      }
      if (!res.ok) throw new Error("Could not load builds")

      setBuilds(await res.json())
    } catch (err) {
      setError("Can't reach the server right now. It might still be waking up, so give it a minute.")
    }

    setLoading(false)
  }

  // loads them when the page opens
  useEffect(() => {
    getBuilds()
  }, [token])

  // ----- Delete a saved build -----
  async function deleteBuild(id) {
    try {
      const res = await fetch(API_URL + "/api/builds/" + id, {
        method: "DELETE",
        headers: { "Authorization": "Bearer " + token },
      })
      if (res.ok) {
        setBuilds(builds.filter((b) => b._id !== id))
      }
    } catch (err) {
      setError("Could not delete build")
    }
  }

  // ----- Layout -----
  return (
    <main className="page">
      <TopBar onHome={onHome}>
        <button onClick={onBack}>Builder</button>
        <button onClick={onLogout}>Log out</button>
      </TopBar>

      <div className="page-body wrap">
        <h1>My builds</h1>

        {loading && <p className="page-note">Loading your builds...</p>}
        {error && (
          <div className="page-note" role="alert">
            <p>{error}</p>
            <button className="btn" onClick={getBuilds}>Try again</button>
          </div>
        )}

        {!loading && !error && builds.length === 0 && (
          <div className="page-note">
            <p>Nothing saved yet. Pick some parts and save them to see them here.</p>
            <button className="btn" onClick={onBack}>Start your build</button>
          </div>
        )}

        {/* one row per saved build */}
        {builds.length > 0 && (
          <ul className="saved-list">
            {builds.map((saved) => (
              <li className="saved" key={saved._id}>
                <div className="saved-pc"><BuildDrawing build={getBuild(saved)} active={null} /></div>
                <div>
                  <h2>{saved.name}</h2>
                  <p>
                    {slots
                      .map((slot) => findPart(slot, saved.parts[slot]))
                      .filter((part) => part)
                      .map((part) => part.name)
                      .join(", ")}
                  </p>
                  <p>
                    Saved {new Date(saved.createdAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}
                  </p>
                </div>
                <span className="saved-price">S${saved.totalPrice.toLocaleString()}</span>
                <div className="saved-actions">
                  {/* deleting can't be undone, so it takes two clicks */}
                  {askDelete === saved._id
                    ? <button className="saved-delete sure" key="sure" onClick={() => deleteBuild(saved._id)} onBlur={() => setAskDelete(null)} autoFocus>Yes, delete it</button>
                    : <button className="saved-delete" key="delete" onClick={() => setAskDelete(saved._id)}>Delete</button>}
                  <button className="btn" onClick={() => onLoad(getBuild(saved))}>Open</button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </main>
  )
}

export default SavedBuilds
