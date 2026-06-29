// src/components/layout/Navbar.jsx
import { useState, useRef, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';
import { ROUTES, ROLES } from '../../utils/constants';
import { getInitials } from '../../utils/helpers';
import { Button } from '../ui/Button';
import PropTypes from 'prop-types';

export function Navbar() {
  const { user, isAuthenticated, logout, hasRole } = useAuth();
  const { cartCount } = useCart();
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');
  const [mobileOpen, setMobileOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const profileRef = useRef(null);

  // Close profile dropdown on outside click
  useEffect(() => {
    function handleClick(e) {
      if (profileRef.current && !profileRef.current.contains(e.target)) {
        setProfileOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/restaurants?search=${encodeURIComponent(searchQuery.trim())}`);
      setSearchQuery('');
      setMobileOpen(false);
    }
  };

  const handleLogout = () => {
    logout();
    setProfileOpen(false);
    setMobileOpen(false);
    navigate(ROUTES.LOGIN);
  };

  return (
    <nav className="sticky top-0 z-50 bg-butcher-black border-b border-butcher-black">
      <div className="max-w-[1280px] mx-auto px-4 md:px-6">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link
            to={ROUTES.HOME}
            className="text-impossible-red font-bold text-lg md:text-xl uppercase tracking-[0.02em] flex-shrink-0"
          >
            IMPOSSIBLE EATS
          </Link>

          {/* Desktop Nav Links */}
          <div className="hidden md:flex items-center gap-6">
            <Link
              to={ROUTES.HOME}
              className="text-bone-white text-sm font-medium uppercase tracking-[0.02em] hover:text-blush-highlight transition-colors"
            >
              Home
            </Link>
            <Link
              to={ROUTES.RESTAURANTS}
              className="text-bone-white text-sm font-medium uppercase tracking-[0.02em] hover:text-blush-highlight transition-colors"
            >
              Restaurants
            </Link>
          </div>

          {/* Desktop Search */}
          <form onSubmit={handleSearch} className="hidden lg:flex items-center flex-1 max-w-md mx-8">
            <div className="relative w-full">
              <svg
                className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-blush-highlight/50"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={2}
              >
                <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="SEARCH RESTAURANTS..."
                className="w-full bg-velvet-wine/60 border border-butcher-black text-bone-white placeholder-blush-highlight/40 rounded-[15px] pl-10 pr-4 py-2 text-sm tracking-[0.02em] focus:outline-none focus:border-impossible-red transition-colors"
              />
            </div>
          </form>

          {/* Desktop Right Section */}
          <div className="hidden md:flex items-center gap-3">
            {!isAuthenticated ? (
              <>
                <Button variant="ghost" size="sm" onClick={() => navigate(ROUTES.LOGIN)}>
                  Login
                </Button>
                <Button variant="primary" size="sm" onClick={() => navigate(ROUTES.SIGNUP)}>
                  Sign Up
                </Button>
              </>
            ) : (
              <>
                {/* Role-specific links */}
                {hasRole(ROLES.RESTAURANT_OWNER) && (
                  <Link
                    to={ROUTES.OWNER_DASHBOARD}
                    className="text-blush-highlight text-sm font-medium uppercase tracking-[0.02em] hover:text-bone-white transition-colors"
                  >
                    My Restaurants
                  </Link>
                )}
                {hasRole(ROLES.DELIVERY_DRIVER) && (
                  <Link
                    to={ROUTES.DRIVER_DASHBOARD}
                    className="text-blush-highlight text-sm font-medium uppercase tracking-[0.02em] hover:text-bone-white transition-colors"
                  >
                    Dashboard
                  </Link>
                )}
                {hasRole(ROLES.ADMIN) && (
                  <Link
                    to={ROUTES.ADMIN_DASHBOARD}
                    className="text-blush-highlight text-sm font-medium uppercase tracking-[0.02em] hover:text-bone-white transition-colors"
                  >
                    Admin
                  </Link>
                )}

                {/* Cart (Customer only) */}
                {hasRole(ROLES.CUSTOMER) && (
                  <button
                    onClick={() => navigate(ROUTES.CART)}
                    className="relative p-2 text-bone-white hover:text-impossible-red transition-colors cursor-pointer"
                    aria-label="Cart"
                  >
                    <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 3h1.386c.51 0 .955.343 1.087.835l.383 1.437M7.5 14.25a3 3 0 00-3 3h15.75m-12.75-3h11.218c1.121-2.3 2.1-4.684 2.924-7.138a60.114 60.114 0 00-16.536-1.84M7.5 14.25L5.106 5.272M6 20.25a.75.75 0 11-1.5 0 .75.75 0 011.5 0zm12.75 0a.75.75 0 11-1.5 0 .75.75 0 011.5 0z" />
                    </svg>
                    {cartCount > 0 && (
                      <span className="absolute -top-1 -right-1 bg-impossible-red text-bone-white text-[10px] font-bold rounded-full w-5 h-5 flex items-center justify-center">
                        {cartCount > 99 ? '99+' : cartCount}
                      </span>
                    )}
                  </button>
                )}

                {/* Profile Dropdown */}
                <div className="relative" ref={profileRef}>
                  <button
                    onClick={() => setProfileOpen(!profileOpen)}
                    className="w-9 h-9 rounded-full bg-impossible-red text-bone-white flex items-center justify-center text-sm font-bold uppercase tracking-[0.02em] hover:brightness-110 transition-all cursor-pointer"
                  >
                    {getInitials(user?.email)}
                  </button>
                  {profileOpen && (
                    <div className="absolute right-0 mt-2 w-48 bg-burgundy-stage border border-butcher-black rounded-[12px] overflow-hidden z-50">
                      <Link
                        to={ROUTES.PROFILE}
                        onClick={() => setProfileOpen(false)}
                        className="block px-4 py-3 text-sm text-bone-white uppercase tracking-[0.02em] hover:bg-impossible-red/20 transition-colors"
                      >
                        Profile
                      </Link>
                      {hasRole(ROLES.CUSTOMER) && (
                        <Link
                          to={ROUTES.ORDERS}
                          onClick={() => setProfileOpen(false)}
                          className="block px-4 py-3 text-sm text-bone-white uppercase tracking-[0.02em] hover:bg-impossible-red/20 transition-colors"
                        >
                          My Orders
                        </Link>
                      )}
                      <button
                        onClick={handleLogout}
                        className="block w-full text-left px-4 py-3 text-sm text-impossible-red uppercase tracking-[0.02em] hover:bg-impossible-red/20 transition-colors cursor-pointer"
                      >
                        Logout
                      </button>
                    </div>
                  )}
                </div>
              </>
            )}
          </div>

          {/* Mobile Hamburger */}
          <button
            onClick={() => setMobileOpen(!mobileOpen)}
            className="md:hidden p-2 text-bone-white hover:text-impossible-red transition-colors cursor-pointer"
            aria-label="Menu"
          >
            {mobileOpen ? (
              <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
              </svg>
            ) : (
              <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            )}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="md:hidden bg-butcher-black border-t border-burgundy-stage">
          <div className="px-4 py-4 space-y-3">
            {/* Mobile Search */}
            <form onSubmit={handleSearch}>
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="SEARCH RESTAURANTS..."
                className="w-full bg-velvet-wine/60 border border-butcher-black text-bone-white placeholder-blush-highlight/40 rounded-[15px] px-4 py-2.5 text-sm tracking-[0.02em] focus:outline-none focus:border-impossible-red"
              />
            </form>

            <Link
              to={ROUTES.HOME}
              onClick={() => setMobileOpen(false)}
              className="block py-2 text-bone-white text-sm font-medium uppercase tracking-[0.02em]"
            >
              Home
            </Link>
            <Link
              to={ROUTES.RESTAURANTS}
              onClick={() => setMobileOpen(false)}
              className="block py-2 text-bone-white text-sm font-medium uppercase tracking-[0.02em]"
            >
              Restaurants
            </Link>

            {isAuthenticated ? (
              <>
                {hasRole(ROLES.CUSTOMER) && (
                  <>
                    <Link
                      to={ROUTES.CART}
                      onClick={() => setMobileOpen(false)}
                      className="block py-2 text-bone-white text-sm font-medium uppercase tracking-[0.02em]"
                    >
                      Cart {cartCount > 0 && `(${cartCount})`}
                    </Link>
                    <Link
                      to={ROUTES.ORDERS}
                      onClick={() => setMobileOpen(false)}
                      className="block py-2 text-bone-white text-sm font-medium uppercase tracking-[0.02em]"
                    >
                      My Orders
                    </Link>
                  </>
                )}
                {hasRole(ROLES.RESTAURANT_OWNER) && (
                  <Link
                    to={ROUTES.OWNER_DASHBOARD}
                    onClick={() => setMobileOpen(false)}
                    className="block py-2 text-bone-white text-sm font-medium uppercase tracking-[0.02em]"
                  >
                    My Restaurants
                  </Link>
                )}
                {hasRole(ROLES.DELIVERY_DRIVER) && (
                  <Link
                    to={ROUTES.DRIVER_DASHBOARD}
                    onClick={() => setMobileOpen(false)}
                    className="block py-2 text-bone-white text-sm font-medium uppercase tracking-[0.02em]"
                  >
                    Driver Dashboard
                  </Link>
                )}
                <Link
                  to={ROUTES.PROFILE}
                  onClick={() => setMobileOpen(false)}
                  className="block py-2 text-bone-white text-sm font-medium uppercase tracking-[0.02em]"
                >
                  Profile
                </Link>
                <button
                  onClick={handleLogout}
                  className="block w-full text-left py-2 text-impossible-red text-sm font-medium uppercase tracking-[0.02em] cursor-pointer"
                >
                  Logout
                </button>
              </>
            ) : (
              <div className="flex gap-3 pt-2">
                <Button variant="ghost" size="sm" fullWidth onClick={() => { navigate(ROUTES.LOGIN); setMobileOpen(false); }}>
                  Login
                </Button>
                <Button variant="primary" size="sm" fullWidth onClick={() => { navigate(ROUTES.SIGNUP); setMobileOpen(false); }}>
                  Sign Up
                </Button>
              </div>
            )}
          </div>
        </div>
      )}
    </nav>
  );
}

Navbar.propTypes = {};
