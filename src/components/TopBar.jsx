// ===== IMPORTS =====
import Logo from './Logo'

// ===== COMPONENT =====
// top bar for the builder, saved builds and login pages. the logo goes back home
function TopBar({ onHome, children }) {
  return (
    <header className="nav wrap">
      <button onClick={onHome} aria-label="Back to home"><Logo /></button>
      <nav className="nav-right">{children}</nav>
    </header>
  )
}

export default TopBar
