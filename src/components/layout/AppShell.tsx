import { Outlet } from 'react-router-dom'
import BottomNav from './BottomNav'

/** Mobile-width app frame with the persistent bottom navigation. */
export default function AppShell() {
  return (
    <div className="mx-auto min-h-dvh max-w-md bg-black text-white">
      <Outlet />
      <BottomNav />
    </div>
  )
}
