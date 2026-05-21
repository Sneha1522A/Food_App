import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { X, Minus, Plus, Trash2, ShoppingBag, CreditCard, Sparkles, CheckCircle } from 'lucide-react';

export default function CartDrawer() {
  const navigate = useNavigate();
  const { 
    cartItems, 
    isCartOpen, 
    setIsCartOpen, 
    updateQuantity, 
    removeFromCart, 
    clearCart,
    cartTotal,
    cartCount 
  } = useCart();

  const [isCheckingOut, setIsCheckingOut] = useState(false);
  const [checkoutSuccess, setCheckoutSuccess] = useState(false);

  if (!isCartOpen) return null;

  // Billing parameters
  const deliveryFee = cartItems.length > 0 && cartItems[0].restaurantName.toLowerCase().includes('toscana') || cartItems[0]?.restaurantName.toLowerCase().includes('taj') ? 0 : 2.99;
  const serviceFee = cartItems.length > 0 ? 0.99 : 0;
  const orderTotal = cartTotal + deliveryFee + serviceFee;

  const handleCheckout = () => {
    setIsCartOpen(false);
    navigate('/checkout');
  };

  return (
    <div className="fixed inset-0 z-50 overflow-hidden font-sans">
      {/* Dark backdrop */}
      <div 
        className="absolute inset-0 bg-brand-dark/45 backdrop-blur-sm transition-opacity animate-fadeIn" 
        onClick={() => setIsCartOpen(false)}
      />

      {/* Drawer panel */}
      <div className="absolute inset-y-0 right-0 max-w-md w-full bg-white shadow-2xl flex flex-col justify-between z-10 animate-slideLeft">
        
        {/* DRAWER HEADER */}
        <div className="px-6 py-5 border-b border-brand-dark/5 flex items-center justify-between bg-brand-cream">
          <div className="flex items-center space-x-2">
            <ShoppingBag className="text-brand-primary w-5 h-5" />
            <h2 className="text-base font-extrabold text-brand-dark">Your Order</h2>
            <span className="bg-brand-primary/10 text-brand-primary text-[10px] font-bold px-2 py-0.5 rounded-full">
              {cartCount} {cartCount === 1 ? 'item' : 'items'}
            </span>
          </div>
          <button 
            onClick={() => setIsCartOpen(false)}
            className="w-8 h-8 rounded-xl bg-white border border-brand-dark/5 flex items-center justify-center hover:bg-brand-primary hover:text-white transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* DRAWER BODY (SCROLLABLE CONTENT) */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {checkoutSuccess ? (
            /* Checkout Success screen */
            <div className="h-full flex flex-col items-center justify-center text-center space-y-4 animate-scaleUp">
              <div className="w-16 h-16 bg-emerald-100 text-emerald-500 rounded-full flex items-center justify-center shadow-lg shadow-emerald-500/10">
                <CheckCircle className="w-8 h-8" />
              </div>
              <h3 className="text-lg font-bold text-brand-dark">Order Confirmed!</h3>
              <p className="text-xs text-brand-dark/65 max-w-xs leading-relaxed">
                Toscana Pizzeria has accepted your order and is beginning meal preparation...
              </p>
              <div className="w-12 h-1 bg-brand-primary rounded-full mx-auto animate-pulse" />
            </div>
          ) : cartItems.length === 0 ? (
            /* Empty state */
            <div className="h-full flex flex-col items-center justify-center text-center space-y-5">
              <div className="w-16 h-16 bg-brand-sand rounded-full flex items-center justify-center text-brand-dark/30">
                <ShoppingBag className="w-8 h-8" />
              </div>
              <div className="space-y-1.5">
                <h3 className="text-sm font-bold text-brand-dark">Your cart is empty</h3>
                <p className="text-xs text-brand-dark/40 max-w-xs">
                  Browse menus from local restaurants and add dishes to your cart.
                </p>
              </div>
              <button 
                onClick={() => setIsCartOpen(false)}
                className="px-5 py-2.5 bg-brand-dark hover:bg-brand-primary text-white font-bold text-xs rounded-xl transition-colors cursor-pointer"
              >
                Start Ordering
              </button>
            </div>
          ) : (
            /* Items list */
            <div className="space-y-4">
              <p className="text-[10px] text-brand-dark/40 font-extrabold uppercase tracking-wider">
                Ordering from: {cartItems[0].restaurantName}
              </p>
              
              <div className="space-y-3.5">
                {cartItems.map((item) => (
                  <div 
                    key={item.id}
                    className="p-3 bg-brand-cream/50 border border-brand-dark/5 rounded-2xl flex items-center justify-between gap-4"
                  >
                    {/* Item Image */}
                    <div className="w-14 h-14 bg-brand-sand rounded-xl overflow-hidden shrink-0">
                      <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                    </div>
                    
                    {/* Item details */}
                    <div className="flex-1 min-w-0">
                      <h4 className="text-xs font-bold text-brand-dark truncate">{item.name}</h4>
                      <p className="text-xs font-extrabold text-brand-primary pt-0.5">{item.price}</p>
                    </div>

                    {/* Quantity selectors */}
                    <div className="flex items-center space-x-2">
                      <div className="flex items-center border border-brand-dark/10 bg-white rounded-lg">
                        <button 
                          onClick={() => removeFromCart(item.id)}
                          className="px-2 py-1 hover:text-brand-primary text-brand-dark/50 cursor-pointer"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="text-xs font-bold px-1 text-brand-dark">
                          {item.quantity}
                        </span>
                        <button 
                          onClick={() => updateQuantity(item.id, item.quantity + 1)}
                          className="px-2 py-1 hover:text-brand-primary text-brand-dark/50 cursor-pointer"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>

                      <button 
                        onClick={() => updateQuantity(item.id, 0)}
                        className="text-brand-dark/30 hover:text-red-500 p-1.5 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>

                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* DRAWER FOOTER */}
        {cartItems.length > 0 && !checkoutSuccess && (
          <div className="p-6 border-t border-brand-dark/5 bg-brand-cream space-y-4">
            
            {/* Bill overview */}
            <div className="space-y-2 text-xs">
              <div className="flex justify-between text-brand-dark/65">
                <span>Subtotal</span>
                <span>${cartTotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-brand-dark/65">
                <span>Delivery Fee</span>
                <span>{deliveryFee === 0 ? <span className="text-emerald-600 font-bold">Free</span> : `$${deliveryFee.toFixed(2)}`}</span>
              </div>
              <div className="flex justify-between text-brand-dark/65">
                <span>Service Fee</span>
                <span>${serviceFee.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-brand-dark font-extrabold text-sm pt-2 border-t border-brand-dark/5">
                <span>Total Amount</span>
                <span className="text-brand-primary">${orderTotal.toFixed(2)}</span>
              </div>
            </div>

            {/* Promo coupon notice */}
            {deliveryFee === 0 && (
              <div className="bg-emerald-50 border border-emerald-500/10 p-3 rounded-xl flex items-center space-x-2 text-[10px] text-emerald-700">
                <Sparkles className="w-4 h-4 fill-emerald-100" />
                <span>Congrats! You qualify for <strong>Free Delivery</strong> with this restaurant order.</span>
              </div>
            )}

            {/* Action buttons */}
            <button 
              disabled={isCheckingOut}
              onClick={handleCheckout}
              className="w-full py-4 bg-brand-dark hover:bg-brand-primary text-white text-xs font-bold rounded-xl shadow-lg hover:shadow-brand-primary/10 transition-all flex items-center justify-center space-x-2 cursor-pointer disabled:opacity-55 disabled:cursor-not-allowed"
            >
              {isCheckingOut ? (
                <>
                  <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  <span>Processing Payment...</span>
                </>
              ) : (
                <>
                  <CreditCard className="w-4 h-4" />
                  <span>Place Order (${orderTotal.toFixed(2)})</span>
                </>
              )}
            </button>
          </div>
        )}

      </div>
    </div>
  );
}
