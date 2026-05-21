import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { 
  User, 
  Mail, 
  Lock, 
  Users, 
  ArrowRight, 
  Check, 
  ShoppingBag,
  Sparkles,
  ShieldCheck,
  Eye,
  EyeOff
} from 'lucide-react';
import authBackground from '../assets/auth_background.png';

export default function Register() {
  const navigate = useNavigate();

  // Form states
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    password: '',
    role: 'Customer' // default
  });

  // UI state
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [isLoading, setIsLoading] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  // Field change handler
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    // Clear error for this field
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  // Validation function
  const validateForm = () => {
    let tempErrors = {};
    let isValid = true;

    if (!formData.fullName.trim()) {
      tempErrors.fullName = 'Full Name is required';
      isValid = false;
    }

    if (!formData.email.trim()) {
      tempErrors.email = 'Email Address is required';
      isValid = false;
    } else {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(formData.email)) {
        tempErrors.email = 'Please enter a valid email format';
        isValid = false;
      }
    }

    if (!formData.password) {
      tempErrors.password = 'Password is required';
      isValid = false;
    } else if (formData.password.length < 6) {
      tempErrors.password = 'Password must be at least 6 characters long';
      isValid = false;
    }

    if (!formData.role) {
      tempErrors.role = 'Role selection is required';
      isValid = false;
    }

    setErrors(tempErrors);
    return isValid;
  };

  // Submit handler
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    setIsLoading(true);
    setErrors({});
    
    try {
      const response = await fetch('/api/register', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          fullName: formData.fullName.trim(),
          email: formData.email.trim().toLowerCase(),
          password: formData.password,
          role: formData.role,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || 'Registration failed');
      }

      setIsLoading(false);
      setIsSuccess(true);
      
      // Redirect to /login after success display
      setTimeout(() => {
        navigate('/login');
      }, 2000);
    } catch (err) {
      setIsLoading(false);
      setErrors({
        submit: err.message,
        email: err.message.includes('email') || err.message.includes('account') ? err.message : ''
      });
    }
  };

  return (
    <div className="min-h-screen bg-brand-cream flex items-stretch overflow-hidden selection:bg-brand-primary selection:text-white">
      
      {/* LEFT SIDE: REGISTER FORM */}
      <div className="w-full lg:w-1/2 flex flex-col justify-center px-6 sm:px-12 lg:px-20 py-12 relative z-10">
        
        {/* Background elements */}
        <div className="absolute top-[-5%] left-[-5%] w-64 h-64 bg-brand-primary/5 rounded-full blur-[80px] pointer-events-none" />
        
        <div className="max-w-md w-full mx-auto space-y-8">
          
          {/* Logo / Link back to home */}
          <Link to="/" className="flex items-center space-x-2 w-max cursor-pointer group">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-brand-primary to-brand-secondary flex items-center justify-center shadow-lg group-hover:scale-105 transition-transform">
              <ShoppingBag className="text-white w-4.5 h-4.5" />
            </div>
            <span className="text-lg font-extrabold text-brand-dark">
              Bite<span className="text-brand-primary">Swift</span>
            </span>
          </Link>

          {/* Heading */}
          <div className="space-y-2">
            <h2 className="text-3xl font-extrabold text-brand-dark tracking-tight">Create your account</h2>
            <p className="text-xs text-brand-dark/50">
              Join BiteSwift today. Order premium cuisines or register your kitchen.
            </p>
          </div>

          {isSuccess ? (
            /* Success Display */
            <div className="bg-white border border-emerald-500/10 p-8 rounded-3xl shadow-premium text-center space-y-4 animate-scaleUp">
              <div className="w-16 h-16 bg-emerald-100 text-emerald-500 rounded-full flex items-center justify-center mx-auto shadow-lg shadow-emerald-500/10">
                <Check className="w-8 h-8" />
              </div>
              <h3 className="text-xl font-bold text-brand-dark">Registration Successful!</h3>
              <p className="text-xs text-brand-dark/60 leading-relaxed">
                Welcome to the BiteSwift family. We are redirecting you to the secure login page...
              </p>
              <div className="w-10 h-1 bg-brand-primary rounded-full mx-auto animate-pulse" />
            </div>
          ) : (
            /* Registration Form */
            <form onSubmit={handleSubmit} className="space-y-5">
              
              {errors.submit && (
                <div className="bg-red-50 border border-red-500/10 p-3 rounded-xl text-red-500 text-[10px] font-bold text-center">
                  ⚠️ {errors.submit}
                </div>
              )}
              
              {/* Name Input */}
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-brand-dark/70" htmlFor="fullName">Full Name</label>
                <div className={`flex items-center px-4 py-3.5 bg-white border rounded-xl text-brand-dark shadow-sm transition-all focus-within:border-brand-primary focus-within:ring-2 focus-within:ring-brand-primary/10 ${errors.fullName ? 'border-red-500 ring-2 ring-red-500/10' : 'border-brand-dark/10'}`}>
                  <User className="text-brand-dark/30 w-4 h-4 mr-3 shrink-0" />
                  <input 
                    id="fullName"
                    name="fullName"
                    type="text" 
                    placeholder="Enter your name"
                    value={formData.fullName}
                    onChange={handleChange}
                    className="w-full bg-transparent outline-none text-xs font-medium placeholder:text-brand-dark/30"
                  />
                </div>
                {errors.fullName && (
                  <p className="text-red-500 font-bold text-[10px] pl-1">{errors.fullName}</p>
                )}
              </div>

              {/* Email Input */}
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-brand-dark/70" htmlFor="email">Email Address</label>
                <div className={`flex items-center px-4 py-3.5 bg-white border rounded-xl text-brand-dark shadow-sm transition-all focus-within:border-brand-primary focus-within:ring-2 focus-within:ring-brand-primary/10 ${errors.email ? 'border-red-500 ring-2 ring-red-500/10' : 'border-brand-dark/10'}`}>
                  <Mail className="text-brand-dark/30 w-4 h-4 mr-3 shrink-0" />
                  <input 
                    id="email"
                    name="email"
                    type="email" 
                    placeholder="name@example.com"
                    value={formData.email}
                    onChange={handleChange}
                    className="w-full bg-transparent outline-none text-xs font-medium placeholder:text-brand-dark/30"
                  />
                </div>
                {errors.email && (
                  <p className="text-red-500 font-bold text-[10px] pl-1">{errors.email}</p>
                )}
              </div>

              {/* Password Input */}
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-brand-dark/70" htmlFor="password">Password</label>
                <div className={`flex items-center px-4 py-3.5 bg-white border rounded-xl text-brand-dark shadow-sm transition-all focus-within:border-brand-primary focus-within:ring-2 focus-within:ring-brand-primary/10 ${errors.password ? 'border-red-500 ring-2 ring-red-500/10' : 'border-brand-dark/10'}`}>
                  <Lock className="text-brand-dark/30 w-4 h-4 mr-3 shrink-0" />
                  <input 
                    id="password"
                    name="password"
                    type={showPassword ? 'text' : 'password'} 
                    placeholder="Create a password"
                    value={formData.password}
                    onChange={handleChange}
                    className="w-full bg-transparent outline-none text-xs font-medium placeholder:text-brand-dark/30 mr-2"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="text-brand-dark/40 hover:text-brand-dark cursor-pointer shrink-0"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
                {errors.password && (
                  <p className="text-red-500 font-bold text-[10px] pl-1">{errors.password}</p>
                )}
              </div>

              {/* Role Select Selector (Stylized Tabs instead of basic select dropdown for a wow factor!) */}
              <div className="space-y-2">
                <label className="text-xs font-semibold text-brand-dark/70">I want to join as a:</label>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setFormData(prev => ({ ...prev, role: 'Customer' }))}
                    className={`py-3.5 px-4 rounded-xl border font-bold text-xs flex flex-col items-center justify-center space-y-1 transition-all duration-300 cursor-pointer ${
                      formData.role === 'Customer'
                        ? 'border-brand-primary bg-brand-primary/5 text-brand-primary ring-2 ring-brand-primary/10'
                        : 'border-brand-dark/10 bg-white text-brand-dark/70 hover:bg-brand-dark/5'
                    }`}
                  >
                    <Users className="w-4 h-4 mb-0.5" />
                    <span>Hungry Customer</span>
                  </button>
                  
                  <button
                    type="button"
                    onClick={() => setFormData(prev => ({ ...prev, role: 'Restaurant' }))}
                    className={`py-3.5 px-4 rounded-xl border font-bold text-xs flex flex-col items-center justify-center space-y-1 transition-all duration-300 cursor-pointer ${
                      formData.role === 'Restaurant'
                        ? 'border-brand-primary bg-brand-primary/5 text-brand-primary ring-2 ring-brand-primary/10'
                        : 'border-brand-dark/10 bg-white text-brand-dark/70 hover:bg-brand-dark/5'
                    }`}
                  >
                    <ShieldCheck className="w-4 h-4 mb-0.5" />
                    <span>Restaurant Owner</span>
                  </button>
                </div>
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={isLoading}
                className="w-full mt-3 py-4 rounded-xl bg-brand-dark hover:bg-brand-primary text-white font-bold text-xs tracking-wide shadow-lg hover:shadow-brand-primary/20 transition-all flex items-center justify-center space-x-2 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed group"
              >
                {isLoading ? (
                  <>
                    <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    <span>Creating account...</span>
                  </>
                ) : (
                  <>
                    <span>Create Free Account</span>
                    <ArrowRight className="w-4.5 h-4.5 group-hover:translate-x-1 transition-transform" />
                  </>
                )}
              </button>

              {/* Back links */}
              <div className="text-center pt-4">
                <p className="text-xs text-brand-dark/50">
                  Already have an account?{' '}
                  <Link to="/login" className="text-brand-primary font-bold hover:underline">
                    Login here
                  </Link>
                </p>
              </div>

            </form>
          )}

        </div>
      </div>

      {/* RIGHT SIDE: HERO ILLUSTRATION */}
      <div className="hidden lg:block lg:w-1/2 relative bg-brand-dark overflow-hidden">
        {/* Shadow Overlay */}
        <div className="absolute inset-0 bg-gradient-to-r from-brand-dark to-brand-dark/30 z-10" />
        
        {/* Chef Background image */}
        <img 
          src={authBackground} 
          alt="Artisanal food preparation" 
          className="absolute inset-0 w-full h-full object-cover opacity-85 scale-102 hover:scale-105 transition-transform duration-[12s]"
        />

        {/* Dynamic Card Overlay */}
        <div className="absolute bottom-16 left-16 right-16 z-20 bg-white/10 backdrop-blur-xl border border-white/15 rounded-3xl p-8 text-white space-y-6">
          <div className="flex items-center space-x-2 text-brand-primary">
            <Sparkles className="w-5 h-5 fill-brand-primary" />
            <span className="text-xs uppercase font-extrabold tracking-widest text-white">Join BiteSwift Elite</span>
          </div>
          
          <h3 className="text-2xl font-bold leading-snug">
            "We deliver chef-grade meals right to your doorstep."
          </h3>
          
          <p className="text-white/70 text-xs font-light leading-relaxed">
            Gain immediate access to premium member pricing, customized weekly meal plans, 
            and exclusive priority shipping from top-tier gourmet restaurants.
          </p>

          <div className="flex items-center space-x-3 pt-2">
            <div className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center text-xs font-bold">
              BS
            </div>
            <div>
              <p className="text-xs font-bold">BiteSwift Culinary Network</p>
              <p className="text-[10px] text-white/50">Over 1,200 Michelin Rated Dishes Available</p>
            </div>
          </div>
        </div>

      </div>

    </div>
  );
}
