import React from 'react';
import { Star, Clock, ArrowRight, Sparkles } from 'lucide-react';

export default function RestaurantCard({ 
  name, 
  cuisine, 
  image, 
  rating, 
  deliveryTime, 
  offer, 
  onViewMenu 
}) {
  return (
    <div className="bg-white border border-brand-dark/5 rounded-3xl overflow-hidden shadow-premium hover:shadow-card-hover group flex flex-col justify-between transition-all duration-300">
      
      {/* CARD IMAGE CONTAINER */}
      <div className="h-48 relative overflow-hidden bg-brand-sand">
        {/* Hover Zoom Image */}
        <img 
          src={image} 
          alt={name} 
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 ease-out"
          loading="lazy"
        />

        {/* Promo tag */}
        {offer && (
          <div className="absolute top-4 left-4 bg-brand-primary text-white text-[10px] font-extrabold px-3 py-1.5 rounded-xl shadow-md flex items-center space-x-1 animate-pulse-subtle">
            <Sparkles className="w-3 h-3 fill-white" />
            <span>{offer}</span>
          </div>
        )}

        {/* Rating Badge */}
        <div className="absolute top-4 right-4 bg-white/95 backdrop-blur-md px-2.5 py-1.5 rounded-xl shadow-sm flex items-center space-x-1 text-xs font-bold text-brand-dark">
          <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
          <span>{rating}</span>
        </div>
      </div>

      {/* CARD CONTENT */}
      <div className="p-6 flex-1 flex flex-col justify-between space-y-4">
        <div className="space-y-1.5">
          <span className="text-[10px] text-brand-primary font-bold uppercase tracking-widest leading-none">
            {cuisine}
          </span>
          <h3 className="text-base font-extrabold text-brand-dark group-hover:text-brand-primary transition-colors truncate">
            {name}
          </h3>
        </div>

        {/* METADATA AND BUTTON */}
        <div className="pt-4 border-t border-brand-dark/5 flex items-center justify-between gap-4">
          <div className="flex items-center space-x-1.5 text-brand-dark/50 text-xs font-semibold">
            <Clock className="w-4 h-4 text-brand-primary" />
            <span>{deliveryTime}</span>
          </div>

          <button 
            onClick={onViewMenu}
            className="flex items-center space-x-1.5 bg-brand-dark hover:bg-brand-primary text-white text-xs font-bold px-4 py-2.5 rounded-xl transition-all duration-300 shadow hover:shadow-brand-primary/10 cursor-pointer"
          >
            <span>View Menu</span>
            <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
          </button>
        </div>
      </div>

    </div>
  );
}
