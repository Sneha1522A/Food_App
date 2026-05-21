import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { 
  Zap, 
  ShieldCheck, 
  MapPin, 
  Star, 
  ShoppingBag, 
  ArrowRight, 
  Menu, 
  X, 
  ChevronDown, 
  Plus, 
  Check,
  Search,
  Mail,
  User,
  Lock,
  Phone,
  ChevronRight,
  TrendingUp,
  Heart
} from 'lucide-react';
import heroFoodPlatter from '../assets/hero_food_platter.png';

export default function LandingPage() {
  const navigate = useNavigate();
  
  // Navigation states
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isLoginOpen, setIsLoginOpen] = useState(false);
  
  // Interactive features
  const [cartCount, setCartCount] = useState(0);
  const [activeCategory, setActiveCategory] = useState('all');
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [newsletterSuccess, setNewsletterSuccess] = useState(false);
  const [newsletterError, setNewsletterError] = useState('');
  
  // Search state
  const [searchQuery, setSearchQuery] = useState('');
  const [deliveryAddress, setDeliveryAddress] = useState('');
  
  // Modal states (Login)
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [loginError, setLoginError] = useState('');
  const [loginSuccess, setLoginSuccess] = useState(false);

  // FAQ states
  const [openFaq, setOpenFaq] = useState(null);

  // Cart animations
  const [animateCart, setAnimateCart] = useState(false);

  // Mock Menu Data
  const categories = [
    { id: 'all', name: '✨ All Dishes' },
    { id: 'burgers', name: '🍔 Gourmet Burgers' },
    { id: 'pizzas', name: '🍕 Wood-fired Pizzas' },
    { id: 'healthy', name: '🥗 Green & Healthy' },
    { id: 'desserts', name: '🍰 Artisanal Desserts' }
  ];

  const dishes = [
    {
      id: 1,
      name: 'Black Truffle Bacon Burger',
      category: 'burgers',
      price: '14.99',
      rating: 4.9,
      reviews: 142,
      prepTime: '15-20 min',
      image: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=600&q=80',
      tag: 'Chef Choice',
      calories: '720 kcal'
    },
    {
      id: 2,
      name: 'Burrata & Prosciutto Pizza',
      category: 'pizzas',
      price: '17.50',
      rating: 4.8,
      reviews: 210,
      prepTime: '20-25 min',
      image: 'https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=600&q=80',
      tag: 'Best Seller',
      calories: '890 kcal'
    },
    {
      id: 3,
      name: 'Avocado Quinoa Power Bowl',
      category: 'healthy',
      price: '12.99',
      rating: 4.7,
      reviews: 95,
      prepTime: '10-15 min',
      image: 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=600&q=80',
      tag: 'Superfood',
      calories: '420 kcal'
    },
    {
      id: 4,
      name: 'Pistachio Lava Cake',
      category: 'desserts',
      price: '8.50',
      rating: 4.9,
      reviews: 184,
      prepTime: '12-18 min',
      image: 'https://images.unsplash.com/photo-1606313564200-e75d5e30476c?auto=format&fit=crop&w=600&q=80',
      tag: 'Trending',
      calories: '380 kcal'
    },
    {
      id: 5,
      name: 'Crispy Halloumi & Honey Sliders',
      category: 'burgers',
      price: '13.25',
      rating: 4.6,
      reviews: 80,
      prepTime: '15-20 min',
      image: 'https://images.unsplash.com/photo-1550547660-d9450f859349?auto=format&fit=crop&w=600&q=80',
      tag: 'New',
      calories: '610 kcal'
    },
    {
      id: 6,
      name: 'Spicy Diavola Pizza',
      category: 'pizzas',
      price: '16.00',
      rating: 4.8,
      reviews: 154,
      prepTime: '18-22 min',
      image: 'https://images.unsplash.com/photo-1593560708920-61dd98c46a4e?auto=format&fit=crop&w=600&q=80',
      tag: 'Spicy 🔥',
      calories: '850 kcal'
    }
  ];

  const filteredDishes = activeCategory === 'all' 
    ? dishes 
    : dishes.filter(dish => dish.category === activeCategory);

  // Add to cart helper with micro-animation
  const handleAddToCart = () => {
    setCartCount(prev => prev + 1);
    setAnimateCart(true);
    setTimeout(() => setAnimateCart(false), 500);
  };

  // Newsletter subscription logic
  const handleNewsletterSubmit = (e) => {
    e.preventDefault();
    if (!newsletterEmail) {
      setNewsletterError('Please enter your email.');
      return;
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(newsletterEmail)) {
      setNewsletterError('Please enter a valid email address.');
      return;
    }
    setNewsletterError('');
    setNewsletterSuccess(true);
    setTimeout(() => {
      setNewsletterEmail('');
      setNewsletterSuccess(false);
    }, 4000);
  };

  // Login handler
  const handleLoginSubmit = (e) => {
    e.preventDefault();
    if (!loginEmail || !loginPassword) {
      setLoginError('Both email and password are required.');
      return;
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(loginEmail)) {
      setLoginError('Please enter a valid email address.');
      return;
    }
    if (loginPassword.length < 6) {
      setLoginError('Password must be at least 6 characters.');
      return;
    }
    
    setLoginError('');
    setLoginSuccess(true);
    setTimeout(() => {
      setIsLoginOpen(false);
      setLoginSuccess(false);
      setLoginEmail('');
      setLoginPassword('');
    }, 1500);
  };

  // Smooth scroll
  const scrollToSection = (id) => {
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
    setMobileMenuOpen(false);
  };

  return (
    <div className="min-h-screen bg-brand-cream relative selection:bg-brand-primary selection:text-white overflow-hidden">
      
      {/* BACKGROUND FLOATING GRADIENTS */}
      <div className="absolute top-[-10%] left-[-10%] w-[50vw] h-[50vw] bg-brand-primary/5 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute top-[40%] right-[-10%] w-[45vw] h-[45vw] bg-brand-secondary/5 rounded-full blur-[120px] pointer-events-none" />
      
      {/* NAVBAR */}
      <nav className="sticky top-0 z-40 w-full glass-effect shadow-sm px-6 py-4 md:px-12 transition-all duration-300">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          {/* Logo */}
          <div className="flex items-center space-x-2 cursor-pointer" onClick={() => scrollToSection('home')}>
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-brand-primary to-brand-secondary flex items-center justify-center shadow-lg shadow-brand-primary/20">
              <ShoppingBag className="text-white w-5 h-5" />
            </div>
            <span className="text-2xl font-extrabold tracking-tight text-brand-dark">
              Bite<span className="text-brand-primary">Swift</span>
            </span>
          </div>

          {/* Desktop Nav Links */}
          <div className="hidden md:flex items-center space-x-8">
            <button onClick={() => scrollToSection('home')} className="font-medium text-brand-dark/70 hover:text-brand-primary transition-colors cursor-pointer text-sm">Home</button>
            <button onClick={() => scrollToSection('menu')} className="font-medium text-brand-dark/70 hover:text-brand-primary transition-colors cursor-pointer text-sm">Explore Menu</button>
            <button onClick={() => scrollToSection('features')} className="font-medium text-brand-dark/70 hover:text-brand-primary transition-colors cursor-pointer text-sm">Why Us</button>
            <button onClick={() => scrollToSection('reviews')} className="font-medium text-brand-dark/70 hover:text-brand-primary transition-colors cursor-pointer text-sm">Reviews</button>
            <button onClick={() => scrollToSection('faqs')} className="font-medium text-brand-dark/70 hover:text-brand-primary transition-colors cursor-pointer text-sm">FAQs</button>
          </div>

          {/* CTAs */}
          <div className="hidden md:flex items-center space-x-4">
            <button 
              onClick={() => setIsLoginOpen(true)}
              className="px-5 py-2.5 rounded-xl font-semibold text-sm text-brand-dark hover:text-brand-primary transition-all duration-200 cursor-pointer"
            >
              Login
            </button>
            <Link 
              to="/register"
              className="relative px-5 py-2.5 rounded-xl bg-brand-dark text-white font-semibold text-sm hover:bg-brand-primary transition-all duration-300 shadow-lg shadow-brand-dark/10 hover:shadow-brand-primary/20 hover:scale-[1.02] cursor-pointer"
            >
              Sign Up Free
            </Link>

            {/* Cart Icon */}
            <div 
              className={`relative ml-4 p-2.5 rounded-xl bg-brand-primary/10 text-brand-primary cursor-pointer hover:bg-brand-primary/20 transition-all ${animateCart ? 'scale-125 rotate-12 duration-200' : 'duration-300'}`}
              onClick={() => alert(`Your cart has ${cartCount} premium items! Proceeding to checkout.`)}
            >
              <ShoppingBag className="w-5 h-5" />
              {cartCount > 0 && (
                <span className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-brand-primary text-white text-[10px] font-bold flex items-center justify-center border-2 border-brand-cream animate-bounce">
                  {cartCount}
                </span>
              )}
            </div>
          </div>

          {/* Mobile Hamburguer & Cart */}
          <div className="flex md:hidden items-center space-x-3">
            {/* Cart Mobile */}
            <div 
              className="relative p-2 rounded-xl bg-brand-primary/10 text-brand-primary cursor-pointer"
              onClick={() => alert(`Your cart has ${cartCount} premium items!`)}
            >
              <ShoppingBag className="w-5 h-5" />
              {cartCount > 0 && (
                <span className="absolute -top-1.5 -right-1.5 w-4.5 h-4.5 rounded-full bg-brand-primary text-white text-[9px] font-bold flex items-center justify-center border-2 border-brand-cream">
                  {cartCount}
                </span>
              )}
            </div>
            {/* Menu Toggle */}
            <button 
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 rounded-xl bg-brand-dark/5 text-brand-dark hover:bg-brand-dark/10 transition-colors"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>

        {/* Mobile Dropdown Menu */}
        {mobileMenuOpen && (
          <div className="md:hidden mt-4 pt-4 border-t border-brand-dark/5 flex flex-col space-y-4 pb-4 animate-fadeIn">
            <button onClick={() => scrollToSection('home')} className="text-left py-2 font-medium text-brand-dark/80 text-sm">Home</button>
            <button onClick={() => scrollToSection('menu')} className="text-left py-2 font-medium text-brand-dark/80 text-sm">Explore Menu</button>
            <button onClick={() => scrollToSection('features')} className="text-left py-2 font-medium text-brand-dark/80 text-sm">Why Us</button>
            <button onClick={() => scrollToSection('reviews')} className="text-left py-2 font-medium text-brand-dark/80 text-sm">Reviews</button>
            <button onClick={() => scrollToSection('faqs')} className="text-left py-2 font-medium text-brand-dark/80 text-sm">FAQs</button>
            
            <hr className="border-brand-dark/5 my-2" />
            
            <div className="flex flex-col space-y-3">
              <button 
                onClick={() => { setMobileMenuOpen(false); setIsLoginOpen(true); }}
                className="w-full text-center py-2.5 rounded-xl border border-brand-dark/10 font-semibold text-sm text-brand-dark hover:bg-brand-dark/5 transition-all"
              >
                Login
              </button>
              <Link 
                to="/register"
                className="w-full text-center py-2.5 rounded-xl bg-brand-primary text-white font-semibold text-sm shadow-md shadow-brand-primary/10"
              >
                Sign Up Free
              </Link>
            </div>
          </div>
        )}
      </nav>

      {/* HERO SECTION */}
      <section id="home" className="relative max-w-7xl mx-auto px-6 pt-8 md:pt-16 pb-20 md:px-12 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
        {/* Left Content */}
        <div className="lg:col-span-6 space-y-6 md:space-y-8 text-center lg:text-left z-10">
          {/* Tag */}
          <div className="inline-flex items-center space-x-2 bg-brand-primary/10 text-brand-primary px-4 py-1.5 rounded-full text-xs font-semibold uppercase tracking-wider">
            <TrendingUp className="w-3.5 h-3.5" />
            <span>Fastest growing food network</span>
          </div>

          {/* Headline */}
          <h1 className="text-4xl sm:text-5xl lg:text-6.5xl leading-[1.08] text-brand-dark font-extrabold">
            Crave it. <br className="hidden sm:inline" />
            Order it. <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-brand-primary to-brand-secondary">
              Bite it.
            </span>
          </h1>

          {/* Subheading */}
          <p className="text-brand-dark/70 text-base md:text-lg max-w-xl mx-auto lg:mx-0 leading-relaxed font-light">
            Indulge in your favorite local cuisines delivered piping hot in minutes. 
            Fresh ingredients, chef-crafted recipes, and seamless real-time tracking, straight to your doorstep.
          </p>

          {/* CTA & Search bar */}
          <div className="max-w-lg mx-auto lg:mx-0">
            <div className="flex flex-col sm:flex-row items-stretch p-2 bg-white rounded-2xl sm:rounded-full border border-brand-dark/5 shadow-premium space-y-2 sm:space-y-0 sm:space-x-2">
              <div className="flex items-center px-4 flex-1">
                <MapPin className="text-brand-primary w-5 h-5 shrink-0 mr-2" />
                <input 
                  type="text" 
                  placeholder="Enter your delivery address..."
                  value={deliveryAddress}
                  onChange={(e) => setDeliveryAddress(e.target.value)}
                  className="w-full py-2.5 text-sm bg-transparent outline-none text-brand-dark placeholder:text-brand-dark/40 font-medium"
                />
              </div>
              <button 
                onClick={() => {
                  if (!deliveryAddress) {
                    alert('Please enter an address to search!');
                    return;
                  }
                  scrollToSection('menu');
                }}
                className="bg-brand-primary text-white font-semibold text-sm px-6 py-3.5 rounded-xl sm:rounded-full hover:bg-brand-primary-hover transition-colors flex items-center justify-center space-x-1.5 cursor-pointer shadow-md shadow-brand-primary/10"
              >
                <span>Find Food</span>
                <ArrowRight className="w-4.5 h-4.5" />
              </button>
            </div>
            
            {/* Quick CTAs */}
            <div className="mt-4 flex flex-wrap gap-4 items-center justify-center lg:justify-start text-xs font-semibold text-brand-dark/50">
              <span className="flex items-center text-brand-primary"><Check className="w-3.5 h-3.5 mr-1" /> No Minimum Order</span>
              <span className="flex items-center text-brand-primary"><Check className="w-3.5 h-3.5 mr-1" /> Live Order Tracking</span>
              <span className="flex items-center text-brand-primary"><Check className="w-3.5 h-3.5 mr-1" /> Free Delivery Above $25</span>
            </div>
          </div>

          {/* Stats / Proof */}
          <div className="pt-6 border-t border-brand-dark/5 grid grid-cols-3 gap-6 max-w-md mx-auto lg:mx-0">
            <div>
              <div className="text-2xl md:text-3xl font-extrabold text-brand-dark">150+</div>
              <div className="text-xs text-brand-dark/60 mt-1">Premium Partners</div>
            </div>
            <div>
              <div className="text-2xl md:text-3xl font-extrabold text-brand-dark">18min</div>
              <div className="text-xs text-brand-dark/60 mt-1">Average Delivery</div>
            </div>
            <div>
              <div className="text-2xl md:text-3xl font-extrabold text-brand-dark">4.9★</div>
              <div className="text-xs text-brand-dark/60 mt-1">50k+ Happy Reviews</div>
            </div>
          </div>
        </div>

        {/* Right Graphic Section */}
        <div className="lg:col-span-6 flex justify-center items-center relative py-10 lg:py-0">
          {/* Main Hero Platter Image */}
          <div className="relative w-[300px] h-[300px] sm:w-[420px] sm:h-[420px] lg:w-[460px] lg:h-[460px] rounded-full bg-gradient-to-tr from-brand-primary/20 to-brand-secondary/10 flex items-center justify-center p-6 animate-pulse-subtle">
            <img 
              src={heroFoodPlatter} 
              alt="Premium food platter"
              className="w-full h-full object-contain rounded-full shadow-2xl animate-float"
            />

            {/* Badges Floating Around Image */}
            <div className="absolute top-10 -left-6 bg-white py-3 px-4 rounded-2xl shadow-premium border border-brand-dark/5 flex items-center space-x-3 animate-float hover:scale-105 transition-all duration-300">
              <div className="w-10 h-10 rounded-xl bg-orange-100 flex items-center justify-center text-brand-primary">
                <Zap className="w-5 h-5 fill-brand-primary" />
              </div>
              <div>
                <p className="text-[10px] text-brand-dark/50 uppercase tracking-wider font-semibold">Fastest Delivery</p>
                <p className="text-xs font-bold text-brand-dark">18 Mins Delivery</p>
              </div>
            </div>

            <div className="absolute bottom-16 -right-6 bg-white py-3 px-4 rounded-2xl shadow-premium border border-brand-dark/5 flex items-center space-x-3 animate-float hover:scale-105 transition-all duration-300 [animation-delay:2s]">
              <div className="w-10 h-10 rounded-xl bg-yellow-50 flex items-center justify-center text-yellow-500">
                <Star className="w-5 h-5 fill-yellow-500" />
              </div>
              <div>
                <p className="text-[10px] text-brand-dark/50 uppercase tracking-wider font-semibold">User Rating</p>
                <p className="text-xs font-bold text-brand-dark">4.9 ★ (12k+ reviews)</p>
              </div>
            </div>

            <div className="absolute top-1/2 -translate-y-1/2 right-[-24px] bg-white p-3 rounded-full shadow-premium border border-brand-dark/5 flex items-center justify-center animate-float hover:scale-105 transition-all duration-300 [animation-delay:4s]">
              <Heart className="w-5 h-5 text-rose-500 fill-rose-500" />
            </div>
          </div>
        </div>
      </section>

      {/* FEATURES SECTION */}
      <section id="features" className="bg-brand-sand py-20 px-6 md:px-12 relative overflow-hidden">
        <div className="absolute top-0 left-0 right-0 h-10 bg-gradient-to-b from-brand-cream to-transparent" />
        <div className="max-w-7xl mx-auto">
          {/* Header */}
          <div className="text-center max-w-2xl mx-auto space-y-4 mb-16">
            <span className="text-brand-primary font-bold uppercase tracking-widest text-xs">Our Superpowers</span>
            <h2 className="text-3xl md:text-4xl text-brand-dark font-extrabold">Why Order From BiteSwift?</h2>
            <p className="text-brand-dark/60 font-light">We redefine the delivery experience with a combination of elite restaurants, high-speed routing, and high-converting customer comfort.</p>
          </div>

          {/* Features Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            
            {/* Card 1: Fast Delivery */}
            <div className="bg-white p-8 rounded-3xl border border-brand-dark/5 shadow-premium shadow-card-hover group">
              <div className="w-14 h-14 rounded-2xl bg-brand-primary/10 text-brand-primary flex items-center justify-center mb-6 group-hover:bg-brand-primary group-hover:text-white transition-all duration-300">
                <Zap className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold text-brand-dark mb-3">Lightning Fast Delivery</h3>
              <p className="text-brand-dark/60 font-light text-sm leading-relaxed mb-6">
                Our custom routing AI dispatches your driver the second the chef prepares your meal. Hot food, no delays.
              </p>
              
              {/* Dynamic Interactive Progress Bar inside Card */}
              <div className="bg-brand-cream p-4 rounded-2xl border border-brand-dark/5">
                <div className="flex justify-between text-[10px] font-bold text-brand-dark/50 mb-2">
                  <span>Dispatch</span>
                  <span className="text-brand-primary animate-pulse font-bold">On the Way (12m)</span>
                  <span>Delivered</span>
                </div>
                <div className="w-full h-2 bg-brand-dark/5 rounded-full overflow-hidden relative">
                  <div className="h-full bg-brand-primary rounded-full w-2/3 animate-pulse" />
                </div>
              </div>
            </div>

            {/* Card 2: Trusted Restaurants */}
            <div className="bg-white p-8 rounded-3xl border border-brand-dark/5 shadow-premium shadow-card-hover group">
              <div className="w-14 h-14 rounded-2xl bg-orange-100 text-brand-secondary flex items-center justify-center mb-6 group-hover:bg-brand-secondary group-hover:text-white transition-all duration-300">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold text-brand-dark mb-3">Elite Quality Control</h3>
              <p className="text-brand-dark/60 font-light text-sm leading-relaxed mb-6">
                We only partner with top-tier, hygiene-certified chefs and local favorites. Quality is our standard.
              </p>
              
              {/* Restaurant Rating Preview List */}
              <div className="space-y-2.5">
                <div className="flex items-center justify-between text-xs bg-brand-cream p-2.5 rounded-xl border border-brand-dark/5">
                  <span className="font-semibold text-brand-dark">Le Paris Bistro</span>
                  <span className="flex items-center text-yellow-500 font-bold text-[11px]">4.9 <Star className="w-3 h-3 fill-yellow-500 ml-1" /></span>
                </div>
                <div className="flex items-center justify-between text-xs bg-brand-cream p-2.5 rounded-xl border border-brand-dark/5">
                  <span className="font-semibold text-brand-dark">The Burger Forge</span>
                  <span className="flex items-center text-yellow-500 font-bold text-[11px]">4.8 <Star className="w-3 h-3 fill-yellow-500 ml-1" /></span>
                </div>
              </div>
            </div>

            {/* Card 3: Live Map Tracking */}
            <div className="bg-white p-8 rounded-3xl border border-brand-dark/5 shadow-premium shadow-card-hover group">
              <div className="w-14 h-14 rounded-2xl bg-teal-100 text-teal-600 flex items-center justify-center mb-6 group-hover:bg-teal-500 group-hover:text-white transition-all duration-300">
                <MapPin className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold text-brand-dark mb-3">Millisecond GPS Tracking</h3>
              <p className="text-brand-dark/60 font-light text-sm leading-relaxed mb-6">
                Watch your dinner make its journey in real-time. Follow the dispatch rider across the live GPS app tracker.
              </p>

              {/* GPS Tracker Mock representation */}
              <div className="h-[96px] bg-brand-cream rounded-2xl border border-brand-dark/5 flex items-center justify-center relative overflow-hidden">
                {/* Mock grid background */}
                <div className="absolute inset-0 opacity-15 bg-[radial-gradient(#000_1px,transparent_1px)] [background-size:16px_16px]" />
                <div className="absolute w-24 h-1 bg-brand-primary/20 rounded-full" />
                
                {/* Rider Dot */}
                <div className="absolute left-[30%] w-4 h-4 bg-brand-primary rounded-full flex items-center justify-center shadow-lg shadow-brand-primary/30 border-2 border-white animate-pulse">
                  <span className="w-1 h-1 bg-white rounded-full" />
                </div>
                
                {/* User Dot */}
                <div className="absolute right-[25%] w-4 h-4 bg-brand-dark rounded-full flex items-center justify-center shadow-lg shadow-brand-dark/30 border-2 border-white">
                  <MapPin className="w-2.5 h-2.5 text-white" />
                </div>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* DISH EXPLORER (INTERACTIVE MENU PREVIEW) */}
      <section id="menu" className="py-20 px-6 md:px-12 max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-12">
          <div className="space-y-3 max-w-lg">
            <span className="text-brand-primary font-bold uppercase tracking-widest text-xs">Live Menu Explorer</span>
            <h2 className="text-3xl md:text-4xl text-brand-dark font-extrabold">Top Rated Culinary Creations</h2>
            <p className="text-brand-dark/60 font-light text-sm">Satisfy your appetite instantly. Click categories to explore and add mouth-watering foods to test the interactive cart counter.</p>
          </div>
          {/* Active Cart Counter Floating Helper */}
          {cartCount > 0 && (
            <div className="mt-4 md:mt-0 flex items-center space-x-2 bg-brand-primary/10 border border-brand-primary/20 text-brand-primary px-4 py-2 rounded-xl animate-fadeIn">
              <ShoppingBag className="w-4 h-4" />
              <span className="text-xs font-bold">{cartCount} Items Selected</span>
            </div>
          )}
        </div>

        {/* Categories Tabs Scrollable */}
        <div className="flex overflow-x-auto pb-4 gap-3 scrollbar-none snap-x -mx-6 px-6 md:mx-0 md:px-0">
          {categories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setActiveCategory(cat.id)}
              className={`px-5 py-3 rounded-full text-xs font-bold shrink-0 snap-center transition-all duration-300 cursor-pointer ${
                activeCategory === cat.id 
                  ? 'bg-brand-primary text-white shadow-lg shadow-brand-primary/20 scale-102' 
                  : 'bg-white text-brand-dark hover:bg-brand-dark/5 border border-brand-dark/5'
              }`}
            >
              {cat.name}
            </button>
          ))}
        </div>

        {/* Menu Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8 mt-8">
          {filteredDishes.map((dish) => (
            <div 
              key={dish.id} 
              className="bg-white rounded-3xl overflow-hidden border border-brand-dark/5 shadow-premium shadow-card-hover flex flex-col group animate-fadeIn"
            >
              {/* Image & Tag */}
              <div className="relative h-[220px] overflow-hidden bg-brand-sand">
                <img 
                  src={dish.image} 
                  alt={dish.name}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute top-4 left-4 bg-brand-dark/80 backdrop-blur-md text-white text-[10px] uppercase font-extrabold px-3 py-1 rounded-full tracking-wider">
                  {dish.tag}
                </div>
                <div className="absolute bottom-4 right-4 bg-white/95 backdrop-blur-sm text-brand-dark text-xs font-semibold px-2.5 py-1 rounded-lg">
                  🕒 {dish.prepTime}
                </div>
              </div>

              {/* Dish info */}
              <div className="p-6 flex-1 flex flex-col justify-between">
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs text-brand-dark/50">
                    <span className="font-semibold uppercase tracking-wider">{dish.category}</span>
                    <span>{dish.calories}</span>
                  </div>
                  <h4 className="text-lg font-bold text-brand-dark leading-snug group-hover:text-brand-primary transition-colors">
                    {dish.name}
                  </h4>
                  {/* Rating */}
                  <div className="flex items-center space-x-1">
                    <div className="flex text-yellow-500">
                      {[...Array(5)].map((_, i) => (
                        <Star key={i} className="w-3.5 h-3.5 fill-yellow-500" />
                      ))}
                    </div>
                    <span className="text-xs font-bold text-brand-dark">{dish.rating}</span>
                    <span className="text-xs text-brand-dark/40">({dish.reviews})</span>
                  </div>
                </div>

                {/* Footer details: Price & Button */}
                <div className="flex items-center justify-between mt-6 pt-4 border-t border-brand-dark/5">
                  <span className="text-xl font-black text-brand-dark">
                    <span className="text-brand-primary text-sm font-semibold">$</span>
                    {dish.price}
                  </span>
                  <button 
                    onClick={handleAddToCart}
                    className="p-2.5 rounded-xl bg-brand-dark hover:bg-brand-primary text-white transition-all cursor-pointer hover:scale-105"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* TESTIMONIAL REVIEWS */}
      <section id="reviews" className="bg-brand-sand py-20 px-6 md:px-12 relative">
        <div className="max-w-7xl mx-auto">
          {/* Header */}
          <div className="text-center max-w-2xl mx-auto space-y-4 mb-16">
            <span className="text-brand-primary font-bold uppercase tracking-widest text-xs">Customer Love</span>
            <h2 className="text-3xl md:text-4xl text-brand-dark font-extrabold">Loved by 12,000+ Foodies</h2>
            <p className="text-brand-dark/60 font-light">Real reviews from gourmet lovers who enjoy high-speed, hot deliveries daily.</p>
          </div>

          {/* Review Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            
            {/* Review 1 */}
            <div className="bg-white p-8 rounded-3xl border border-brand-dark/5 shadow-premium">
              <div className="flex text-yellow-500 mb-4">
                {[...Array(5)].map((_, i) => <Star key={i} className="w-4 h-4 fill-yellow-500" />)}
              </div>
              <p className="text-brand-dark/70 font-light text-sm italic leading-relaxed mb-6">
                "The Burrata pizza arrived in exactly 16 minutes! Still bubbling hot and incredibly delicious. BiteSwift is my absolute go-to now. Extremely premium experience!"
              </p>
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 rounded-full bg-orange-100 flex items-center justify-center text-brand-primary font-bold text-sm">
                  JD
                </div>
                <div>
                  <h4 className="text-xs font-bold text-brand-dark">Jessica Davis</h4>
                  <p className="text-[10px] text-brand-dark/40 font-semibold">Verified Foodie • Chicago</p>
                </div>
              </div>
            </div>

            {/* Review 2 */}
            <div className="bg-white p-8 rounded-3xl border border-brand-dark/5 shadow-premium">
              <div className="flex text-yellow-500 mb-4">
                {[...Array(5)].map((_, i) => <Star key={i} className="w-4 h-4 fill-yellow-500" />)}
              </div>
              <p className="text-brand-dark/70 font-light text-sm italic leading-relaxed mb-6">
                "As a restaurant owner, partnering with BiteSwift boosted our order volumes by 40%. Their courier dispatch system is perfect and keeps our chefs happy."
              </p>
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center text-brand-dark font-bold text-sm">
                  MK
                </div>
                <div>
                  <h4 className="text-xs font-bold text-brand-dark">Marcus Koenig</h4>
                  <p className="text-[10px] text-brand-dark/40 font-semibold">Owner, Gourmet Forge • Boston</p>
                </div>
              </div>
            </div>

            {/* Review 3 */}
            <div className="bg-white p-8 rounded-3xl border border-brand-dark/5 shadow-premium">
              <div className="flex text-yellow-500 mb-4">
                {[...Array(5)].map((_, i) => <Star key={i} className="w-4 h-4 fill-yellow-500" />)}
              </div>
              <p className="text-brand-dark/70 font-light text-sm italic leading-relaxed mb-6">
                "The live map tracking is highly accurate down to the meters! I knew exactly when to open the door. Outstanding service and extremely friendly couriers."
              </p>
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 rounded-full bg-orange-100 flex items-center justify-center text-brand-primary font-bold text-sm">
                  SL
                </div>
                <div>
                  <h4 className="text-xs font-bold text-brand-dark">Sarah Lin</h4>
                  <p className="text-[10px] text-brand-dark/40 font-semibold">Verified Foodie • SF</p>
                </div>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* FAQS SECTION */}
      <section id="faqs" className="py-20 px-6 md:px-12 max-w-4xl mx-auto">
        <div className="text-center space-y-4 mb-16">
          <span className="text-brand-primary font-bold uppercase tracking-widest text-xs">Got Questions?</span>
          <h2 className="text-3xl md:text-4xl text-brand-dark font-extrabold">Frequently Asked Questions</h2>
          <p className="text-brand-dark/60 font-light">Everything you need to know about placing orders, restaurant safety, and rapid routing.</p>
        </div>

        {/* Accordions */}
        <div className="space-y-4">
          {[
            {
              question: "How does the 18-minute delivery guarantee work?",
              answer: "We partner with local restaurants and prioritize couriers within a 2-mile radius of the pickup. Our smart routing algorithms calculate optimal traffic patterns, dispatching couriers early so your food is picked up fresh and delivered hot."
            },
            {
              question: "Is there a minimum order amount?",
              answer: "No, BiteSwift does not enforce any minimum order amounts! You can order a single dessert or a feast for a party. However, orders exceeding $25 are automatically eligible for free shipping."
            },
            {
              question: "How do I become a Restaurant Partner?",
              answer: "Signing up is easy! Head to our Registration page (Sign Up Free) and select the 'Restaurant Owner' role. Fill in your menu options and compliance, and our support team will reach out to integrate your kitchen."
            },
            {
              question: "Can I track my courier live on a map?",
              answer: "Yes, once the restaurant prepares and handshakes your order to our delivery courier, you will see a live GPS tracker page showing the courier's route, vehicle model, and real-time arrival estimates."
            }
          ].map((faq, index) => (
            <div 
              key={index} 
              className="bg-white rounded-2xl border border-brand-dark/5 overflow-hidden transition-all shadow-sm"
            >
              <button 
                onClick={() => setOpenFaq(openFaq === index ? null : index)}
                className="w-full flex items-center justify-between p-6 text-left font-bold text-brand-dark hover:text-brand-primary transition-colors cursor-pointer"
              >
                <span>{faq.question}</span>
                <ChevronDown className={`w-5 h-5 shrink-0 text-brand-dark/40 transition-transform duration-300 ${openFaq === index ? 'rotate-180 text-brand-primary' : ''}`} />
              </button>
              
              <div 
                className={`transition-all duration-300 ease-in-out ${
                  openFaq === index ? 'max-h-[300px] border-t border-brand-dark/5 p-6 opacity-100' : 'max-h-0 opacity-0 overflow-hidden'
                }`}
              >
                <p className="text-brand-dark/70 font-light text-sm leading-relaxed">{faq.answer}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* NEWSLETTER CTA SECTION */}
      <section className="max-w-7xl mx-auto px-6 pb-20 md:px-12">
        <div className="bg-brand-dark text-white rounded-3xl px-8 py-12 md:p-16 relative overflow-hidden shadow-2xl flex flex-col items-center text-center">
          {/* Graphics inside Banner */}
          <div className="absolute top-[-50px] right-[-50px] w-64 h-64 bg-brand-primary/20 rounded-full blur-[60px]" />
          <div className="absolute bottom-[-50px] left-[-50px] w-64 h-64 bg-brand-secondary/15 rounded-full blur-[60px]" />

          <div className="z-10 max-w-2xl space-y-6">
            <span className="text-brand-primary font-bold tracking-widest uppercase text-xs">Unlock Discounts</span>
            <h2 className="text-3xl md:text-5xl font-extrabold leading-tight">Get 20% Off Your First Gourmet Feast</h2>
            <p className="text-white/70 font-light text-sm md:text-base leading-relaxed">
              Subscribe to the BiteSwift culinary newsletter. Receive chef recipes, weekend delivery discounts, and exclusive local restaurant announcements.
            </p>

            {/* Newsletter input form */}
            <form onSubmit={handleNewsletterSubmit} className="flex flex-col sm:flex-row items-stretch gap-2.5 max-w-md mx-auto pt-4">
              <div className="flex items-center px-4 bg-white/10 border border-white/15 rounded-xl flex-1 text-white">
                <Mail className="text-white/40 w-5 h-5 mr-2 shrink-0" />
                <input 
                  type="email" 
                  placeholder="Enter your email address..."
                  value={newsletterEmail}
                  onChange={(e) => setNewsletterEmail(e.target.value)}
                  className="w-full py-3.5 text-sm bg-transparent outline-none placeholder:text-white/40 font-medium"
                />
              </div>
              <button 
                type="submit" 
                className="bg-brand-primary hover:bg-brand-primary-hover text-white font-bold text-sm px-6 py-3.5 rounded-xl transition-all shadow-lg hover:shadow-brand-primary/20 cursor-pointer shrink-0"
              >
                Join Now
              </button>
            </form>

            {newsletterSuccess && (
              <p className="text-emerald-400 font-semibold text-xs flex items-center justify-center animate-bounce">
                <Check className="w-4 h-4 mr-1 shrink-0" /> Welcome aboard! Check your inbox for the 20% coupon code.
              </p>
            )}
            {newsletterError && (
              <p className="text-red-400 font-semibold text-xs animate-shake">
                ⚠️ {newsletterError}
              </p>
            )}
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="bg-brand-dark text-white/50 border-t border-white/5 py-12 px-6 md:px-12">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-4 gap-8 mb-12">
          {/* Logo Column */}
          <div className="space-y-4">
            <div className="flex items-center space-x-2">
              <div className="w-8 h-8 rounded-lg bg-brand-primary flex items-center justify-center shadow-lg">
                <ShoppingBag className="text-white w-4 h-4" />
              </div>
              <span className="text-xl font-extrabold text-white">
                Bite<span className="text-brand-primary">Swift</span>
              </span>
            </div>
            <p className="text-xs leading-relaxed font-light">
              Elevating local food delivery to gourmet heights. Prepared fresh, delivered at lightning speed.
            </p>
          </div>

          {/* Links Column 1 */}
          <div>
            <h4 className="text-xs uppercase font-extrabold tracking-widest text-white mb-4">Explore</h4>
            <ul className="space-y-2 text-xs">
              <li><button onClick={() => scrollToSection('menu')} className="hover:text-brand-primary cursor-pointer transition-colors">Our Menu</button></li>
              <li><button onClick={() => scrollToSection('features')} className="hover:text-brand-primary cursor-pointer transition-colors">Why BiteSwift</button></li>
              <li><Link to="/register" className="hover:text-brand-primary cursor-pointer transition-colors">Sign Up</Link></li>
            </ul>
          </div>

          {/* Links Column 2 */}
          <div>
            <h4 className="text-xs uppercase font-extrabold tracking-widest text-white mb-4">Legal</h4>
            <ul className="space-y-2 text-xs">
              <li><a href="#" className="hover:text-brand-primary transition-colors">Privacy Policy</a></li>
              <li><a href="#" className="hover:text-brand-primary transition-colors">Terms of Service</a></li>
              <li><a href="#" className="hover:text-brand-primary transition-colors">Refund Policies</a></li>
            </ul>
          </div>

          {/* Links Column 3 */}
          <div>
            <h4 className="text-xs uppercase font-extrabold tracking-widest text-white mb-4">Contact</h4>
            <ul className="space-y-2 text-xs">
              <li>Email: concierge@biteswift.com</li>
              <li>Support Desk: +1 (555) 304-4530</li>
              <li>HQ: 104 Gourmet Blvd, Chicago, IL</li>
            </ul>
          </div>
        </div>

        <div className="max-w-7xl mx-auto pt-8 border-t border-white/5 flex flex-col md:flex-row items-center justify-between text-xs space-y-4 md:space-y-0">
          <p>© {new Date().getFullYear()} BiteSwift Inc. All rights reserved.</p>
          <div className="flex space-x-6">
            <a href="#" className="hover:text-white transition-colors">Facebook</a>
            <a href="#" className="hover:text-white transition-colors">Instagram</a>
            <a href="#" className="hover:text-white transition-colors">Twitter</a>
          </div>
        </div>
      </footer>

      {/* LOGIN MODAL (GLASSMORPHISM DRAWER) */}
      {isLoginOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-brand-dark/60 backdrop-blur-md animate-fadeIn">
          <div className="bg-white w-full max-w-md rounded-3xl shadow-2xl border border-brand-dark/5 p-8 relative overflow-hidden animate-scaleUp">
            
            {/* Design accents */}
            <div className="absolute top-0 right-0 w-32 h-32 bg-brand-primary/10 rounded-full blur-[30px]" />
            
            {/* Close Button */}
            <button 
              onClick={() => {
                setIsLoginOpen(false);
                setLoginError('');
                setLoginSuccess(false);
              }}
              className="absolute top-6 right-6 p-2 rounded-full hover:bg-brand-cream text-brand-dark/50 hover:text-brand-dark transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            {/* Header */}
            <div className="space-y-2 mb-6">
              <div className="w-10 h-10 rounded-xl bg-brand-primary/10 text-brand-primary flex items-center justify-center mb-2">
                <ShoppingBag className="w-5 h-5" />
              </div>
              <h3 className="text-xl font-bold text-brand-dark">Welcome back</h3>
              <p className="text-xs text-brand-dark/50">Enter your credentials to manage orders instantly.</p>
            </div>

            {/* Success state */}
            {loginSuccess ? (
              <div className="text-center py-10 space-y-4 animate-scaleUp">
                <div className="w-16 h-16 bg-emerald-100 text-emerald-500 rounded-full flex items-center justify-center mx-auto shadow-lg shadow-emerald-500/10">
                  <Check className="w-8 h-8" />
                </div>
                <h4 className="font-extrabold text-brand-dark">Authentication successful</h4>
                <p className="text-xs text-brand-dark/60">Redirecting your portal dashboard...</p>
              </div>
            ) : (
              /* Login Form */
              <form onSubmit={handleLoginSubmit} className="space-y-4">
                {/* Email Input */}
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-brand-dark/60">Email Address</label>
                  <div className="flex items-center px-4 py-3 bg-brand-cream border border-brand-dark/5 rounded-xl text-brand-dark">
                    <User className="text-brand-dark/30 w-4 h-4 mr-2" />
                    <input 
                      type="email" 
                      placeholder="you@example.com"
                      value={loginEmail}
                      onChange={(e) => setLoginEmail(e.target.value)}
                      className="w-full bg-transparent outline-none text-xs font-medium"
                    />
                  </div>
                </div>

                {/* Password Input */}
                <div className="space-y-1.5">
                  <div className="flex justify-between items-center">
                    <label className="text-xs font-semibold text-brand-dark/60">Password</label>
                    <a href="#" className="text-[10px] font-semibold text-brand-primary hover:underline">Forgot password?</a>
                  </div>
                  <div className="flex items-center px-4 py-3 bg-brand-cream border border-brand-dark/5 rounded-xl text-brand-dark">
                    <Lock className="text-brand-dark/30 w-4 h-4 mr-2" />
                    <input 
                      type="password" 
                      placeholder="••••••••"
                      value={loginPassword}
                      onChange={(e) => setLoginPassword(e.target.value)}
                      className="w-full bg-transparent outline-none text-xs font-medium"
                    />
                  </div>
                </div>

                {loginError && (
                  <p className="text-red-500 font-semibold text-[11px]">
                    ⚠️ {loginError}
                  </p>
                )}

                {/* Submit button */}
                <button 
                  type="submit"
                  className="w-full py-3.5 bg-brand-dark hover:bg-brand-primary text-white font-bold text-xs rounded-xl shadow-lg hover:shadow-brand-primary/20 transition-all cursor-pointer mt-2"
                >
                  Sign In
                </button>

                <div className="text-center pt-4">
                  <p className="text-xs text-brand-dark/50">
                    Don't have an account?{' '}
                    <button 
                      type="button"
                      onClick={() => {
                        setIsLoginOpen(false);
                        navigate('/register');
                      }}
                      className="text-brand-primary font-bold hover:underline cursor-pointer"
                    >
                      Register now
                    </button>
                  </p>
                </div>
              </form>
            )}

          </div>
        </div>
      )}

    </div>
  );
}
