import { useEffect } from 'react'
import { AnimatePresence } from 'framer-motion'
import { Outlet, useLocation } from 'react-router-dom'
import Nav from './Nav.jsx'
import Footer from './Footer.jsx'
import CartDrawer from './CartDrawer.jsx'

export default function Layout() {
  const { pathname } = useLocation()

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' in window ? 'instant' : 'auto' })
  }, [pathname])

  return (
    <div className="flex min-h-screen flex-col bg-bone text-ink">
      <Nav />
      <CartDrawer />
      <main className="flex-1">
        <AnimatePresence mode="wait" initial={false}>
          <Outlet key={pathname} />
        </AnimatePresence>
      </main>
      <Footer />
    </div>
  )
}
