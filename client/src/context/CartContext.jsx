import { createContext, useContext, useReducer } from 'react'

const CartContext = createContext()

const cartReducer = (state, action) => {
  switch (action.type) {
    case 'ADD_TO_CART':
      const existingItem = state.items.find(item => item._id === action.payload._id)
      if (existingItem) {
        return {
          ...state,
          items: state.items.map(item =>
            item._id === action.payload._id
              ? { ...item, quantity: item.quantity + 1 }
              : item
          )
        }
      }
      return {
        ...state,
        items: [...state.items, { ...action.payload, quantity: 1 }]
      }

    case 'REMOVE_FROM_CART':
      return {
        ...state,
        items: state.items.filter(item => item._id !== action.payload)
      }

    case 'UPDATE_QUANTITY':
      return {
        ...state,
        items: state.items.map(item =>
          item._id === action.payload.id
            ? { ...item, quantity: action.payload.quantity }
            : item
        ).filter(item => item.quantity > 0)
      }

    case 'CLEAR_CART':
      return {
        ...state,
        items: []
      }

    case 'SET_SELECTED_SLOT':
      return {
        ...state,
        selectedSlot: action.payload
      }

    default:
      return state
  }
}

export const useCart = () => {
  const context = useContext(CartContext)
  if (!context) {
    throw new Error('useCart must be used within a CartProvider')
  }
  return context
}

export const CartProvider = ({ children }) => {
  const [state, dispatch] = useReducer(cartReducer, {
    items: [],
    selectedSlot: null
  })

  const addToCart = (service) => {
    dispatch({ type: 'ADD_TO_CART', payload: service })
  }

  const removeFromCart = (serviceId) => {
    dispatch({ type: 'REMOVE_FROM_CART', payload: serviceId })
  }

  const updateQuantity = (serviceId, quantity) => {
    dispatch({ type: 'UPDATE_QUANTITY', payload: { id: serviceId, quantity } })
  }

  const clearCart = () => {
    dispatch({ type: 'CLEAR_CART' })
  }

  const setSelectedSlot = (slot) => {
    dispatch({ type: 'SET_SELECTED_SLOT', payload: slot })
  }

  const getTotalPrice = () => {
    return state.items.reduce((total, item) => total + (item.price * item.quantity), 0)
  }

  const getTotalDuration = () => {
    return state.items.reduce((total, item) => total + (item.duration * item.quantity), 0)
  }

  const value = {
    items: state.items,
    selectedSlot: state.selectedSlot,
    addToCart,
    removeFromCart,
    updateQuantity,
    clearCart,
    setSelectedSlot,
    getTotalPrice,
    getTotalDuration
  }

  return (
    <CartContext.Provider value={value}>
      {children}
    </CartContext.Provider>
  )
}