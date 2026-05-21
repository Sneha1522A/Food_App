import React, { createContext, useContext, useState, useEffect } from 'react';

const CartContext = createContext();

export function CartProvider({ children }) {
  const [cartItems, setCartItems] = useState([]);
  const [isCartOpen, setIsCartOpen] = useState(false);

  // Load cart from sessionStorage on mount
  useEffect(() => {
    const savedCart = sessionStorage.getItem('biteswift_cart');
    if (savedCart) {
      try {
        setCartItems(JSON.parse(savedCart));
      } catch (e) {
        console.error('Failed to parse cart data:', e);
      }
    }
  }, []);

  // Save cart to sessionStorage whenever it changes
  useEffect(() => {
    sessionStorage.setItem('biteswift_cart', JSON.stringify(cartItems));
  }, [cartItems]);

  // Add Item to Cart
  const addToCart = (item, restaurantName) => {
    setCartItems((prevItems) => {
      // Check if item already exists
      const existingItem = prevItems.find((i) => i.id === item.id);
      
      // Check if we are ordering from a different restaurant
      if (prevItems.length > 0 && prevItems[0].restaurantName !== restaurantName) {
        // Prompt or automatically clear? For smooth UX, let's warn.
        const confirmClear = window.confirm(
          `You already have items from "${prevItems[0].restaurantName}" in your cart. Would you like to clear your cart and start a new order from "${restaurantName}"?`
        );
        if (!confirmClear) return prevItems;
        // Clear and add new item
        return [{ ...item, quantity: 1, restaurantName }];
      }

      if (existingItem) {
        return prevItems.map((i) =>
          i.id === item.id ? { ...i, quantity: i.quantity + 1 } : i
        );
      }
      
      return [...prevItems, { ...item, quantity: 1, restaurantName }];
    });
    
    // Automatically slide cart open for visual feedback
    setIsCartOpen(true);
  };

  // Remove Item / Decrement Quantity
  const removeFromCart = (itemId) => {
    setCartItems((prevItems) => {
      const existingItem = prevItems.find((i) => i.id === itemId);
      if (!existingItem) return prevItems;

      if (existingItem.quantity === 1) {
        return prevItems.filter((i) => i.id !== itemId);
      }

      return prevItems.map((i) =>
        i.id === itemId ? { ...i, quantity: i.quantity - 1 } : i
      );
    });
  };

  // Update item quantity directly
  const updateQuantity = (itemId, quantity) => {
    if (quantity <= 0) {
      setCartItems((prevItems) => prevItems.filter((i) => i.id !== itemId));
      return;
    }
    setCartItems((prevItems) =>
      prevItems.map((i) => (i.id === itemId ? { ...i, quantity } : i))
    );
  };

  // Completely empty cart
  const clearCart = () => {
    setCartItems([]);
  };

  // Calculate total price
  const cartTotal = cartItems.reduce(
    (total, item) => total + (typeof item.price === 'string' ? parseFloat(item.price.replace('$', '')) : item.price) * item.quantity,
    0
  );

  // Calculate total items count
  const cartCount = cartItems.reduce((count, item) => count + item.quantity, 0);

  return (
    <CartContext.Provider
      value={{
        cartItems,
        isCartOpen,
        setIsCartOpen,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
        cartTotal,
        cartCount
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
}
