import { useState } from 'react'
import { BrowserRouter, Route, Routes } from 'react-router-dom'
import { CartProvider } from './context/CartContext.jsx'
import Layout from './components/Layout.jsx'
import LoadingScreen from './components/LoadingScreen.jsx'
import SmoothScroll from './components/SmoothScroll.jsx'
import Cursor from './components/Cursor.jsx'
import Home from './pages/Home.jsx'
import Gallery from './pages/Gallery.jsx'
import Artwork from './pages/Artwork.jsx'
import Atelier from './pages/Atelier.jsx'
import Contact from './pages/Contact.jsx'
import Checkout from './pages/Checkout.jsx'
import Success from './pages/Success.jsx'

export default function App() {
  // Intro plays on every page load — refresh re-plays.
  const [ready, setReady] = useState(false)

  return (
    <CartProvider>
      <SmoothScroll />
      <Cursor />
      {!ready && <LoadingScreen onDone={() => setReady(true)} />}
      <BrowserRouter>
        <Routes>
          <Route element={<Layout />}>
            <Route index element={<Home />} />
            <Route path="galerie" element={<Gallery />} />
            <Route path="oeuvre/:slug" element={<Artwork />} />
            <Route path="atelier" element={<Atelier />} />
            <Route path="contact" element={<Contact />} />
            <Route path="checkout" element={<Checkout />} />
            <Route path="merci" element={<Success />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </CartProvider>
  )
}
