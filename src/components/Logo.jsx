// ===== COMPONENT =====
// compat = short for compatible. the mark is a PC fan, it spins when you hover over it.
// public/favicon.svg is a simpler version for the browser tab
function Logo() {
  return (
    <span className="logo">
      <svg viewBox="0 0 32 32" width="25" aria-hidden="true">
        <path fill="currentColor" d="M22.2 14.5Q25.9 14.6 29.9 21.6A15 15 0 0 1 15.5 31.0Q21.0 24.7 19.8 21.2z M17.5 22.2Q17.4 25.9 10.4 29.9A15 15 0 0 1 1.0 15.5Q7.3 21.0 10.8 19.8z M9.8 17.5Q6.1 17.4 2.1 10.4A15 15 0 0 1 16.5 1.0Q11.0 7.3 12.2 10.8z" />
        <path fill="var(--marker)" d="M14.5 9.8Q14.6 6.1 21.6 2.1A15 15 0 0 1 31.0 16.5Q24.7 11.0 21.2 12.2z" />
        <circle fill="currentColor" cx="16" cy="16" r="3.4" />
      </svg>
      Compat
    </span>
  )
}

export default Logo
