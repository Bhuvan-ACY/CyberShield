import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  Shield,
  PhoneCall,
  Menu,
  X,
  AlertOctagon,
  LogOut,
  User as UserIcon,
  Search,
  ShieldAlert,
  BookOpen,
  LifeBuoy,
  Award,
  Info,
} from 'lucide-react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { cn } from '@/lib/utils';
import { useAuth } from '@/features/auth/context/AuthContext';
import { ThemeToggle } from '@/features/theme';
import { Button } from '@/components/ui/Button';

export interface HeaderProps {
  /**
   * Defines whether to render application routes or public landing page anchor navigation.
   * Defaults to 'app'.
   */
  variant?: 'app' | 'landing';
  className?: string;
}

interface NavItem {
  id: string;
  label: string;
  to?: string;
  href?: string;
  icon: React.ComponentType<{ className?: string }>;
}

export const Header: React.FC<HeaderProps> = ({ variant = 'app', className }) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [hoveredKey, setHoveredKey] = useState<string | null>(null);
  const [activeSection, setActiveSection] = useState<string>('');

  const location = useLocation();
  const navigate = useNavigate();
  const { user } = useAuth();
  const shouldReduceMotion = useReducedMotion();
  const navContainerRef = useRef<HTMLElement | null>(null);

  const isLanding = variant === 'landing';

  // Navigation Items according to application context
  const appNavLinks: NavItem[] = [
    { id: 'analyze', to: '/app/analyze', label: 'Analyze Threats', icon: Search },
    { id: 'incident', to: '/app/incident-response', label: 'Incident Response', icon: ShieldAlert },
    { id: 'awareness', to: '/app/awareness', label: 'Awareness Center', icon: BookOpen },
    { id: 'safety', to: '/app/safety-guide', label: 'Safety & 1930 Guide', icon: LifeBuoy },
    { id: 'training', to: '/app/training', label: 'Training & Quizzes', icon: Award },
    { id: 'about', to: '/app/about', label: 'About & Privacy', icon: Info },
  ];

  const landingNavLinks: NavItem[] = [
    { id: 'threats', href: '#threats', label: 'Threats', icon: ShieldAlert },
    { id: 'phishing', href: '#phishing-analysis', label: 'Forensics', icon: Search },
    { id: 'arrest', href: '#digital-arrest', label: 'Digital Arrest', icon: AlertOctagon },
    { id: 'works', href: '#how-it-works', label: 'How It Works', icon: BookOpen },
    { id: 'scoring', href: '#scoring', label: 'Scoring', icon: Award },
    { id: 'safety-pub', href: '#safety', label: 'Safety', icon: LifeBuoy },
  ];

  const currentNavLinks = isLanding ? landingNavLinks : appNavLinks;

  // Track window scroll to apply refined sticky frosted blur & subtle elevation
  useEffect(() => {
    const handleScroll = () => {
      const offset = window.scrollY;
      setIsScrolled(offset > 12);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();

    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Landing page scroll spy to highlight the currently visible section
  useEffect(() => {
    if (!isLanding) return;

    const sectionIds = ['threats', 'phishing-analysis', 'digital-arrest', 'how-it-works', 'scoring', 'safety'];

    const handleScrollSpy = () => {
      const scrollPosition = window.scrollY + 140;
      for (let i = sectionIds.length - 1; i >= 0; i--) {
        const el = document.getElementById(sectionIds[i]);
        if (el) {
          const top = el.offsetTop;
          if (scrollPosition >= top) {
            setActiveSection(`#${sectionIds[i]}`);
            return;
          }
        }
      }
      if (window.scrollY < 100) {
        setActiveSection('');
      }
    };

    window.addEventListener('scroll', handleScrollSpy, { passive: true });
    handleScrollSpy();

    return () => window.removeEventListener('scroll', handleScrollSpy);
  }, [isLanding]);

  // Close mobile menu on Escape key press for accessible keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && mobileMenuOpen) {
        setMobileMenuOpen(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [mobileMenuOpen]);

  // Close mobile menu on route change
  useEffect(() => {
    setMobileMenuOpen(false);
  }, [location.pathname]);

  // Determine if a navigation link is actively selected
  const isItemActive = useCallback(
    (item: NavItem) => {
      if (isLanding) {
        return activeSection === item.href;
      }
      if (item.to === '/app/analyze') {
        return (
          location.pathname === '/app/analyze' ||
          location.pathname === '/app/analyze/results' ||
          location.pathname === '/app/results'
        );
      }
      return location.pathname === item.to || (item.to !== '/app' && location.pathname.startsWith(`${item.to}/`));
    },
    [isLanding, activeSection, location.pathname]
  );

  const handleSignOut = () => {
    navigate('/signout');
  };

  return (
    <motion.header
      initial={shouldReduceMotion ? { opacity: 1, y: 0 } : { opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
      className={cn(
        'sticky top-0 z-50 transition-all duration-300',
        isScrolled
          ? 'bg-canvas/92 dark:bg-canvas/90 backdrop-blur-xl border-b border-hairline shadow-[0_4px_20px_-4px_rgba(0,0,0,0.06)] dark:shadow-[0_4px_24px_-4px_rgba(0,0,0,0.5)]'
          : 'bg-canvas/80 dark:bg-canvas/80 backdrop-blur-md border-b border-hairline shadow-none',
        className
      )}
    >
      {/* =========================================================================
          EMERGENCY HELPLINE SAFETY BANNER (Indian Citizen Escalation)
          High contrast pitch black (#0a0a0a) across both light & dark themes
          ========================================================================= */}
      <div
        id="safety-banner"
        className="bg-[#0a0a0a] text-white text-xs py-1.5 px-4 text-center hidden md:flex flex-wrap items-center justify-center gap-2 border-b border-[#282b3b]"
      >
        <AlertOctagon className="h-3.5 w-3.5 text-amber-400 shrink-0 animate-pulse" />
        <span className="font-medium text-[11px] sm:text-xs text-neutral-300">
          Facing an active digital arrest scam or urgent financial fraud? Dial National Helpline{' '}
          <strong className="underline text-amber-300">1930</strong> immediately.
        </span>
        <a
          href="tel:1930"
          className="ml-1 sm:ml-2 inline-flex items-center gap-1 bg-amber-400 text-[#0a0a0a] px-2.5 py-0.5 rounded text-[11px] sm:text-xs font-bold hover:bg-amber-300 transition-colors shadow-none shrink-0"
        >
          <PhoneCall className="h-3 w-3 sm:h-3.5 sm:w-3.5" />
          <span>Call 1930</span>
        </a>
      </div>

      {/* =========================================================================
          MAIN NAVIGATION BAR (Full Width to keep Logo in Left Corner)
          ========================================================================= */}
      <div className="w-full px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-14">
          {/* Brand Logo: Clean single-line layout matching original font, positioned in the left corner */}
          <Link
            to={isLanding ? '/' : '/app'}
            className="flex items-center gap-2.5 group select-none shrink-0 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cobalt"
            aria-label="CyberShield Home"
          >
            <div className="h-8.5 w-8.5 sm:h-9 sm:w-9 rounded-lg bg-surface-1 border border-hairline flex items-center justify-center text-ink-dark group-hover:border-ink-muted/50 transition-colors shrink-0">
              <Shield className="h-4.5 w-4.5 sm:h-5 sm:w-5 transition-transform duration-300 group-hover:scale-105" />
            </div>
            <span className="font-bold text-base sm:text-lg tracking-tight text-ink-dark whitespace-nowrap">
              CyberShield
            </span>
          </Link>

          {/* Desktop Navigation Links with animated sliding hover pill & active indicators (Single-line whitespace-nowrap) */}
          <nav
            ref={navContainerRef}
            onMouseLeave={() => setHoveredKey(null)}
            className="hidden lg:flex items-center gap-1 relative py-1 mx-4"
            aria-label="Main Navigation"
          >
            {currentNavLinks.map((item) => {
              const active = isItemActive(item);
              const isHovered = hoveredKey === item.id;
              const linkClasses = cn(
                'relative px-3 py-1.5 rounded-lg text-xs font-medium transition-colors duration-150 inline-flex items-center gap-1.5 select-none whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cobalt',
                active ? 'text-ink-dark font-semibold' : 'text-ink-muted hover:text-ink-primary'
              );

              const content = (
                <>
                  {/* Floating Hover Pill via Framer Motion layoutId */}
                  {isHovered && !shouldReduceMotion && (
                    <motion.div
                      layoutId="navbar-hover-pill"
                      className="absolute inset-0 rounded-lg bg-surface-1/70 dark:bg-surface-1/50 -z-10"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      transition={{ type: 'spring', bounce: 0.15, duration: 0.25 }}
                    />
                  )}

                  {/* Active Indicator Background Pill */}
                  {active && (
                    <>
                      {!hoveredKey && !shouldReduceMotion && (
                        <motion.div
                          layoutId="navbar-active-pill"
                          className="absolute inset-0 rounded-lg bg-surface-1/90 dark:bg-surface-1/70 border border-hairline/70 -z-10 shadow-xs"
                          transition={{ type: 'spring', bounce: 0.15, duration: 0.3 }}
                        />
                      )}
                      {/* Active baseline accent bar */}
                      <motion.div
                        layoutId="navbar-active-bar"
                        className="absolute -bottom-1 left-3 right-3 h-0.5 rounded-full bg-ink-dark dark:bg-ink-primary"
                        transition={{ type: 'spring', bounce: 0.2, duration: 0.3 }}
                      />
                    </>
                  )}

                  <span>{item.label}</span>
                </>
              );

              if (item.href) {
                return (
                  <a
                    key={item.id}
                    href={item.href}
                    onMouseEnter={() => setHoveredKey(item.id)}
                    className={linkClasses}
                  >
                    {content}
                  </a>
                );
              }

              return (
                <Link
                  key={item.id}
                  to={item.to || '/app'}
                  onMouseEnter={() => setHoveredKey(item.id)}
                  className={linkClasses}
                >
                  {content}
                </Link>
              );
            })}
          </nav>

          {/* Action Controls (Desktop Right): Clean and balanced, eliminating duplicate CTA clashes */}
          <div className="hidden sm:flex items-center gap-2.5 shrink-0">
            <ThemeToggle size="sm" />
            <div className="h-4 w-px bg-hairline mx-0.5" />

            {isLanding ? (
              // Public Landing Page CTAs
              <div className="flex items-center gap-2">
                <Link
                  to="/login"
                  className="px-2.5 py-1 text-xs font-medium text-ink-muted hover:text-ink-dark hover:bg-surface-1/50 rounded-md transition-colors whitespace-nowrap select-none"
                >
                  Sign In
                </Link>
                <motion.div
                  whileHover={shouldReduceMotion ? undefined : { scale: 1.02 }}
                  whileTap={shouldReduceMotion ? undefined : { scale: 0.98 }}
                >
                  <Link to="/signup">
                    <Button
                      variant="primary"
                      size="sm"
                      className="h-8 px-3.5 text-xs font-semibold rounded-lg shadow-none whitespace-nowrap shrink-0"
                    >
                      Get Started
                    </Button>
                  </Link>
                </motion.div>
              </div>
            ) : user ? (
              // Authenticated User Controls: User Profile Chip + Sign Out (no duplicate "Analyze Threat" button clutter)
              <div className="flex items-center gap-2.5">
                <div
                  className="h-8 w-8 rounded-lg bg-surface-1 border border-hairline flex items-center justify-center text-ink-muted hover:text-ink-dark transition-colors select-none shrink-0"
                  title={user.email || 'Citizen Account'}
                  aria-label={user.email || 'Citizen Account'}
                >
                  <UserIcon className="h-4 w-4 text-ink-muted" />
                </div>

                <motion.button
                  whileHover={shouldReduceMotion ? undefined : { scale: 1.02 }}
                  whileTap={shouldReduceMotion ? undefined : { scale: 0.98 }}
                  type="button"
                  onClick={handleSignOut}
                  title="Sign Out of CyberShield"
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-ink-muted hover:text-error px-2.5 py-1.5 rounded-lg hover:bg-surface-1 transition-colors whitespace-nowrap select-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-error"
                >
                  <LogOut className="h-3.5 w-3.5 shrink-0" />
                  <span>Sign Out</span>
                </motion.button>
              </div>
            ) : (
              // Unauthenticated visitor on application route
              <div className="flex items-center gap-2">
                <Link
                  to="/login"
                  className="px-2.5 py-1 text-xs font-medium text-ink-muted hover:text-ink-dark hover:bg-surface-1/50 rounded-md transition-colors whitespace-nowrap select-none"
                >
                  Sign In
                </Link>
                <Link to="/signup">
                  <Button
                    variant="primary"
                    size="sm"
                    className="h-8 px-3.5 text-xs font-semibold rounded-lg shadow-none whitespace-nowrap shrink-0"
                  >
                    Get Started
                  </Button>
                </Link>
              </div>
            )}
          </div>

          {/* Mobile Navigation Trigger & Theme Toggle */}
          <div className="lg:hidden flex items-center gap-1.5">
            <ThemeToggle size="sm" />
            <motion.button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              whileTap={shouldReduceMotion ? undefined : { scale: 0.92 }}
              className="p-2 rounded-lg text-ink-muted hover:text-ink-primary hover:bg-surface-1 focus:outline-none focus-visible:ring-2 focus-visible:ring-cobalt min-h-[44px] min-w-[44px] flex items-center justify-center transition-colors"
              aria-label={mobileMenuOpen ? 'Close Navigation Menu' : 'Open Navigation Menu'}
              aria-expanded={mobileMenuOpen}
              aria-controls="mobile-navigation"
            >
              <AnimatePresence mode="wait" initial={false}>
                {mobileMenuOpen ? (
                  <motion.div
                    key="close"
                    initial={{ rotate: -90, opacity: 0 }}
                    animate={{ rotate: 0, opacity: 1 }}
                    exit={{ rotate: 90, opacity: 0 }}
                    transition={{ duration: 0.15 }}
                  >
                    <X className="h-5 w-5" />
                  </motion.div>
                ) : (
                  <motion.div
                    key="menu"
                    initial={{ rotate: 90, opacity: 0 }}
                    animate={{ rotate: 0, opacity: 1 }}
                    exit={{ rotate: -90, opacity: 0 }}
                    transition={{ duration: 0.15 }}
                  >
                    <Menu className="h-5 w-5" />
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.button>
          </div>
        </div>
      </div>

      {/* =========================================================================
          MOBILE NAVIGATION DRAWER
          Smoothly animated slide & expand with staggered link entries
          ========================================================================= */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            id="mobile-navigation"
            role="region"
            aria-label="Mobile Navigation"
            initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, height: 0 }}
            transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
            className="lg:hidden border-t border-hairline bg-canvas/98 backdrop-blur-xl px-4 pt-3 pb-6 space-y-2 shadow-modal overflow-hidden"
          >
            {/* Authenticated user status row */}
            {user && (
              <div className="px-3.5 py-2.5 rounded-lg bg-surface-1/60 border border-hairline text-xs text-ink-secondary flex items-center justify-between">
                <div className="flex items-center gap-2 truncate">
                  <UserIcon className="h-3.5 w-3.5 text-ink-muted shrink-0" />
                  <span className="truncate font-mono text-[11px]">{user.email}</span>
                </div>
                <span className="code-chip shrink-0">Authenticated</span>
              </div>
            )}

            {/* Navigation links list */}
            <div className="space-y-1 pt-1">
              {currentNavLinks.map((item, index) => {
                const active = isItemActive(item);
                const IconComponent = item.icon;

                const linkClasses = cn(
                  'flex items-center justify-between px-3.5 py-2.5 rounded-lg text-sm font-medium min-h-[44px] transition-colors',
                  active
                    ? 'bg-surface-1 text-ink-dark font-semibold border-l-2 border-ink-dark'
                    : 'text-ink-muted hover:text-ink-primary hover:bg-surface-1/60'
                );

                const itemContent = (
                  <>
                    <div className="flex items-center gap-2.5">
                      <IconComponent className={cn('h-4 w-4', active ? 'text-ink-dark' : 'text-ink-muted')} />
                      <span>{item.label}</span>
                    </div>
                    {active && (
                      <span className="text-[10px] uppercase font-mono font-bold tracking-wider px-1.5 py-0.5 rounded bg-surface-1 border border-hairline text-ink-dark">
                        Active
                      </span>
                    )}
                  </>
                );

                return (
                  <motion.div
                    key={item.id}
                    initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, x: -8 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.03, duration: 0.2 }}
                  >
                    {item.href ? (
                      <a
                        href={item.href}
                        onClick={() => setMobileMenuOpen(false)}
                        className={linkClasses}
                      >
                        {itemContent}
                      </a>
                    ) : (
                      <Link
                        to={item.to || '/app'}
                        onClick={() => setMobileMenuOpen(false)}
                        className={linkClasses}
                      >
                        {itemContent}
                      </Link>
                    )}
                  </motion.div>
                );
              })}
            </div>

            {/* Mobile Actions section */}
            <div className="pt-3 border-t border-hairline space-y-2">
              {isLanding ? (
                <>
                  <Link
                    to="/signup"
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex items-center justify-center w-full min-h-[44px] text-center px-4 py-2.5 text-sm font-semibold rounded-lg bg-ink-dark text-canvas hover:bg-ink-primary transition-colors"
                  >
                    Get Started
                  </Link>
                  <Link
                    to="/login"
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex items-center justify-center w-full min-h-[44px] text-center px-4 py-2.5 text-sm font-medium rounded-lg border border-hairline text-ink-primary hover:bg-surface-1 transition-colors"
                  >
                    Sign In
                  </Link>
                </>
              ) : (
                <>
                  <Link
                    to="/app/analyze"
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex items-center justify-center gap-2 w-full min-h-[44px] text-center px-4 py-2.5 text-sm font-semibold rounded-lg bg-ink-dark text-canvas hover:bg-ink-primary transition-colors"
                  >
                    <Search className="h-4 w-4" />
                    <span>Analyze Threat</span>
                  </Link>

                  {user && (
                    <button
                      type="button"
                      onClick={() => {
                        setMobileMenuOpen(false);
                        handleSignOut();
                      }}
                      className="w-full min-h-[44px] text-center px-4 py-2.5 text-sm font-medium text-error border border-error/30 rounded-lg hover:bg-error/10 transition-colors flex items-center justify-center gap-2"
                    >
                      <LogOut className="h-4 w-4" />
                      <span>Sign Out</span>
                    </button>
                  )}
                </>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.header>
  );
};
