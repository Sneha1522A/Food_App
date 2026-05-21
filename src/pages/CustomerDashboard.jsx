import React, { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { 
  ShoppingBag, 
  LogOut, 
  Clock, 
  MapPin, 
  Heart, 
  Search, 
  CheckCircle2, 
  Award, 
  ChevronRight, 
  Sparkles,
  ArrowRight,
  TrendingUp
} from 'lucide-react';
import RestaurantCard from '../components/RestaurantCard';
import { useCart } from '../context/CartContext';
import CartDrawer from '../components/CartDrawer';

export default function CustomerDashboard() {
  const navigate = useNavigate();
  const { addToCart, cartCount, setIsCartOpen } = useCart();
  const [currentUser, setCurrentUser] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState('all');
  const [restaurants, setRestaurants] = useState([]);
  const [isDataLoading, setIsDataLoading] = useState(true);
  const [activeOrder, setActiveOrder] = useState(null);

  // Poll for latest active order
  useEffect(() => {
    if (!currentUser) return;
    const fetchLatestOrder = async () => {
      try {
        const token = localStorage.getItem('biteswift_token');
        if (!token) return;
        const res = await fetch('/api/orders/latest', {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        if (res.ok) {
          const data = await res.json();
          setActiveOrder(data);
        } else {
          setActiveOrder(null);
        }
      } catch (err) {
        console.warn('Order poll failed:', err);
      }
    };

    fetchLatestOrder();
    const interval = setInterval(fetchLatestOrder, 5000);
    return () => clearInterval(interval);
  }, [currentUser]);

  // Route guarding & fetching current user session
  useEffect(() => {
    const session = localStorage.getItem('biteswift_logged_in_user');
    if (!session) {
      navigate('/login');
      return;
    }

    try {
      const parsedUser = JSON.parse(session);
      // Double check role
      if (parsedUser.role.toLowerCase() !== 'customer') {
        navigate('/login');
        return;
      }
      setCurrentUser(parsedUser);
    } catch (e) {
      localStorage.removeItem('biteswift_logged_in_user');
      navigate('/login');
      return;
    }

    // Fetch restaurants from FastAPI
    const fetchRestaurants = async () => {
      setIsDataLoading(true);
      try {
        const res = await fetch('/api/restaurants');
        if (res.ok) {
          const data = await res.json();
          const formatted = data.map(item => ({
            id: item.id.toString(),
            name: item.name,
            cuisine: item.cuisine,
            image: item.image,
            rating: item.rating.toString(),
            deliveryTime: item.deliveryTime || item.delivery_time,
            offer: item.offer
          }));
          setRestaurants(formatted);
        } else {
          throw new Error('Non-200 response');
        }
      } catch (err) {
        console.warn('FastAPI fetch restaurants failed, loading fallback local dataset:', err.message);
        setRestaurants(mockRestaurants);
      } finally {
        setIsDataLoading(false);
      }
    };

    fetchRestaurants();
  }, [navigate]);

  // Handle Logout
  const handleLogout = () => {
    localStorage.removeItem('biteswift_logged_in_user');
    navigate('/');
  };

  const handleOrderItem = (item) => {
    const cartItem = {
      id: item.id,
      name: item.name,
      price: item.price,
      image: item.image,
    };
    addToCart(cartItem, item.restaurant);
  };

  const handleReorder = (order) => {
    order.itemsList.forEach((item) => {
      addToCart(item, order.restaurant);
    });
    setIsCartOpen(true);
  };

  if (!currentUser) {
    return (
      <div className="min-h-screen bg-brand-cream flex items-center justify-center">
        <div className="text-center space-y-4">
          <div className="w-12 h-12 border-4 border-brand-primary border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-brand-dark/60 text-xs font-semibold">Authorizing session...</p>
        </div>
      </div>
    );
  }

  // Mock static dashboard data
  const mockStats = [
    { label: 'Active Orders', value: '1 Order', icon: Clock, color: 'text-brand-primary bg-brand-primary/5 border-brand-primary/10' },
    { label: 'BitePoints', value: '480 pts', icon: Award, color: 'text-amber-500 bg-amber-50 border-amber-500/10' },
    { label: 'Favorites', value: '8 Items', icon: Heart, color: 'text-rose-500 bg-rose-50 border-rose-500/10' },
    { label: 'Delivery Address', value: 'Home (Default)', icon: MapPin, color: 'text-indigo-500 bg-indigo-50 border-indigo-500/10' }
  ];

  const mockPastOrders = [
    {
      id: 'ORD-9831',
      restaurant: 'Toscana Pizzeria',
      itemsList: [
        { id: 'm1_1', name: 'Truffle Mushroom Pizza', price: '$18.99', image: 'https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&q=80&w=200' },
        { id: 'm1_3', name: 'Garlic Focaccia', price: '$8.00', image: 'https://images.unsplash.com/photo-1579751001597-209ef54a11ba?auto=format&fit=crop&q=80&w=200' }
      ],
      items: '1x Truffle Mushroom Pizza, 1x Garlic Focaccia',
      price: '$28.50',
      date: 'Yesterday, 8:15 PM',
      status: 'Delivered'
    },
    {
      id: 'ORD-9742',
      restaurant: 'Zen Sushi Lounge',
      itemsList: [
        { id: 'm2_2', name: 'Spicy Tuna Deluxe', price: '$14.00', image: 'https://images.unsplash.com/photo-1582450871972-ab5ca641643d?auto=format&fit=crop&q=80&w=200' }
      ],
      items: '2x Spicy Tuna Roll, 1x Edamame Platter',
      price: '$34.20',
      date: 'May 18, 2026',
      status: 'Delivered'
    },
    {
      id: 'ORD-9610',
      restaurant: 'The Green Garden',
      itemsList: [
        { id: 'm4_1', name: 'Avocado Quinoa Bowl', price: '$14.50', image: 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&q=80&w=200' }
      ],
      items: '1x Avocado Quinoa Bowl, 1x Fresh Ginger Juice',
      price: '$19.00',
      date: 'May 14, 2026',
      status: 'Delivered'
    }
  ];

  const mockReorderItems = [
    {
      id: 'm1_1',
      name: 'Truffle Mushroom Pizza',
      restaurant: 'Toscana Pizzeria',
      price: '$18.99',
      rating: '4.9',
      time: '20-25 mins',
      image: 'https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&q=80&w=200'
    },
    {
      id: 'm3_1',
      name: 'Double Wagyu Smash',
      restaurant: 'Gourmet Patty Co.',
      price: '$15.50',
      rating: '4.8',
      time: '15-20 mins',
      image: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&q=80&w=200'
    },
    {
      id: 'm2_1',
      name: 'Dragon Roll',
      restaurant: 'Zen Sushi Lounge',
      price: '$16.50',
      rating: '4.8',
      time: '25-30 mins',
      image: 'https://images.unsplash.com/photo-1579871494447-9811cf80d66c?auto=format&fit=crop&q=80&w=200'
    }
  ];

  const mockRestaurants = [
    {
      name: 'Toscana Pizzeria',
      cuisine: 'Italian • Pizza',
      image: 'https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&q=80&w=600',
      rating: '4.9',
      deliveryTime: '20-25 mins',
      offer: 'Free Delivery'
    },
    {
      name: 'Zen Sushi Lounge',
      cuisine: 'Japanese • Sushi',
      image: 'https://images.unsplash.com/photo-1579871494447-9811cf80d66c?auto=format&fit=crop&q=80&w=600',
      rating: '4.8',
      deliveryTime: '25-30 mins',
      offer: '20% OFF Orders'
    },
    {
      name: 'Gourmet Patty Co.',
      cuisine: 'American • Burgers',
      image: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&q=80&w=600',
      rating: '4.7',
      deliveryTime: '15-20 mins',
      offer: 'Buy 1 Get 1 Free'
    },
    {
      name: 'The Green Garden',
      cuisine: 'Healthy • Bowls',
      image: 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&q=80&w=600',
      rating: '4.6',
      deliveryTime: '15-22 mins',
      offer: '10% OFF'
    },
    {
      name: 'Le Parisien Bistro',
      cuisine: 'French • Pastries',
      image: 'https://images.unsplash.com/photo-1509042239860-f550ce710b93?auto=format&fit=crop&q=80&w=600',
      rating: '4.8',
      deliveryTime: '10-15 mins',
      offer: 'Free Pastry'
    },
    {
      name: 'Le Spice Taj',
      cuisine: 'Indian • Indian',
      image: 'https://images.unsplash.com/photo-1585938338392-50a59970d2ee?auto=format&fit=crop&q=80&w=600',
      rating: '4.9',
      deliveryTime: '30-35 mins',
      offer: 'Free Delivery'
    }
  ];

  return (
    <div className="min-h-screen bg-brand-cream selection:bg-brand-primary selection:text-white font-sans">
      
      {/* HEADER NAVBAR */}
      <header className="sticky top-0 z-30 bg-white/80 backdrop-blur-xl border-b border-brand-dark/5 px-6 sm:px-12 py-4 flex items-center justify-between">
        <Link to="/" className="flex items-center space-x-2 cursor-pointer group">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-brand-primary to-brand-secondary flex items-center justify-center shadow-lg group-hover:scale-105 transition-transform">
            <ShoppingBag className="text-white w-4.5 h-4.5" />
          </div>
          <span className="text-lg font-extrabold text-brand-dark">
            Bite<span className="text-brand-primary">Swift</span>
          </span>
        </Link>

        <div className="flex items-center space-x-4">
          <span className="hidden sm:inline-block text-xs font-semibold text-brand-dark/60 bg-brand-dark/5 px-3 py-1.5 rounded-full">
            👤 Customer Portal
          </span>
          <button 
            onClick={() => setIsCartOpen(true)}
            className="flex items-center space-x-2 bg-brand-dark hover:bg-brand-primary text-white text-xs font-bold px-4 py-2.5 rounded-xl cursor-pointer shadow-md hover:shadow-brand-primary/10 transition-all relative"
          >
            <ShoppingBag className="w-4.5 h-4.5" />
            <span className="hidden sm:inline-block">View Cart</span>
            {cartCount > 0 && (
              <span className="absolute top-[-5px] right-[-5px] bg-brand-primary text-white text-[9px] font-extrabold w-5 h-5 rounded-full flex items-center justify-center border-2 border-white animate-scaleUp">
                {cartCount}
              </span>
            )}
          </button>
          <button 
            onClick={handleLogout}
            className="flex items-center space-x-2 bg-brand-dark text-white hover:bg-brand-primary transition-all duration-300 text-xs font-bold px-4 py-2.5 rounded-xl cursor-pointer shadow-md hover:shadow-brand-primary/10"
          >
            <LogOut className="w-4 h-4" />
            <span>Sign Out</span>
          </button>
        </div>
      </header>

      {/* DASHBOARD CONTENT CONTAINER */}
      <main className="max-w-7xl mx-auto px-6 sm:px-12 py-10 space-y-10">
        
        {/* WELCOME BANNER */}
        <section className="relative overflow-hidden bg-brand-dark text-white rounded-3xl p-8 sm:p-10 shadow-premium flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="absolute top-[-50%] right-[-10%] w-96 h-96 bg-brand-primary/10 rounded-full blur-[100px] pointer-events-none" />
          <div className="space-y-3 relative z-10 max-w-xl">
            <div className="flex items-center space-x-2 text-brand-primary">
              <Sparkles className="w-4.5 h-4.5 fill-brand-primary animate-pulse" />
              <span className="text-[10px] uppercase font-extrabold tracking-widest text-brand-secondary">BiteSwift Member Perks Active</span>
            </div>
            <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
              Browse Local Flavors
            </h1>
            <p className="text-white/60 text-xs sm:text-sm leading-relaxed">
              Hello, <span className="text-white font-bold">{currentUser.fullName}</span>! Ready to order something delicious? Try checking out the new woodfired pizza arrivals nearby.
            </p>
          </div>
          <div className="flex items-center space-x-2 bg-white/10 backdrop-blur-xl border border-white/15 px-5 py-4 rounded-2xl relative z-10 select-none">
            <Award className="text-brand-secondary w-8 h-8 shrink-0" />
            <div>
              <p className="text-[10px] text-white/50 uppercase font-extrabold tracking-wide">Premium Loyalty Level</p>
              <p className="text-xs font-bold text-white">Gold Gourmet Status</p>
            </div>
          </div>
        </section>

        {/* METRICS STATS GRID */}
        <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {mockStats.map((stat, idx) => {
            const Icon = stat.icon;
            return (
              <div 
                key={idx}
                className="bg-white border border-brand-dark/5 p-5 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-sm hover:shadow-md transition-shadow"
              >
                <div className="space-y-1">
                  <p className="text-brand-dark/40 text-[10px] uppercase font-extrabold tracking-wide">{stat.label}</p>
                  <p className="text-base font-bold text-brand-dark">{stat.value}</p>
                </div>
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 border ${stat.color}`}>
                  <Icon className="w-5 h-5" />
                </div>
              </div>
            );
          })}
        </section>

        {/* FEATURED RESTAURANTS GRID */}
        <section className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-xl font-extrabold text-brand-dark">Featured Restaurants</h2>
              <p className="text-xs text-brand-dark/50">Gourmet kitchens delivered right to your home</p>
            </div>
            
            {/* Cuisine Filter Tabs */}
            <div className="flex items-center space-x-2 overflow-x-auto pb-1 scrollbar-none">
              {['All', 'Pizza', 'Sushi', 'Burgers', 'Healthy', 'French', 'Indian'].map((tab) => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab.toLowerCase())}
                  className={`px-4 py-2 rounded-xl text-xs font-bold transition-all border shrink-0 cursor-pointer ${
                    (activeTab === tab.toLowerCase() || (tab === 'All' && activeTab === 'all'))
                      ? 'bg-brand-primary text-white border-brand-primary shadow-md shadow-brand-primary/10'
                      : 'bg-white text-brand-dark/65 border-brand-dark/5 hover:bg-brand-dark/5'
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {restaurants
              .filter(rest => {
                if (activeTab === 'all') return true;
                return rest.cuisine.toLowerCase().includes(activeTab);
              })
              .map((restaurant, idx) => (
                <RestaurantCard 
                  key={idx}
                  {...restaurant}
                  onViewMenu={() => navigate(`/restaurant/${restaurant.id}`)}
                />
              ))}
          </div>
        </section>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* LEFT 2 COLUMNS: ACTIVE ORDER & REORDER SUGGESTIONS */}
          <div className="lg:col-span-2 space-y-8">
            
            {/* ACTIVE ORDER PROGRESS SECTION */}
            {activeOrder ? (
              <div className="bg-white border border-brand-dark/5 rounded-3xl p-6 shadow-sm space-y-6">
                <div className="flex items-center justify-between border-b border-brand-dark/5 pb-4">
                  <div>
                    <h3 className="text-base font-bold text-brand-dark flex items-center space-x-2">
                      {['Pending', 'Preparing', 'Ready for Courier'].includes(activeOrder.status) && (
                        <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-ping inline-block" />
                      )}
                      <span>{activeOrder.status === 'Delivered' ? 'Order Delivered' : 'Active Order Progress'}</span>
                    </h3>
                    <p className="text-[10px] text-brand-dark/45 mt-0.5">Order ID: ORD-{activeOrder.id} • From {activeOrder.restaurant_name}</p>
                  </div>
                  <span className={`text-[10px] font-bold px-2.5 py-1 rounded-full border ${activeOrder.status === 'Delivered' ? 'text-emerald-600 bg-emerald-50 border-emerald-500/10' : 'text-brand-primary bg-brand-primary/5 border-brand-primary/10'}`}>
                    Status: {activeOrder.status}
                  </span>
                </div>

                {/* Order Stepper */}
                <div className="grid grid-cols-3 gap-2 relative">
                  {/* Connector line */}
                  <div className="absolute top-4 left-[15%] right-[15%] h-1 bg-gray-100 -z-1" />
                  <div className={`absolute top-4 left-[15%] h-1 bg-brand-primary -z-1 transition-all duration-500 ${
                    activeOrder.status === 'Pending' ? 'w-[0%]' :
                    activeOrder.status === 'Preparing' ? 'w-[50%]' :
                    (activeOrder.status === 'Ready for Courier' || activeOrder.status === 'Delivered') ? 'w-[100%]' : 'w-0'
                  }`} />

                  <div className="text-center space-y-2 relative z-10">
                    <div className={`w-9 h-9 rounded-full flex items-center justify-center mx-auto shadow-md ring-4 ${
                      ['Pending', 'Preparing', 'Ready for Courier', 'Delivered'].includes(activeOrder.status) 
                        ? 'bg-brand-primary text-white ring-brand-primary/10' 
                        : 'bg-gray-100 text-brand-dark/30 ring-transparent'
                    }`}>
                      <CheckCircle2 className="w-4.5 h-4.5" />
                    </div>
                    <div>
                      <p className={`text-xs font-bold ${['Pending', 'Preparing', 'Ready for Courier', 'Delivered'].includes(activeOrder.status) ? 'text-brand-dark' : 'text-brand-dark/40'}`}>Confirmed</p>
                      <p className="text-[9px] text-brand-dark/40">{activeOrder.created_at}</p>
                    </div>
                  </div>

                  <div className="text-center space-y-2 relative z-10">
                    <div className={`w-9 h-9 rounded-full flex items-center justify-center mx-auto shadow-md ring-4 ${
                      ['Preparing', 'Ready for Courier', 'Delivered'].includes(activeOrder.status)
                        ? 'bg-brand-primary text-white ring-brand-primary/15'
                        : 'bg-gray-100 text-brand-dark/30 ring-transparent'
                    } ${activeOrder.status === 'Preparing' ? 'animate-pulse' : ''}`}>
                      <TrendingUp className="w-4.5 h-4.5" />
                    </div>
                    <div>
                      <p className={`text-xs font-bold ${['Preparing', 'Ready for Courier', 'Delivered'].includes(activeOrder.status) ? 'text-brand-primary' : 'text-brand-dark/40'}`}>In Kitchen</p>
                      <p className="text-[9px] text-brand-dark/40">Preparing</p>
                    </div>
                  </div>

                  <div className="text-center space-y-2 relative z-10">
                    <div className={`w-9 h-9 rounded-full flex items-center justify-center mx-auto shadow-md ring-4 ${
                      ['Ready for Courier', 'Delivered'].includes(activeOrder.status)
                        ? 'bg-brand-primary text-white ring-brand-primary/15'
                        : 'bg-gray-100 text-brand-dark/30 ring-transparent'
                    } ${activeOrder.status === 'Ready for Courier' ? 'animate-pulse' : ''}`}>
                      <MapPin className="w-4.5 h-4.5" />
                    </div>
                    <div>
                      <p className={`text-xs font-bold ${['Ready for Courier', 'Delivered'].includes(activeOrder.status) ? 'text-brand-dark' : 'text-brand-dark/40'}`}>
                        {activeOrder.status === 'Delivered' ? 'Delivered' : 'On the Way'}
                      </p>
                      <p className="text-[9px] text-brand-dark/30">{activeOrder.status === 'Delivered' ? 'Complete' : 'Pending'}</p>
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <div className="bg-white border border-brand-dark/5 rounded-3xl p-6 shadow-sm flex flex-col items-center justify-center text-center space-y-4 py-12">
                <div className="w-16 h-16 bg-brand-dark/5 text-brand-dark/30 rounded-full flex items-center justify-center">
                  <Clock className="w-8 h-8" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-brand-dark">No Active Orders</h3>
                  <p className="text-[10px] text-brand-dark/45 mt-1">When you place an order, its live status will appear here.</p>
                </div>
              </div>
            )}

            {/* QUICK SEARCH & REORDER CAROUSEL */}
            <div className="space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h3 className="text-lg font-bold text-brand-dark">Curated Recipes Just For You</h3>
                  <p className="text-xs text-brand-dark/50">Top-rated selections curated based on your preferences</p>
                </div>
                
                {/* Mini Search input */}
                <div className="flex items-center px-3.5 py-2 bg-white border border-brand-dark/10 rounded-xl text-brand-dark focus-within:border-brand-primary transition-all">
                  <Search className="text-brand-dark/30 w-3.5 h-3.5 mr-2" />
                  <input 
                    type="text" 
                    placeholder="Search menu..." 
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="bg-transparent outline-none text-xs font-medium placeholder:text-brand-dark/30 w-32 focus:w-44 transition-all"
                  />
                </div>
              </div>

              {/* Items Card List */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {mockReorderItems
                  .filter(item => item.name.toLowerCase().includes(searchQuery.toLowerCase()))
                  .map((item, idx) => (
                    <div 
                      key={idx}
                      className="bg-white border border-brand-dark/5 rounded-2xl overflow-hidden shadow-sm hover:shadow-card-hover group"
                    >
                      <div className="h-32 bg-gray-100 relative overflow-hidden">
                        <img 
                          src={item.image} 
                          alt={item.name} 
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        />
                        <div className="absolute top-2.5 right-2.5 bg-white/90 backdrop-blur-md px-2 py-0.5 rounded-full text-[9px] font-bold text-brand-dark">
                          ⭐ {item.rating}
                        </div>
                      </div>
                      <div className="p-4 space-y-3">
                        <div>
                          <p className="text-[10px] text-brand-dark/40 font-semibold">{item.restaurant}</p>
                          <h4 className="text-xs font-bold text-brand-dark truncate">{item.name}</h4>
                        </div>
                        <div className="flex items-center justify-between pt-1 border-t border-brand-dark/5">
                          <span className="text-xs font-extrabold text-brand-primary">{item.price}</span>
                          <button 
                            onClick={() => handleOrderItem(item)}
                            className="flex items-center space-x-1 text-[10px] font-bold bg-brand-dark text-white hover:bg-brand-primary px-2.5 py-1.5 rounded-lg transition-colors cursor-pointer"
                          >
                            <span>Order</span>
                            <ArrowRight className="w-3 h-3" />
                          </button>
                        </div>
                      </div>
                    </div>
                ))}
              </div>
            </div>

          </div>

          {/* RIGHT COLUMN: RECENT ORDER HISTORY SKELETON */}
          <div className="space-y-6">
            <div className="bg-white border border-brand-dark/5 rounded-3xl p-6 shadow-sm space-y-6">
              <div className="flex items-center justify-between border-b border-brand-dark/5 pb-4">
                <h3 className="text-base font-bold text-brand-dark">Order History</h3>
                <Link to="/" className="text-[10px] font-bold text-brand-primary hover:underline flex items-center space-x-0.5">
                  <span>View All</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </Link>
              </div>

              {/* Order items */}
              <div className="space-y-4">
                {mockPastOrders.map((ord, idx) => (
                  <div 
                    key={idx}
                    className="p-3.5 bg-brand-cream/50 rounded-2xl border border-brand-dark/5 hover:border-brand-primary/10 transition-colors space-y-3"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h4 className="text-xs font-bold text-brand-dark">{ord.restaurant}</h4>
                        <p className="text-[9px] text-brand-dark/40">{ord.date}</p>
                      </div>
                      <span className="text-[9px] font-extrabold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-500/10">
                        {ord.status}
                      </span>
                    </div>

                    <p className="text-[10px] text-brand-dark/60 leading-relaxed truncate">
                      {ord.items}
                    </p>

                    <div className="flex items-center justify-between pt-2 border-t border-brand-dark/5">
                      <span className="text-[10px] font-extrabold text-brand-dark">{ord.price}</span>
                      <button 
                        onClick={() => handleReorder(ord)}
                        className="text-[9px] font-bold text-brand-primary bg-brand-primary/5 hover:bg-brand-primary hover:text-white px-2.5 py-1.5 rounded-lg border border-brand-primary/10 transition-all cursor-pointer"
                      >
                        Reorder Dishes
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* PROMOTIONAL CTA BANNER */}
            <div className="bg-gradient-to-tr from-brand-secondary to-brand-primary rounded-3xl p-6 text-white space-y-4 shadow-lg shadow-brand-primary/10 relative overflow-hidden select-none">
              <div className="absolute top-[-30%] right-[-20%] w-48 h-48 bg-white/10 rounded-full blur-2xl" />
              <div className="space-y-2">
                <span className="text-[9px] font-extrabold tracking-wider uppercase bg-white/20 px-2 py-0.5 rounded">Special Promo</span>
                <h4 className="text-sm font-extrabold leading-snug">Invite friends & get $15 credit instantly!</h4>
                <p className="text-[10px] text-white/80 leading-relaxed font-light">Share your custom referral code and claim free delivery vouchers on matching restaurants.</p>
              </div>
              <button className="w-full py-2.5 bg-white text-brand-primary font-bold text-xs rounded-xl shadow hover:bg-brand-cream transition-colors cursor-pointer">
                Generate Referral Link
              </button>
            </div>

          </div>

        </div>

      </main>

      {/* GLOBAL CART SLIDE DRAWER PANEL */}
      <CartDrawer />

    </div>
  );
}
