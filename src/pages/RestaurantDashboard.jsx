import React, { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { 
  ShoppingBag, 
  LogOut, 
  TrendingUp, 
  DollarSign, 
  Clock, 
  ChefHat, 
  Check, 
  ChevronRight, 
  AlertCircle,
  Truck,
  Plus,
  Utensils,
  Edit2,
  Trash2
} from 'lucide-react';

export default function RestaurantDashboard() {
  const navigate = useNavigate();
  const [currentUser, setCurrentUser] = useState(null);
  const [activeTab, setActiveTab] = useState('orders');
  
  // Live orders state
  const [activeOrders, setActiveOrders] = useState([]);
  const [menuItems, setMenuItems] = useState([]);
  const [restaurantId, setRestaurantId] = useState(null);
  
  // Form state for Menu Manager
  const [isEditing, setIsEditing] = useState(false);
  const [currentMenuItem, setCurrentMenuItem] = useState({ id: '', name: '', price: '', category: '', description: '', image: '' });
  
  // Poll for live orders
  useEffect(() => {
    if (!currentUser) return;
    const fetchOrders = async () => {
      try {
        const token = localStorage.getItem('biteswift_token');
        if (!token) return;
        const res = await fetch('/api/restaurant/orders', {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        if (res.ok) {
          const data = await res.json();
          const mappedOrders = data.map(o => ({
            id: `ORD-${o.id}`,
            backendId: o.id,
            customer: 'BiteSwift Customer',
            items: o.items.map(i => `${i.quantity}x ${i.name}`).join(', '),
            price: `$${parseFloat(o.total_amount).toFixed(2)}`,
            time: o.created_at,
            status: o.status
          }));
          setActiveOrders(mappedOrders.filter(o => o.status !== 'Delivered' && o.status !== 'Rejected'));
        }
      } catch (err) {
        console.warn('Orders poll failed:', err);
      }
    };
    
    fetchOrders();
    const intervalId = setInterval(fetchOrders, 5000);
    return () => clearInterval(intervalId);
  }, [currentUser]);

  // Fetch Menu Items (once or when tab switches)
  useEffect(() => {
    if (!currentUser || activeTab !== 'menu') return;
    const fetchMenu = async () => {
      try {
        const token = localStorage.getItem('biteswift_token');
        const resRests = await fetch('/api/restaurants');
        if (resRests.ok) {
          const rests = await resRests.json();
          let myRest = rests.find(r => r.name === currentUser.fullName);
          if (!myRest && currentUser.email === "restaurant@biteswift.com") myRest = rests.find(r => r.id === 1);
          if (!myRest) myRest = rests[0];

          if (myRest) {
            setRestaurantId(myRest.id);
            const resMenu = await fetch(`/api/restaurants/${myRest.id}/menu`);
            if (resMenu.ok) {
              setMenuItems(await resMenu.json());
            }
          }
        }
      } catch (err) {
        console.warn('Menu fetch failed:', err);
      }
    };
    fetchMenu();
  }, [currentUser, activeTab]);

  // Route Guarding & session fetching
  useEffect(() => {
    const session = localStorage.getItem('biteswift_logged_in_user');
    if (!session) {
      navigate('/login');
      return;
    }

    try {
      const parsedUser = JSON.parse(session);
      // Double check role
      if (parsedUser.role.toLowerCase() !== 'restaurant') {
        navigate('/login');
        return;
      }
      setCurrentUser(parsedUser);
    } catch (e) {
      localStorage.removeItem('biteswift_logged_in_user');
      navigate('/login');
    }
  }, [navigate]);

  // Handle Order Status Transitions
  const handleUpdateStatus = async (orderId, backendId, newStatus) => {
    setActiveOrders(prevOrders => 
      prevOrders.map(order => 
        order.id === orderId ? { ...order, status: newStatus } : order
      )
    );
    try {
      const token = localStorage.getItem('biteswift_token');
      await fetch(`/api/orders/${backendId}/status`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ status: newStatus })
      });
    } catch (err) {
      console.warn('Failed to update status', err);
    }
  };

  // Dispatch Courier (clears order from active list)
  const handleDispatchOrder = async (orderId, backendId) => {
    setActiveOrders(prevOrders => prevOrders.filter(order => order.id !== orderId));
    try {
      const token = localStorage.getItem('biteswift_token');
      await fetch(`/api/orders/${backendId}/status`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ status: 'Delivered' })
      });
    } catch (err) {
      console.warn('Failed to dispatch status', err);
    }
  };

  // Menu Manager Handlers
  const handleMenuSubmit = async (e) => {
    e.preventDefault();
    const token = localStorage.getItem('biteswift_token');
    
    if (!isEditing) {
      try {
        const res = await fetch(`/api/restaurants/${restaurantId}/menu`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
          body: JSON.stringify({
            name: currentMenuItem.name,
            price: parseFloat(currentMenuItem.price.replace('$', '')),
            category: currentMenuItem.category,
            description: currentMenuItem.description,
            image: currentMenuItem.image
          })
        });
        if (res.ok) {
          const newItem = await res.json();
          setMenuItems(prev => [...prev, newItem]);
          setCurrentMenuItem({ id: '', name: '', price: '', category: '', description: '', image: '' });
        }
      } catch (err) { console.warn('Menu create failed', err); }
    } else {
      try {
        const res = await fetch(`/api/menu/${currentMenuItem.id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
          body: JSON.stringify({
            name: currentMenuItem.name,
            price: parseFloat(currentMenuItem.price.toString().replace('$', '')),
            category: currentMenuItem.category,
            description: currentMenuItem.description,
            image: currentMenuItem.image
          })
        });
        if (res.ok) {
          const updatedItem = await res.json();
          setMenuItems(prev => prev.map(i => i.id === updatedItem.id ? updatedItem : i));
          setCurrentMenuItem({ id: '', name: '', price: '', category: '', description: '', image: '' });
          setIsEditing(false);
        }
      } catch (err) { console.warn('Menu update failed', err); }
    }
  };

  const handleDeleteMenu = async (id) => {
    const token = localStorage.getItem('biteswift_token');
    try {
      const res = await fetch(`/api/menu/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        setMenuItems(prev => prev.filter(i => i.id !== id));
      }
    } catch (err) { console.warn('Menu delete failed', err); }
  };

  // Handle Logout
  const handleLogout = () => {
    localStorage.removeItem('biteswift_logged_in_user');
    navigate('/');
  };

  if (!currentUser) {
    return (
      <div className="min-h-screen bg-brand-dark flex items-center justify-center">
        <div className="text-center space-y-4">
          <div className="w-12 h-12 border-4 border-brand-primary border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-white/60 text-xs font-semibold">Authorizing merchant session...</p>
        </div>
      </div>
    );
  }

  // Dashboard calculations
  const pendingCount = activeOrders.filter(o => o.status === 'Pending').length;
  const preparingCount = activeOrders.filter(o => o.status === 'Preparing').length;
  const readyCount = activeOrders.filter(o => o.status === 'Ready for Courier').length;

  const mockAnalytics = [
    { label: 'Today\'s Gross Revenue', value: '$1,482.00', change: '+12.4%', icon: DollarSign, color: 'text-emerald-400 bg-emerald-500/10' },
    { label: 'Active Tickets', value: `${activeOrders.length} tickets`, change: 'Live Queue', icon: Clock, color: 'text-brand-primary bg-brand-primary/10' },
    { label: 'Fulfilled Today', value: '42 orders', change: '+8.5%', icon: ChefHat, color: 'text-amber-400 bg-amber-500/10' },
    { label: 'Average Prep Time', value: '14.5 mins', change: '-1.2 min', icon: TrendingUp, color: 'text-indigo-400 bg-indigo-500/10' }
  ];

  return (
    <div className="min-h-screen bg-brand-dark text-white selection:bg-brand-primary selection:text-white font-sans">
      
      {/* HEADER NAVBAR */}
      <header className="sticky top-0 z-30 bg-brand-dark/95 backdrop-blur-xl border-b border-white/5 px-6 sm:px-12 py-4 flex items-center justify-between">
        <Link to="/" className="flex items-center space-x-2 cursor-pointer group">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-brand-primary to-brand-secondary flex items-center justify-center shadow-lg group-hover:scale-105 transition-transform">
            <ShoppingBag className="text-white w-4.5 h-4.5" />
          </div>
          <span className="text-lg font-extrabold text-white">
            Bite<span className="text-brand-primary">Swift</span>
          </span>
        </Link>

        <div className="flex items-center space-x-4">
          <span className="hidden sm:inline-block text-xs font-semibold text-brand-primary bg-brand-primary/10 border border-brand-primary/20 px-3 py-1.5 rounded-full">
            🏪 Merchant Portal
          </span>
          <button 
            onClick={handleLogout}
            className="flex items-center space-x-2 bg-white/10 hover:bg-brand-primary text-white transition-all duration-300 text-xs font-bold px-4 py-2.5 rounded-xl cursor-pointer border border-white/5 shadow-md hover:border-brand-primary/10"
          >
            <LogOut className="w-4 h-4" />
            <span>Sign Out</span>
          </button>
        </div>
      </header>

      {/* MAIN CONTAINER */}
      <main className="max-w-7xl mx-auto px-6 sm:px-12 py-10 space-y-10">
        
        {/* TABS HEADER */}
        <div className="flex items-center space-x-2 border-b border-white/10 pb-4">
          <button 
            onClick={() => setActiveTab('orders')}
            className={`flex items-center space-x-2 px-5 py-2.5 rounded-xl text-sm font-bold transition-all cursor-pointer ${
              activeTab === 'orders' 
                ? 'bg-brand-primary text-white shadow-lg shadow-brand-primary/20' 
                : 'text-white/60 hover:bg-white/5'
            }`}
          >
            <Clock className="w-4 h-4" />
            <span>Live Orders</span>
          </button>
          <button 
            onClick={() => setActiveTab('menu')}
            className={`flex items-center space-x-2 px-5 py-2.5 rounded-xl text-sm font-bold transition-all cursor-pointer ${
              activeTab === 'menu' 
                ? 'bg-brand-primary text-white shadow-lg shadow-brand-primary/20' 
                : 'text-white/60 hover:bg-white/5'
            }`}
          >
            <Utensils className="w-4 h-4" />
            <span>Menu Manager</span>
          </button>
        </div>

        {/* WELCOME BANNER */}
        <section className="relative overflow-hidden bg-brand-dark-light border border-white/5 rounded-3xl p-8 sm:p-10 shadow-premium flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="absolute top-[-50%] right-[-10%] w-96 h-96 bg-brand-primary/5 rounded-full blur-[100px] pointer-events-none" />
          <div className="space-y-3 relative z-10 max-w-xl">
            <div className="flex items-center space-x-2 text-brand-primary">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              <span className="text-[10px] uppercase font-extrabold tracking-widest text-brand-secondary">BiteSwift Live Operations Console</span>
            </div>
            <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
              Manage Your Business
            </h1>
            <p className="text-white/60 text-xs sm:text-sm leading-relaxed">
              Welcome back, <span className="text-white font-bold">{currentUser.fullName}</span>! All dispatch channels are operational.
            </p>
          </div>
          
          <div className="bg-white/5 border border-white/10 px-5 py-4 rounded-2xl relative z-10 select-none">
            <p className="text-[10px] text-white/40 uppercase font-extrabold tracking-wide">Terminal Status</p>
            <p className="text-xs font-bold text-emerald-400 flex items-center space-x-1.5 mt-0.5">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 inline-block" />
              <span>Receiving Live Orders</span>
            </p>
          </div>
        </section>

        {/* METRICS / ANALYTICS PANEL */}
        <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {mockAnalytics.map((metric, idx) => {
            const Icon = metric.icon;
            return (
              <div 
                key={idx}
                className="bg-brand-dark-light border border-white/5 p-5 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-sm"
              >
                <div className="space-y-1">
                  <p className="text-white/40 text-[10px] uppercase font-extrabold tracking-wide leading-none">{metric.label}</p>
                  <p className="text-xl font-extrabold text-white pt-1">{metric.value}</p>
                  <span className={`text-[9px] font-bold ${metric.change.startsWith('+') || metric.change.startsWith('Live') ? 'text-emerald-400' : 'text-brand-primary'}`}>
                    {metric.change}
                  </span>
                </div>
                <div className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 border border-white/5 ${metric.color}`}>
                  <Icon className="w-5 h-5" />
                </div>
              </div>
            );
          })}
        </section>

        {activeTab === 'orders' ? (
        <>
        {/* ORDER QUEUE BOARD */}
        <section className="space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-bold text-white">Active Order Intake Board</h2>
              <p className="text-xs text-white/50">Accept new tickets, update status, or dispatch drivers in real-time</p>
            </div>
            
            <div className="flex items-center space-x-2 text-[10px] font-bold bg-white/5 border border-white/15 px-3 py-1.5 rounded-lg select-none">
              <span className="px-2 py-0.5 rounded bg-brand-primary/20 text-brand-primary border border-brand-primary/20">Pending: {pendingCount}</span>
              <span className="px-2 py-0.5 rounded bg-amber-500/20 text-amber-400 border border-amber-500/20">Preparing: {preparingCount}</span>
              <span className="px-2 py-0.5 rounded bg-indigo-500/20 text-indigo-400 border border-indigo-500/20">Ready: {readyCount}</span>
            </div>
          </div>

          {activeOrders.length === 0 ? (
            /* Empty Queue State */
            <div className="bg-brand-dark-light border border-white/5 border-dashed rounded-3xl p-12 text-center space-y-4">
              <AlertCircle className="w-12 h-12 text-brand-primary/40 mx-auto" />
              <div className="space-y-1">
                <h3 className="text-base font-bold text-white">No active orders in queue</h3>
                <p className="text-xs text-white/40">When customers place orders, they will show up here immediately.</p>
              </div>
            </div>
          ) : (
            /* Order Tickets Queue Grid */
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {activeOrders.map((order) => (
                <div 
                  key={order.id}
                  className={`bg-brand-dark-light border rounded-3xl p-6 flex flex-col justify-between space-y-6 shadow-md transition-all duration-300 ${
                    order.status === 'Pending' ? 'border-brand-primary/30 ring-1 ring-brand-primary/20' : 'border-white/5'
                  }`}
                >
                  {/* Order header */}
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-extrabold text-brand-primary bg-brand-primary/5 px-2.5 py-1 rounded-lg border border-brand-primary/10">
                        {order.id}
                      </span>
                      <span className="text-[10px] text-white/40 font-medium">
                        {order.time}
                      </span>
                    </div>

                    <div className="pt-2">
                      <h4 className="text-sm font-bold text-white">{order.customer}</h4>
                      <p className="text-[10px] text-white/50 pt-0.5">Custom items selected:</p>
                    </div>

                    <p className="text-xs text-white/70 leading-relaxed bg-brand-dark/30 p-3 rounded-xl border border-white/5 font-medium">
                      {order.items}
                    </p>
                  </div>

                  {/* Pricing and status action buttons */}
                  <div className="space-y-4 pt-4 border-t border-white/5">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] text-white/40">Total Ticket Value</span>
                      <span className="text-sm font-extrabold text-white">{order.price}</span>
                    </div>

                    {order.status === 'Pending' && (
                      <button 
                        onClick={() => handleUpdateStatus(order.id, order.backendId, 'Preparing')}
                        className="w-full py-3 bg-brand-primary hover:bg-brand-primary-hover text-white text-xs font-bold rounded-xl shadow-lg hover:shadow-brand-primary/15 transition-all flex items-center justify-center space-x-1.5 cursor-pointer"
                      >
                        <ChefHat className="w-4.5 h-4.5" />
                        <span>Accept Order & Start Prep</span>
                      </button>
                    )}

                    {order.status === 'Preparing' && (
                      <button 
                        onClick={() => handleUpdateStatus(order.id, order.backendId, 'Ready for Courier')}
                        className="w-full py-3 bg-amber-500 hover:bg-amber-600 text-white text-xs font-bold rounded-xl shadow-lg hover:shadow-amber-500/15 transition-all flex items-center justify-center space-x-1.5 cursor-pointer"
                      >
                        <Check className="w-4.5 h-4.5" />
                        <span>Mark Dishes as Ready</span>
                      </button>
                    )}

                    {order.status === 'Ready for Courier' && (
                      <button 
                        onClick={() => handleDispatchOrder(order.id, order.backendId)}
                        className="w-full py-3 bg-indigo-500 hover:bg-indigo-600 text-white text-xs font-bold rounded-xl shadow-lg hover:shadow-indigo-500/15 transition-all flex items-center justify-center space-x-1.5 cursor-pointer"
                      >
                        <Truck className="w-4.5 h-4.5 animate-pulse" />
                        <span>Dispatch Courier Dispatcher</span>
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
        </>
        ) : (
        <section className="space-y-6">
          <div>
            <h2 className="text-lg font-bold text-white">Menu Manager</h2>
            <p className="text-xs text-white/50">Add, edit, or remove items from your menu.</p>
          </div>
          <div className="flex flex-col lg:flex-row gap-8">
            
            {/* Menu Form */}
            <div className="w-full lg:w-1/3 bg-brand-dark-light border border-white/5 rounded-3xl p-6 shadow-md h-fit sticky top-24">
              <h3 className="text-base font-bold text-white mb-4">{isEditing ? 'Edit Menu Item' : 'Add New Item'}</h3>
              <form onSubmit={handleMenuSubmit} className="space-y-4">
                <div className="space-y-1.5">
                  <label className="text-xs text-white/70">Item Name</label>
                  <input required value={currentMenuItem.name} onChange={(e) => setCurrentMenuItem({...currentMenuItem, name: e.target.value})} className="w-full bg-brand-dark border border-white/10 rounded-xl px-4 py-2.5 text-xs text-white focus:border-brand-primary outline-none" placeholder="e.g. Classic Burger" />
                </div>
                <div className="flex gap-4">
                  <div className="space-y-1.5 flex-1">
                    <label className="text-xs text-white/70">Price ($)</label>
                    <input required value={currentMenuItem.price} onChange={(e) => setCurrentMenuItem({...currentMenuItem, price: e.target.value})} className="w-full bg-brand-dark border border-white/10 rounded-xl px-4 py-2.5 text-xs text-white focus:border-brand-primary outline-none" placeholder="e.g. 12.50" />
                  </div>
                  <div className="space-y-1.5 flex-1">
                    <label className="text-xs text-white/70">Category</label>
                    <input value={currentMenuItem.category} onChange={(e) => setCurrentMenuItem({...currentMenuItem, category: e.target.value})} className="w-full bg-brand-dark border border-white/10 rounded-xl px-4 py-2.5 text-xs text-white focus:border-brand-primary outline-none" placeholder="e.g. Mains" />
                  </div>
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs text-white/70">Description</label>
                  <textarea value={currentMenuItem.description} onChange={(e) => setCurrentMenuItem({...currentMenuItem, description: e.target.value})} className="w-full bg-brand-dark border border-white/10 rounded-xl px-4 py-2.5 text-xs text-white focus:border-brand-primary outline-none resize-none h-20" placeholder="Describe the item..." />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs text-white/70">Image URL</label>
                  <input value={currentMenuItem.image} onChange={(e) => setCurrentMenuItem({...currentMenuItem, image: e.target.value})} className="w-full bg-brand-dark border border-white/10 rounded-xl px-4 py-2.5 text-xs text-white focus:border-brand-primary outline-none" placeholder="https://..." />
                </div>
                <div className="pt-2 flex gap-2">
                  <button type="submit" className="flex-1 bg-brand-primary hover:bg-brand-primary-hover text-white text-xs font-bold py-3 rounded-xl shadow-lg transition-all cursor-pointer">
                    {isEditing ? 'Save Changes' : 'Add Item'}
                  </button>
                  {isEditing && (
                    <button type="button" onClick={() => { setIsEditing(false); setCurrentMenuItem({ id: '', name: '', price: '', category: '', description: '', image: '' }); }} className="flex-1 bg-white/10 hover:bg-white/20 text-white text-xs font-bold py-3 rounded-xl transition-all cursor-pointer">
                      Cancel
                    </button>
                  )}
                </div>
              </form>
            </div>

            {/* Menu List */}
            <div className="w-full lg:w-2/3 space-y-4">
              {menuItems.length === 0 ? (
                <div className="bg-brand-dark-light border border-white/5 rounded-3xl p-12 text-center text-white/50 text-sm">
                  No menu items found. Add some using the form!
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {menuItems.map(item => (
                    <div key={item.id} className="bg-brand-dark-light border border-white/5 rounded-2xl p-4 flex gap-4 hover:border-white/20 transition-colors shadow-sm">
                      <div className="w-20 h-20 bg-brand-dark rounded-xl overflow-hidden shrink-0">
                        {item.image ? <img src={item.image} alt={item.name} className="w-full h-full object-cover" /> : <div className="w-full h-full bg-brand-dark/50 flex items-center justify-center"><Utensils className="w-8 h-8 text-white/20" /></div>}
                      </div>
                      <div className="flex-1 space-y-2">
                        <div className="flex justify-between items-start">
                          <h4 className="text-sm font-bold text-white leading-tight">{item.name}</h4>
                          <span className="text-brand-primary font-bold text-xs shrink-0 pl-2">
                            {typeof item.price === 'number' ? `$${item.price.toFixed(2)}` : (item.price.toString().startsWith('$') ? item.price : `$${parseFloat(item.price).toFixed(2)}`)}
                          </span>
                        </div>
                        <p className="text-[10px] text-white/40 line-clamp-2">{item.description}</p>
                        <div className="flex gap-2 pt-2">
                          <button onClick={() => { setIsEditing(true); setCurrentMenuItem({ id: item.id, name: item.name, price: item.price, category: item.category || '', description: item.description || '', image: item.image || '' }); }} className="flex items-center space-x-1 px-2.5 py-1.5 bg-brand-dark hover:bg-white/10 text-white text-[10px] font-bold rounded-lg transition-colors cursor-pointer border border-white/5">
                            <Edit2 className="w-3 h-3" />
                            <span>Edit</span>
                          </button>
                          <button onClick={() => handleDeleteMenu(item.id)} className="flex items-center space-x-1 px-2.5 py-1.5 bg-red-500/10 hover:bg-red-500/20 text-red-400 text-[10px] font-bold rounded-lg transition-colors cursor-pointer border border-red-500/10">
                            <Trash2 className="w-3 h-3" />
                            <span>Delete</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
            
          </div>
        </section>
        )}

      </main>

    </div>
  );
}
