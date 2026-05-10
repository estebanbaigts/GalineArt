import { createContext, useCallback, useContext, useMemo, useState } from 'react'
import { artworks } from '../data/artworks.js'

const CartContext = createContext(null)

export function CartProvider({ children }) {
  const [items, setItems] = useState([])
  const [stock, setStock] = useState(() =>
    Object.fromEntries(artworks.map((a) => [a.id, a.inStock])),
  )
  const [isOpen, setIsOpen] = useState(false)
  const [justAdded, setJustAdded] = useState(null)

  const addItem = useCallback((artwork) => {
    if (!stock[artwork.id]) return false
    if (items.some((i) => i.id === artwork.id)) { setIsOpen(true); return true }
    setItems((prev) => [...prev, artwork])
    setJustAdded(artwork.id)
    setIsOpen(true)
    window.setTimeout(() => setJustAdded(null), 1800)
    return true
  }, [items, stock])

  const removeItem = useCallback((id) => setItems((p) => p.filter((i) => i.id !== id)), [])
  const clear = useCallback(() => setItems([]), [])

  const completeOrder = useCallback(() => {
    setStock((prev) => {
      const next = { ...prev }
      items.forEach((i) => { next[i.id] = false })
      return next
    })
    setItems([])
    setIsOpen(false)
  }, [items])

  const subtotal = useMemo(() => items.reduce((s, i) => s + i.price, 0), [items])

  const value = useMemo(() => ({
    items, stock, isOpen, justAdded,
    open: () => setIsOpen(true),
    close: () => setIsOpen(false),
    toggle: () => setIsOpen((v) => !v),
    addItem, removeItem, clear, completeOrder, subtotal, count: items.length,
  }), [items, stock, isOpen, justAdded, addItem, removeItem, clear, completeOrder, subtotal])

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}

export const useCart = () => {
  const ctx = useContext(CartContext)
  if (!ctx) throw new Error('useCart must be inside CartProvider')
  return ctx
}
