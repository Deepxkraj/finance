import { ReactNode, useState } from 'react'
import { useAuth } from '../contexts/AuthContext'
import Navbar from './Navbar'
import Sidebar from './Sidebar'

interface LayoutProps {
  children: ReactNode
}

const Layout = ({ children }: LayoutProps) => {
  const { user } = useAuth()
  const [collapsed, setCollapsed] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950 dark:text-gray-100">
      <div className={user ? (collapsed ? 'md:pl-20' : 'md:pl-60') : ''}>
        <Navbar />
      </div>
      {user && (
        <Sidebar
          collapsed={collapsed}
          onToggle={() => setCollapsed((v) => !v)}
          mobileOpen={mobileOpen}
          setMobileOpen={setMobileOpen}
        />
      )}
      <div className="flex">
        {/* Left offset for fixed sidebar on desktop */}
        {user && <div className={`hidden md:block shrink-0 ${collapsed ? 'w-20' : 'w-60'}`} />}
        <main className={`${user ? 'flex-1 min-w-0' : 'w-full'} p-6` }>
          {children}
        </main>
      </div>
    </div>
  )
}

export default Layout
