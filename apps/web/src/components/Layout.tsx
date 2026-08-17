import { Outlet } from 'react-router'
import { Navbar } from './Navbar'
import { Footer } from './Footer'

export function Layout() {
  return (
    <div className="layout">
      <Navbar />
      <main className="layout__main">
        <div className="layout__main-inner">
          <Outlet />
        </div>
      </main>
      <Footer />
    </div>
  )
}
