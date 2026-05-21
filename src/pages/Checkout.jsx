import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { 
  ArrowLeft, 
  MapPin, 
  CreditCard, 
  ShoppingBag, 
  Lock, 
  Sparkles, 
  CheckCircle2, 
  AlertCircle,
  Truck,
  DollarSign
} from 'lucide-react';

export default function Checkout() {
  const navigate = useNavigate();
  const { cartItems, cartTotal, clearCart } = useCart();
  
  // Page authentication guard
  const [token, setToken] = useState('');
  useEffect(() => {
    const savedToken = localStorage.getItem('biteswift_token');
    const savedUser = localStorage.getItem('biteswift_logged_in_user');
    if (!savedToken || !savedUser) {
      navigate('/login');
      return;
    }
    setToken(savedToken);
  }, [navigate]);

  // Form states
  const [address, setAddress] = useState('');
  const [apartment, setApartment] = useState('');
  const [notes, setNotes] = useState('');
  
  const [cardNumber, setCardNumber] = useState('');
  const [cardName, setCardName] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvv, setCardCvv] = useState('');
  
  // Card focus state for card flip simulation
  const [isCardFlipped, setIsCardFlipped] = useState(false);

  // Status states
  const [errors, setErrors] = useState({});
  const [isLoading, setIsLoading] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [placedOrderId, setPlacedOrderId] = useState(null);

  // Auto-format card inputs
  const handleCardNumberChange = (e) => {
    let value = e.target.value.replace(/\D/g, '');
    if (value.length > 16) value = value.slice(0, 16);
    // Format: XXXX XXXX XXXX XXXX
    const formatted = value.replace(/(\d{4})(?=\d)/g, '$1 ');
    setCardNumber(formatted);
    if (errors.cardNumber) setErrors(prev => ({ ...prev, cardNumber: '' }));
  };

  const handleExpiryChange = (e) => {
    let value = e.target.value.replace(/\D/g, '');
    if (value.length > 4) value = value.slice(0, 4);
    if (value.length > 2) {
      value = value.slice(0, 2) + '/' + value.slice(2);
    }
    setCardExpiry(value);
    if (errors.cardExpiry) setErrors(prev => ({ ...prev, cardExpiry: '' }));
  };

  const handleCvvChange = (e) => {
    let value = e.target.value.replace(/\D/g, '');
    if (value.length > 3) value = value.slice(0, 3);
    setCardCvv(value);
    if (errors.cardCvv) setErrors(prev => ({ ...prev, cardCvv: '' }));
  };

  // Form validations
  const validateForm = () => {
    const tempErrors = {};
    let isValid = true;

    if (!address.trim()) {
      tempErrors.address = 'Delivery address is required';
      isValid = false;
    }
    
    // Simple credit card validation (Luhn schema or just digits count)
    const cleanCard = cardNumber.replace(/\s/g, '');
    if (cleanCard.length !== 16) {
      tempErrors.cardNumber = 'Please enter a valid 16-digit card number';
      isValid = false;
    }

    if (!cardName.trim()) {
      tempErrors.cardName = 'Cardholder name is required';
      isValid = false;
    }

    if (cardExpiry.length !== 5 || !cardExpiry.includes('/')) {
      tempErrors.cardExpiry = 'Expiry must be in MM/YY format';
      isValid = false;
    }

    if (cardCvv.length !== 3) {
      tempErrors.cardCvv = 'CVV must be 3 digits';
      isValid = false;
    }

    setErrors(tempErrors);
    return isValid;
  };

  // Submit checkout
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;
    if (cartItems.length === 0) return;

    setIsLoading(true);
    setErrors({});

    const restaurantName = cartItems[0].restaurantName || 'BiteSwift Kitchen';
    
    // Parse individual items safely (supporting both float numbers or string with '$')
    const formattedItems = cartItems.map(item => {
      const parsedPrice = typeof item.price === 'string' 
        ? parseFloat(item.price.replace('$', '')) 
        : parseFloat(item.price);
      return {
        name: item.name,
        price: isNaN(parsedPrice) ? 0 : parsedPrice,
        quantity: item.quantity
      };
    });

    const totalBill = parseFloat((cartTotal + 3.99 + 1.50).toFixed(2)); // total + delivery + service fee

    try {
      const response = await fetch('/api/orders', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          restaurant_name: restaurantName,
          total_amount: totalBill,
          items: formattedItems
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || 'Failed to submit order');
      }

      setPlacedOrderId(data.order_id);
      setIsSuccess(true);
      clearCart(); // clear cart from state and sessionStorage

      // Redirect to customer dashboard to track active status
      setTimeout(() => {
        navigate('/customer-dashboard');
      }, 3000);
    } catch (err) {
      setIsLoading(false);
      setErrors({ submit: err.message });
    }
  };

  if (cartItems.length === 0 && !isSuccess) {
    return (
      <div className="min-h-screen bg-brand-cream flex flex-col items-center justify-center p-6 space-y-6">
        <div className="w-20 h-20 bg-brand-primary/5 text-brand-primary rounded-full flex items-center justify-center shadow-lg">
          <ShoppingBag className="w-10 h-10 animate-bounce" />
        </div>
        <div className="text-center space-y-2 max-w-sm">
          <h2 className="text-2xl font-extrabold text-brand-dark">Your cart is empty</h2>
          <p className="text-xs text-brand-dark/50 leading-relaxed">
            Add gourmet dishes from our restaurants menu before proceeding to check out.
          </p>
        </div>
        <Link 
          to="/customer-dashboard" 
          className="px-6 py-3.5 bg-brand-dark hover:bg-brand-primary text-white text-xs font-bold rounded-xl shadow-lg transition-colors cursor-pointer"
        >
          Browse Restaurants
        </Link>
      </div>
    );
  }

  // Fees calculations
  const deliveryFee = 3.99;
  const serviceFee = 1.50;
  const grandTotal = cartTotal + deliveryFee + serviceFee;

  return (
    <div className="min-h-screen bg-brand-cream text-brand-dark selection:bg-brand-primary selection:text-white font-sans relative overflow-x-hidden">
      
      {/* SUCCESS OVERLAY PANEL */}
      {isSuccess && (
        <div className="fixed inset-0 z-50 bg-brand-dark/95 flex items-center justify-center p-6 animate-fadeIn">
          <div className="bg-white border border-emerald-500/10 p-10 rounded-[36px] shadow-premium text-center space-y-6 max-w-md w-full animate-scaleUp">
            <div className="w-20 h-20 bg-emerald-100 text-emerald-500 rounded-full flex items-center justify-center mx-auto shadow-lg shadow-emerald-500/10">
              <CheckCircle2 className="w-10 h-10" />
            </div>
            
            <div className="space-y-2">
              <span className="text-[10px] bg-brand-primary/10 text-brand-primary font-extrabold uppercase px-2.5 py-1 rounded">
                Order Confirmed
              </span>
              <h3 className="text-2xl font-extrabold text-brand-dark pt-2">BiteSwift is preparing!</h3>
              <p className="text-xs text-brand-dark/50 leading-relaxed">
                Thank you for your order! Your ticket ID is <span className="font-extrabold text-brand-dark">ORD-{placedOrderId}</span>. 
                Our kitchen is starting details right now.
              </p>
            </div>
            
            <div className="p-4 bg-brand-cream/50 rounded-2xl border border-brand-dark/5 flex items-center justify-between text-xs">
              <span className="font-semibold text-brand-dark/60">Estimated Preparation</span>
              <span className="font-extrabold text-brand-primary flex items-center space-x-1">
                <Truck className="w-4 h-4 shrink-0" />
                <span>20-25 mins</span>
              </span>
            </div>

            <div className="w-12 h-1.5 bg-brand-primary rounded-full mx-auto animate-pulse" />
            <p className="text-[10px] text-brand-dark/30 font-medium">Redirecting you to your Live Order Tracker...</p>
          </div>
        </div>
      )}

      {/* HEADER */}
      <header className="sticky top-0 z-30 bg-white/80 backdrop-blur-xl border-b border-brand-dark/5 px-6 sm:px-12 py-4 flex items-center justify-between">
        <button 
          onClick={() => navigate(-1)}
          className="flex items-center space-x-2 text-brand-dark hover:text-brand-primary font-bold text-xs transition-colors cursor-pointer group"
        >
          <ArrowLeft className="w-4 h-4 group-hover:-translate-x-0.5 transition-transform" />
          <span>Back to Menu</span>
        </button>
        <span className="text-xs font-bold text-brand-dark/40 uppercase tracking-widest">
          Secured Checkout 🔒
        </span>
      </header>

      {/* CONTAINER */}
      <main className="max-w-7xl mx-auto px-6 sm:px-12 py-10">
        <h1 className="text-3xl font-extrabold tracking-tight mb-8">Complete Your Order</h1>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* LEFT: FORM FILLING SECTION (7 COLS) */}
          <form onSubmit={handleSubmit} className="lg:col-span-7 space-y-8">
            
            {errors.submit && (
              <div className="p-4 bg-red-50 border border-red-500/10 rounded-2xl text-red-500 text-xs font-bold flex items-center space-x-2">
                <AlertCircle className="w-5 h-5 shrink-0" />
                <span>{errors.submit}</span>
              </div>
            )}

            {/* SECTION 1: DELIVERY INFO */}
            <div className="bg-white border border-brand-dark/5 p-6 sm:p-8 rounded-3xl shadow-sm space-y-6">
              <div className="flex items-center space-x-3 border-b border-brand-dark/5 pb-4">
                <div className="w-10 h-10 rounded-xl bg-brand-primary/5 text-brand-primary flex items-center justify-center">
                  <MapPin className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-brand-dark font-sans">Delivery Address</h3>
                  <p className="text-[10px] text-brand-dark/40">Where should we deliver your chef-grade dishes?</p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2 space-y-1.5">
                  <label className="text-xs font-semibold text-brand-dark/70" htmlFor="address">Street Address</label>
                  <input 
                    id="address"
                    type="text" 
                    value={address}
                    onChange={(e) => {
                      setAddress(e.target.value);
                      if (errors.address) setErrors(prev => ({ ...prev, address: '' }));
                    }}
                    placeholder="123 Luxury Avenue, Beverly Hills"
                    className={`w-full px-4 py-3.5 bg-brand-cream/30 border rounded-xl text-xs font-medium outline-none transition-all focus:border-brand-primary focus:bg-white focus:ring-2 focus:ring-brand-primary/10 ${errors.address ? 'border-red-500 ring-2 ring-red-500/10' : 'border-brand-dark/10'}`}
                  />
                  {errors.address && (
                    <p className="text-red-500 font-bold text-[10px] pl-1">{errors.address}</p>
                  )}
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-brand-dark/70" htmlFor="apartment">Apartment / Suite</label>
                  <input 
                    id="apartment"
                    type="text" 
                    value={apartment}
                    onChange={(e) => setApartment(e.target.value)}
                    placeholder="Apt 4B (Optional)"
                    className="w-full px-4 py-3.5 bg-brand-cream/30 border border-brand-dark/10 rounded-xl text-xs font-medium outline-none focus:border-brand-primary focus:bg-white transition-all"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-brand-dark/70" htmlFor="notes">Delivery Notes</label>
                  <input 
                    id="notes"
                    type="text" 
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Leave at front door (Optional)"
                    className="w-full px-4 py-3.5 bg-brand-cream/30 border border-brand-dark/10 rounded-xl text-xs font-medium outline-none focus:border-brand-primary focus:bg-white transition-all"
                  />
                </div>
              </div>
            </div>

            {/* SECTION 2: PAYMENT CARD DETAILS */}
            <div className="bg-white border border-brand-dark/5 p-6 sm:p-8 rounded-3xl shadow-sm space-y-6">
              <div className="flex items-center space-x-3 border-b border-brand-dark/5 pb-4">
                <div className="w-10 h-10 rounded-xl bg-brand-primary/5 text-brand-primary flex items-center justify-center">
                  <CreditCard className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-brand-dark">Gourmet Payment Gateway</h3>
                  <p className="text-[10px] text-brand-dark/40">Secure payments with high-grade encryption methods</p>
                </div>
              </div>

              {/* DYNAMIC CARD DISPLAY (WOW EFFECT) */}
              <div className="flex justify-center py-2 select-none perspective-1000">
                <div className={`relative w-80 h-44 rounded-2xl text-white shadow-xl bg-gradient-to-tr from-brand-dark via-brand-dark to-brand-primary/80 transition-transform duration-700 transform-style-3d ${isCardFlipped ? 'rotate-y-180' : ''}`}>
                  
                  {/* CARD FRONT */}
                  <div className="absolute inset-0 p-6 flex flex-col justify-between backface-hidden">
                    <div className="flex justify-between items-start">
                      <div className="space-y-1">
                        <p className="text-[8px] uppercase tracking-widest text-white/50">BiteSwift Member Card</p>
                        <div className="flex items-center space-x-1.5">
                          <Sparkles className="w-4 h-4 text-brand-secondary fill-brand-secondary animate-pulse" />
                          <span className="text-xs font-bold tracking-wider">Premium Gold</span>
                        </div>
                      </div>
                      <div className="w-10 h-6 bg-white/10 rounded border border-white/10 flex items-center justify-center text-[10px] font-extrabold italic">
                        VISA
                      </div>
                    </div>

                    <div className="space-y-4">
                      {/* Card Number */}
                      <p className="text-base font-extrabold tracking-widest font-mono text-center">
                        {cardNumber || '•••• •••• •••• ••••'}
                      </p>
                      
                      {/* Cardholder & Expiry */}
                      <div className="flex justify-between items-center text-xs">
                        <div className="max-w-[70%]">
                          <p className="text-[8px] uppercase text-white/40">Card Holder</p>
                          <p className="font-bold truncate uppercase tracking-wide">{cardName || 'YOUR FULL NAME'}</p>
                        </div>
                        <div>
                          <p className="text-[8px] uppercase text-white/40 text-right">Expires</p>
                          <p className="font-bold tracking-wider">{cardExpiry || 'MM/YY'}</p>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* CARD BACK */}
                  <div className="absolute inset-0 p-6 flex flex-col justify-between bg-gradient-to-tl from-brand-dark to-brand-dark-light rounded-2xl backface-hidden rotate-y-180">
                    <div className="w-full h-9 bg-black/40 absolute left-0 top-6" />
                    <div className="flex justify-end items-center pt-10">
                      <div className="bg-white/10 px-3 py-1 rounded border border-white/15 text-xs font-bold text-right tracking-wider">
                        <span className="text-[8px] uppercase text-white/40 mr-2">CVV</span>
                        <span className="font-mono text-brand-secondary">{cardCvv || '•••'}</span>
                      </div>
                    </div>
                    <div className="flex justify-between items-center text-[8px] text-white/30 pt-2 font-mono">
                      <span>SECURE TRANSACTION SIGNATURE</span>
                      <span>BiteSwift Network</span>
                    </div>
                  </div>

                </div>
              </div>

              {/* INPUT FIELDS */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2 space-y-1.5">
                  <label className="text-xs font-semibold text-brand-dark/70" htmlFor="cardNumber">Card Number</label>
                  <div className="relative">
                    <input 
                      id="cardNumber"
                      type="text" 
                      value={cardNumber}
                      onChange={handleCardNumberChange}
                      onFocus={() => setIsCardFlipped(false)}
                      placeholder="4000 1234 5678 9010"
                      className={`w-full pl-4 pr-10 py-3.5 bg-brand-cream/30 border rounded-xl text-xs font-medium outline-none transition-all focus:border-brand-primary focus:bg-white focus:ring-2 focus:ring-brand-primary/10 ${errors.cardNumber ? 'border-red-500 ring-2 ring-red-500/10' : 'border-brand-dark/10'}`}
                    />
                    <CreditCard className="absolute right-3.5 top-3.5 text-brand-dark/30 w-4.5 h-4.5" />
                  </div>
                  {errors.cardNumber && (
                    <p className="text-red-500 font-bold text-[10px] pl-1">{errors.cardNumber}</p>
                  )}
                </div>

                <div className="sm:col-span-2 space-y-1.5">
                  <label className="text-xs font-semibold text-brand-dark/70" htmlFor="cardName">Cardholder Name</label>
                  <input 
                    id="cardName"
                    type="text" 
                    value={cardName}
                    onChange={(e) => {
                      setCardName(e.target.value);
                      if (errors.cardName) setErrors(prev => ({ ...prev, cardName: '' }));
                    }}
                    onFocus={() => setIsCardFlipped(false)}
                    placeholder="Jane Doe"
                    className={`w-full px-4 py-3.5 bg-brand-cream/30 border rounded-xl text-xs font-medium outline-none transition-all focus:border-brand-primary focus:bg-white focus:ring-2 focus:ring-brand-primary/10 ${errors.cardName ? 'border-red-500 ring-2 ring-red-500/10' : 'border-brand-dark/10'}`}
                  />
                  {errors.cardName && (
                    <p className="text-red-500 font-bold text-[10px] pl-1">{errors.cardName}</p>
                  )}
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-brand-dark/70" htmlFor="cardExpiry">Expiration Date</label>
                  <input 
                    id="cardExpiry"
                    type="text" 
                    value={cardExpiry}
                    onChange={handleExpiryChange}
                    onFocus={() => setIsCardFlipped(false)}
                    placeholder="MM/YY"
                    className={`w-full px-4 py-3.5 bg-brand-cream/30 border rounded-xl text-xs font-medium outline-none transition-all focus:border-brand-primary focus:bg-white focus:ring-2 focus:ring-brand-primary/10 ${errors.cardExpiry ? 'border-red-500 ring-2 ring-red-500/10' : 'border-brand-dark/10'}`}
                  />
                  {errors.cardExpiry && (
                    <p className="text-red-500 font-bold text-[10px] pl-1">{errors.cardExpiry}</p>
                  )}
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-brand-dark/70" htmlFor="cardCvv">Security CVV</label>
                  <input 
                    id="cardCvv"
                    type="text" 
                    value={cardCvv}
                    onChange={handleCvvChange}
                    onFocus={() => setIsCardFlipped(true)}
                    onBlur={() => setIsCardFlipped(false)}
                    placeholder="123"
                    className={`w-full px-4 py-3.5 bg-brand-cream/30 border rounded-xl text-xs font-medium outline-none transition-all focus:border-brand-primary focus:bg-white focus:ring-2 focus:ring-brand-primary/10 ${errors.cardCvv ? 'border-red-500 ring-2 ring-red-500/10' : 'border-brand-dark/10'}`}
                  />
                  {errors.cardCvv && (
                    <p className="text-red-500 font-bold text-[10px] pl-1">{errors.cardCvv}</p>
                  )}
                </div>
              </div>
            </div>

            {/* SECURED SUBMIT INFORMATION */}
            <div className="bg-brand-cream border border-brand-dark/5 p-4 rounded-2xl flex items-center justify-between text-[10px] font-semibold text-brand-dark/60 select-none">
              <span className="flex items-center space-x-1.5">
                <Lock className="w-3.5 h-3.5 text-emerald-600" />
                <span>256-bit SSL encrypted connection active.</span>
              </span>
              <span>BiteSwift PCI Certified</span>
            </div>

            <button
              type="submit"
              disabled={isLoading || cartItems.length === 0}
              className="w-full py-4.5 rounded-2xl bg-brand-dark hover:bg-brand-primary text-white font-bold text-xs tracking-wider shadow-xl hover:shadow-brand-primary/20 transition-all flex items-center justify-center space-x-2 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed group"
            >
              {isLoading ? (
                <>
                  <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  <span>Processing Secure Checkout...</span>
                </>
              ) : (
                <>
                  <span>Place Order • ${grandTotal.toFixed(2)}</span>
                  <ArrowLeft className="w-4 h-4 rotate-180 group-hover:translate-x-0.5 transition-transform" />
                </>
              )}
            </button>

          </form>

          {/* RIGHT: ORDER SUMMARY SIDEBAR (5 COLS) */}
          <div className="lg:col-span-5 space-y-6">
            
            <div className="bg-white border border-brand-dark/5 p-6 rounded-3xl shadow-sm space-y-6">
              <h3 className="text-base font-bold text-brand-dark border-b border-brand-dark/5 pb-4">
                Order Summary
              </h3>

              {/* Items List */}
              <div className="space-y-4 max-h-72 overflow-y-auto pr-1">
                {cartItems.map((item, idx) => (
                  <div key={idx} className="flex items-center space-x-3.5 text-xs py-1">
                    <div className="w-12 h-12 rounded-xl bg-gray-100 overflow-hidden shrink-0">
                      <img 
                        src={item.image} 
                        alt={item.name} 
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <h4 className="font-bold text-brand-dark truncate">{item.name}</h4>
                      <p className="text-[10px] text-brand-dark/45">
                        Quantity: <span className="font-extrabold text-brand-dark">{item.quantity}</span>
                      </p>
                    </div>
                    <span className="font-extrabold text-brand-dark text-right shrink-0">
                      {item.price}
                    </span>
                  </div>
                ))}
              </div>

              {/* Summary calculations */}
              <div className="space-y-3 pt-4 border-t border-brand-dark/5 text-xs font-semibold">
                <div className="flex justify-between items-center text-brand-dark/60">
                  <span>Cart Subtotal</span>
                  <span className="text-brand-dark">${cartTotal.toFixed(2)}</span>
                </div>
                
                <div className="flex justify-between items-center text-brand-dark/60">
                  <span className="flex items-center space-x-1">
                    <span>Delivery Courier fee</span>
                    <Sparkles className="w-3 h-3 text-brand-primary fill-brand-primary" />
                  </span>
                  <span className="text-brand-dark">${deliveryFee.toFixed(2)}</span>
                </div>

                <div className="flex justify-between items-center text-brand-dark/60">
                  <span>Processing Service fee</span>
                  <span className="text-brand-dark">${serviceFee.toFixed(2)}</span>
                </div>

                <div className="flex justify-between items-center pt-3 border-t border-brand-dark/5 text-sm font-extrabold text-brand-dark">
                  <span>Grand Total Bill</span>
                  <span className="text-brand-primary text-base">${grandTotal.toFixed(2)}</span>
                </div>
              </div>

            </div>

            {/* TRUST BADGE CARDS */}
            <div className="bg-brand-dark text-white rounded-3xl p-6 relative overflow-hidden select-none space-y-4">
              <div className="absolute top-[-30%] right-[-20%] w-48 h-48 bg-brand-primary/10 rounded-full blur-2xl" />
              <div className="flex items-start space-x-3.5">
                <Truck className="w-8 h-8 text-brand-secondary shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <h4 className="text-xs font-bold text-white">Direct Hot-Box Delivery</h4>
                  <p className="text-[10px] text-white/60 leading-relaxed font-light">
                    All deliveries are handled in heat-insulated packs ensuring your dishes arrive at perfect chef-serving temperature.
                  </p>
                </div>
              </div>
            </div>

          </div>

        </div>
      </main>

    </div>
  );
}
