import { Link, useLocation } from 'react-router-dom'
import { useEffect } from 'react'

interface SidebarProps {
  collapsed: boolean
  onToggle: () => void
  mobileOpen: boolean
  setMobileOpen: (open: boolean) => void
}

const Sidebar = ({ collapsed, onToggle, mobileOpen, setMobileOpen }: SidebarProps) => {
  const location = useLocation()

  const navigation = [
    { name: 'Dashboard', href: '/dashboard', icon: '📊' },
    { name: 'Transactions', href: '/transactions', icon: '💸' },
    { name: 'Budgets', href: '/budgets', icon: '💰' },
    { name: 'Reports', href: '/reports', icon: '📈' },
    { name: 'Settings', href: '/settings', icon: '⚙️' },
    { name: 'Logout', href: '/login', icon: '🚪' },
  ]

  // Close mobile sidebar on route change
  useEffect(() => {
    setMobileOpen(false)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [location.pathname])

  const baseWidth = collapsed ? 'w-20' : 'w-60'
  const textVis = collapsed ? 'opacity-0 pointer-events-none select-none' : 'opacity-100'

  const SidebarContent = (
    <div className={`h-screen ${baseWidth} flex flex-col bg-gradient-to-b from-indigo-600 to-purple-600 text-white relative dark:from-indigo-700 dark:to-indigo-900`}> 
      {/* Header */}
      <div className="flex items-center px-4 h-16 relative">
        <div className="flex-1" />
        {/* Always-visible toggle (floats on the right edge) */}
        <button
          onClick={onToggle}
          className="absolute right-2 top-1/2 -translate-y-1/2 bg-white/20 hover:bg-white/30 text-white rounded-full w-8 h-8 grid place-items-center shadow-sm"
          aria-label="Toggle sidebar"
          title="Toggle sidebar"
        >
          ☰
        </button>
      </div>

      {/* Nav */}
      <nav className="mt-2 flex-1 overflow-y-auto">
        {navigation.map((item) => {
          const isActive = location.pathname === item.href
          return (
            <Link
              key={item.name}
              to={item.href}
              title={collapsed ? item.name : undefined}
              className={`relative group flex items-center mx-2 my-1 rounded-md px-3 py-2 transition-all ${
                isActive ? 'bg-white/15 shadow-sm' : 'hover:bg-white/10'
              }`}
            >
              {/* Active indicator bar */}
              {isActive && <span className="absolute left-0 top-0 h-full w-1 bg-white rounded-r-full"></span>}
              <span className="text-lg mr-3">{item.icon}</span>
              <span className={`text-sm font-medium transition-opacity duration-200 ${textVis}`}>{item.name}</span>
            </Link>
          )
        })}
      </nav>
    </div>
  )

  return (
    <>
      {/* Desktop / Tablet */}
      <div className={`hidden md:block fixed left-0 top-0 z-40 ${baseWidth}`}>{SidebarContent}</div>

      {/* Mobile overlay */}
      <div className="md:hidden">
        {mobileOpen && (
          <div className="fixed inset-0 z-40">
            <div className="absolute inset-0 bg-black/40" onClick={() => setMobileOpen(false)} />
            <div className="absolute left-0 top-0 h-full" style={{ width: collapsed ? 80 : 240 }}>
              {SidebarContent}
            </div>
          </div>
        )}
      </div>
    </>
  )
}

export default Sidebar
