import { NavLink } from 'react-router-dom'

const items = [
  { to: '/', label: 'Home', icon: '🏠', end: true },
  { to: '/upload', label: 'Create', icon: '➕', end: false },
  { to: '/profile', label: 'Profile', icon: '👤', end: false },
]

/** Fixed bottom tab bar, native-app style. */
export default function BottomNav() {
  return (
    <nav className="fixed inset-x-0 bottom-0 z-50 flex border-t border-white/10 bg-black/90 backdrop-blur">
      {items.map((item) => (
        <NavLink
          key={item.to}
          to={item.to}
          end={item.end}
          className={({ isActive }) =>
            `flex flex-1 flex-col items-center gap-0.5 py-3 text-xs ${
              isActive ? 'text-white' : 'text-white/50'
            }`
          }
        >
          <span className="text-lg">{item.icon}</span>
          {item.label}
        </NavLink>
      ))}
    </nav>
  )
}
