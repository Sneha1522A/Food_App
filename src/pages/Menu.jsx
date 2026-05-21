import React, { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import CartDrawer from '../components/CartDrawer';
import { 
  ArrowLeft, 
  ShoppingBag, 
  Star, 
  Clock, 
  Sparkles, 
  Plus, 
  ChevronRight, 
  Info 
} from 'lucide-react';

export default function Menu() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToCart, cartCount, setIsCartOpen } = useCart();
  
  const [restaurant, setRestaurant] = useState(null);
  const [menuItems, setMenuItems] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  // Fallback Local Mock Data in case backend is offline
  const fallbackRestaurants = {
    '1': {
      id: '1',
      name: 'Toscana Pizzeria',
      cuisine: 'Italian • Pizza',
      image: 'https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&q=80&w=600',
      rating: '4.9',
      deliveryTime: '20-25 mins',
      offer: 'Free Delivery',
      menu: [
        { id: 'm1_1', name: 'Truffle Mushroom Pizza', price: '$18.99', description: 'Fresh truffles, wild forest mushrooms, creamy mozzarella, and white truffle oil base.', image: 'https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&q=80&w=200' },
        { id: 'm1_2', name: 'Margherita DOC', price: '$14.50', description: 'San Marzano tomatoes, fresh buffalo mozzarella, sweet basil, and extra virgin olive oil.', image: 'https://images.unsplash.com/photo-1604068549290-dea0e4a305ca?auto=format&fit=crop&q=80&w=200' },
        { id: 'm1_3', name: 'Garlic Focaccia', price: '$8.00', description: 'Rosemary-infused flatbread brushed with garlic-infused butter and extra sea salt.', image: 'https://images.unsplash.com/photo-1579751001597-209ef54a11ba?auto=format&fit=crop&q=80&w=200' },
        { id: 'm1_4', name: 'Tiramisu Classico', price: '$9.50', description: 'Espresso-soaked ladyfinger cookies layered with sweetened mascarpone cream.', image: 'https://images.unsplash.com/photo-1571877227200-a0d98ea607e9?auto=format&fit=crop&q=80&w=200' }
      ]
    },
    '2': {
      id: '2',
      name: 'Zen Sushi Lounge',
      cuisine: 'Japanese • Sushi',
      image: 'https://images.unsplash.com/photo-1579871494447-9811cf80d66c?auto=format&fit=crop&q=80&w=600',
      rating: '4.8',
      deliveryTime: '25-30 mins',
      offer: '20% OFF Orders',
      menu: [
        { id: 'm2_1', name: 'Dragon Roll', price: '$16.50', description: 'Broiled unagi eel and cucumber inside, wrapped in thin layers of avocado and sweet unagi glaze.', image: 'https://images.unsplash.com/photo-1611143669185-af224c5e3252?auto=format&fit=crop&q=80&w=200' },
        { id: 'm2_2', name: 'Spicy Tuna Deluxe', price: '$14.00', description: 'Spicy minced yellowfin tuna and cucumber, rolled with crispy panko crumbs.', image: 'https://images.unsplash.com/photo-1582450871972-ab5ca641643d?auto=format&fit=crop&q=80&w=200' },
        { id: 'm2_3', name: 'Tonkotsu Ramen', price: '$18.00', description: '24-hour slow-cooked pork broth, wheat noodles, pork chashu belly, soft-boiled egg, and bamboo shoots.', image: 'https://images.unsplash.com/photo-1569718212165-3a8278d5f624?auto=format&fit=crop&q=80&w=200' },
        { id: 'm2_4', name: 'Miso Glazed Edamame', price: '$6.00', description: 'Steamed green soybean pods tossed in sweet-savory garlic miso glaze.', image: 'https://images.unsplash.com/photo-1615485290382-441e4d049cb5?auto=format&fit=crop&q=80&w=200' }
      ]
    },
    '3': {
      id: '3',
      name: 'Gourmet Patty Co.',
      cuisine: 'American • Burgers',
      image: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&q=80&w=600',
      rating: '4.7',
      deliveryTime: '15-20 mins',
      offer: 'Buy 1 Get 1 Free',
      menu: [
        { id: 'm3_1', name: 'Double Wagyu Smash', price: '$15.50', description: 'Two smashed wagyu beef patties, melted sharp cheddar, sweet onions, house aioli on toasted brioche.', image: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&q=80&w=200' },
        { id: 'm3_2', name: 'Smoky Bacon Bourbon Burger', price: '$16.00', description: 'Crispy bacon, sweet bourbon BBQ sauce glaze, fried onion strings, and smoked gouda cheese.', image: 'https://images.unsplash.com/photo-1553979459-d2229ba7433b?auto=format&fit=crop&q=80&w=200' },
        { id: 'm3_3', name: 'Truffle Parm Fries', price: '$7.50', description: 'Hand-cut Idaho potato fries tossed in white truffle salt, aged parmesan, and parsley.', image: 'https://images.unsplash.com/photo-1576107232684-1279f390859f?auto=format&fit=crop&q=80&w=200' },
        { id: 'm3_4', name: 'Double Chocolate Shake', price: '$6.50', description: 'Rich double chocolate ice cream blended with whole milk and whipped cocoa cream.', image: 'https://images.unsplash.com/photo-1572490122747-3968b75cc699?auto=format&fit=crop&q=80&w=200' }
      ]
    },
    '4': {
      id: '4',
      name: 'The Green Garden',
      cuisine: 'Healthy • Bowls',
      image: 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&q=80&w=600',
      rating: '4.6',
      deliveryTime: '15-22 mins',
      offer: '10% OFF',
      menu: [
        { id: 'm4_1', name: 'Avocado Quinoa Bowl', price: '$14.50', description: 'Tri-color quinoa, sliced fresh avocado, cherry tomatoes, roasted chickpeas, and tahini drizzle.', image: 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&q=80&w=200' },
        { id: 'm4_2', name: 'Citrus Beet Salad', price: '$13.00', description: 'Slow-roasted beets, orange segments, fresh goat cheese crumbles, and baby spinach.', image: 'https://images.unsplash.com/photo-1540420773420-3366772f4999?auto=format&fit=crop&q=80&w=200' },
        { id: 'm4_3', name: 'Cold Pressed Ginger Greens', price: '$6.50', description: 'Freshly pressed organic kale, spinach, green apple, and spicy ginger juice.', image: 'https://images.unsplash.com/photo-1610970881699-44a5587caaec?auto=format&fit=crop&q=80&w=200' }
      ]
    },
    '5': {
      id: '5',
      name: 'Le Parisien Bistro',
      cuisine: 'French • Pastries',
      image: 'https://images.unsplash.com/photo-1509042239860-f550ce710b93?auto=format&fit=crop&q=80&w=600',
      rating: '4.8',
      deliveryTime: '10-15 mins',
      offer: 'Free Pastry',
      menu: [
        { id: 'm5_1', name: 'Butter Croissant', price: '$4.50', description: 'Flaky, buttery multi-layered traditional pastry made with premium French butter.', image: 'https://images.unsplash.com/photo-1555507036-ab1f4038808a?auto=format&fit=crop&q=80&w=200' },
        { id: 'm5_2', name: 'Pain au Chocolat', price: '$5.00', description: 'Classic sweet pastry rolled with two chocolate batons.', image: 'https://images.unsplash.com/photo-1608039755401-742074f0548d?auto=format&fit=crop&q=80&w=200' },
        { id: 'm5_3', name: 'Cafe au Lait', price: '$4.00', description: 'Fresh double espresso shot served with warm steamed milk.', image: 'https://images.unsplash.com/photo-1541167760496-1628856ab772?auto=format&fit=crop&q=80&w=200' }
      ]
    },
    '6': {
      id: '6',
      name: 'Le Spice Taj',
      cuisine: 'Indian • Indian',
      image: 'https://images.unsplash.com/photo-1585938338392-50a59970d2ee?auto=format&fit=crop&q=80&w=600',
      rating: '4.9',
      deliveryTime: '30-35 mins',
      offer: 'Free Delivery',
      menu: [
        { id: 'm6_1', name: 'Butter Chicken (Murgh Makhani)', price: '$18.50', description: 'Tandoori-grilled chicken pieces simmered in cream, mild butter spices, and tomato gravy.', image: 'https://images.unsplash.com/photo-1603894584373-5ac82b2ae398?auto=format&fit=crop&q=80&w=200' },
        { id: 'm6_2', name: 'Garlic Naan Basket', price: '$4.50', description: 'Freshly baked tandoor clay flatbread brushed generously with warm garlic ghee.', image: 'https://images.unsplash.com/photo-1601050690597-df056fb4ce78?auto=format&fit=crop&q=80&w=200' },
        { id: 'm6_3', name: 'Vegetable Samosas (3 pcs)', price: '$7.00', description: 'Crispy fried pastries filled with cumin potatoes and green peas, served with sweet tamarind sauce.', image: 'https://images.unsplash.com/photo-1601050690597-df056fb4ce78?auto=format&fit=crop&q=80&w=200' }
      ]
    }
  };

  useEffect(() => {
    const fetchMenuAndRestaurant = async () => {
      setIsLoading(true);
      setError(null);
      
      try {
        // Attempt to fetch from FastAPI backend
        const resRest = await fetch(`/api/restaurants/${id}`);
        
        if (resRest.ok) {
          const restData = await resRest.json();
          setRestaurant(restData);
          
          const resMenu = await fetch(`/api/restaurants/${id}/menu`);
          if (resMenu.ok) {
            const menuData = await resMenu.json();
            // Map keys database decimal/numbers to price formatting
            const formattedMenu = menuData.map(item => ({
              ...item,
              price: item.price.toString().startsWith('$') ? item.price : `$${parseFloat(item.price).toFixed(2)}`
            }));
            setMenuItems(formattedMenu);
            setIsLoading(false);
            return;
          }
        }
        throw new Error('Not found in backend');
      } catch (err) {
        console.warn(`FastAPI fetch failed, falling back to mock dataset for restaurant id ${id}:`, err.message);
        
        // Load fallback mock data
        const localRest = fallbackRestaurants[id];
        if (localRest) {
          setRestaurant(localRest);
          setMenuItems(localRest.menu);
        } else {
          setError('Restaurant not found.');
        }
      } finally {
        setIsLoading(false);
      }
    };

    fetchMenuAndRestaurant();
  }, [id]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-brand-cream flex items-center justify-center">
        <div className="text-center space-y-4">
          <div className="w-12 h-12 border-4 border-brand-primary border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-brand-dark/60 text-xs font-semibold">Loading menu items...</p>
        </div>
      </div>
    );
  }

  if (error || !restaurant) {
    return (
      <div className="min-h-screen bg-brand-cream flex flex-col items-center justify-center p-6 space-y-4">
        <h2 className="text-xl font-bold text-brand-dark">{error || 'Restaurant details could not be loaded.'}</h2>
        <button 
          onClick={() => navigate('/customer-dashboard')}
          className="px-5 py-2.5 bg-brand-dark hover:bg-brand-primary text-white text-xs font-bold rounded-xl transition-all"
        >
          Return to Dashboard
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-brand-cream font-sans relative selection:bg-brand-primary selection:text-white">
      
      {/* MENU HEADER NAVBAR */}
      <header className="sticky top-0 z-30 bg-white/80 backdrop-blur-xl border-b border-brand-dark/5 px-6 sm:px-12 py-4 flex items-center justify-between">
        <button 
          onClick={() => navigate('/customer-dashboard')}
          className="flex items-center space-x-2 text-brand-dark hover:text-brand-primary font-bold text-xs transition-colors cursor-pointer group"
        >
          <ArrowLeft className="w-4 h-4 group-hover:-translate-x-0.5 transition-transform" />
          <span>Back to Restaurants</span>
        </button>

        <div className="flex items-center space-x-4">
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
        </div>
      </header>

      {/* RESTAURANT HERO COVER */}
      <section className="relative h-64 sm:h-80 bg-brand-dark overflow-hidden flex items-end">
        <div className="absolute inset-0 bg-gradient-to-t from-brand-dark via-brand-dark/40 to-transparent z-10" />
        <img 
          src={restaurant.image} 
          alt={restaurant.name} 
          className="absolute inset-0 w-full h-full object-cover opacity-65"
        />

        <div className="max-w-7xl mx-auto w-full px-6 sm:px-12 pb-8 relative z-20 flex flex-col sm:flex-row sm:items-end sm:justify-between gap-6">
          <div className="space-y-3">
            <span className="text-[10px] bg-brand-primary text-white font-extrabold uppercase px-2.5 py-1 rounded">
              {restaurant.cuisine}
            </span>
            <h1 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
              {restaurant.name}
            </h1>
            <div className="flex items-center space-x-4 text-xs font-semibold text-white/80">
              <span className="flex items-center space-x-1">
                <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
                <span className="text-white font-extrabold">{restaurant.rating}</span>
              </span>
              <span className="w-1.5 h-1.5 rounded-full bg-white/20" />
              <span className="flex items-center space-x-1.5">
                <Clock className="w-4 h-4 text-brand-secondary" />
                <span>{restaurant.deliveryTime || restaurant.delivery_time}</span>
              </span>
            </div>
          </div>

          {restaurant.offer && (
            <div className="flex items-center space-x-2 bg-brand-primary/10 border border-brand-primary/25 backdrop-blur-md px-4 py-3 rounded-2xl text-white w-fit animate-pulse-subtle">
              <Sparkles className="w-4.5 h-4.5 fill-brand-primary text-brand-primary" />
              <div>
                <p className="text-[8px] text-white/40 uppercase font-extrabold tracking-wide">Restaurant Promotion</p>
                <p className="text-xs font-extrabold">{restaurant.offer}</p>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* DISHES LIST MAIN AREA */}
      <main className="max-w-7xl mx-auto px-6 sm:px-12 py-12">
        <div className="space-y-6">
          
          <div>
            <h2 className="text-xl font-extrabold text-brand-dark">Gourmet Menu Selections</h2>
            <p className="text-xs text-brand-dark/50">Carefully curated dishes using seasonal, chef-selected ingredients</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {menuItems.map((item) => (
              <div 
                key={item.id}
                className="bg-white border border-brand-dark/5 p-4 rounded-3xl flex items-start justify-between gap-6 shadow-premium hover:shadow-card-hover group transition-all duration-300"
              >
                
                {/* Text specifications */}
                <div className="flex-1 space-y-3">
                  <div className="space-y-1">
                    <h3 className="text-sm font-extrabold text-brand-dark group-hover:text-brand-primary transition-colors leading-tight">
                      {item.name}
                    </h3>
                    <p className="text-brand-dark/55 text-xs font-medium leading-relaxed max-w-md">
                      {item.description}
                    </p>
                  </div>

                  <div className="flex items-center space-x-4">
                    <span className="text-sm font-extrabold text-brand-primary">{item.price}</span>
                    <button 
                      onClick={() => addToCart(item, restaurant.name)}
                      className="flex items-center space-x-1.5 bg-brand-dark hover:bg-brand-primary text-white text-[10px] font-bold px-3.5 py-2 rounded-xl transition-all cursor-pointer shadow hover:shadow-brand-primary/10"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Add to Cart</span>
                    </button>
                  </div>
                </div>

                {/* Cover representation */}
                <div className="w-24 h-24 sm:w-28 sm:h-28 bg-brand-sand rounded-2xl overflow-hidden shrink-0 shadow-sm relative">
                  <img src={item.image} alt={item.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                </div>

              </div>
            ))}
          </div>

        </div>
      </main>

      {/* GLOBAL CART SLIDE DRAWER PANEL */}
      <CartDrawer />

    </div>
  );
}
