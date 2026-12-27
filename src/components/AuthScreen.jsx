// ===== IMPORTS =====
import { useState } from 'react'
import API_URL from '../api'
import TopBar from './TopBar'

// ===== COMPONENT =====
function AuthScreen({ onHome, onBack, onLoggedIn }) {

  // ----- State -----
  const [mode, setMode] = useState("login") // "login" or "register"
  const [username, setUsername] = useState("")
  const [password, setPassword] = useState("")
  const [error, setError] = useState("")
  const [loading, setLoading] = useState(false)

  // ----- Switch between login and register -----
  function switchMode() {
    setMode(mode === "login" ? "register" : "login")
    setError("")
  }

  // ----- Send the form to the backend -----
  async function handleSubmit(e) {
    e.preventDefault() // stops the page from refreshing
    setError("")
    setLoading(true)

    try {
      const res = await fetch(API_URL + "/api/auth/" + mode, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      })

      const data = await res.json()

      if (!res.ok) {
        setError(data.message || "Something went wrong")
      } else {
        onLoggedIn(data.token, data.username)
      }
    } catch (err) {
      setError("Can't reach the server right now")
    }

    setLoading(false)
  }

  // ----- Layout -----
  return (
    <main className="page">
      <TopBar onHome={onHome}>
        <button onClick={onBack}>Builder</button>
      </TopBar>

      <div className="auth wrap">
        <h1>{mode === "login" ? "Log in" : "Sign up"}</h1>
        <p>
          {mode === "login" ? "Your saved builds are waiting." : "Keep your builds and come back to them anytime."}
        </p>

        <form onSubmit={handleSubmit}>
          <label htmlFor="username">Username</label>
          <input
            id="username"
            className="input"
            type="text"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            autoComplete="username"
          />

          <label htmlFor="password">Password</label>
          <input
            id="password"
            className="input"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete={mode === "login" ? "current-password" : "new-password"}
          />

          {error && <p className="auth-error" role="alert">{error}</p>}

          <button className="btn" type="submit" disabled={loading}>
            {loading ? "Please wait..." : mode === "login" ? "Log in" : "Sign up"}
          </button>
        </form>

        <p className="auth-switch">
          {mode === "login" ? "New here? " : "Already have an account? "}
          <button onClick={switchMode}>{mode === "login" ? "Create an account" : "Log in"}</button>
        </p>
      </div>

    </main>
  )
}

export default AuthScreen