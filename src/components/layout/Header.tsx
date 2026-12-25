import React, { useState, useEffect, useCallback } from 'react';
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
  ArrowRight,
} from 'lucide-react';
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
  const [activeSection, setActiveSection] = useState<string>('');
  const [isScrolled, setIsScrolled] = useState(false);

  const location = useLocation();
  const navigate = useNavigate();
  const { user } = useAuth();

  const isLanding = variant === 'landing';

  const appNavLinks: NavItem[] = [
    { id: 'analyze', to: '/app/analyze', label: 'Analyze Threats', icon: Search },
    { id: 'incident', to: '/app/incident-response', label: 'Incident Response', icon: ShieldAlert },
    { id: 'awareness', to: '/app/awareness', label: 'Awareness Center', icon: BookOpen },
    { id: 'safety', to: '/app/safety-guide', label: 'Safety & 1930 Guide', icon: LifeBuoy },
    { id: 'training', to: '/app/training', label: 'Training & Quizzes', icon: Award },
    { id: 'about', to: '/app/about', label: 'About & Privacy', icon: Info },
  ];

  const landingNavLinks: NavItem[] = [
    { id: 'hero', href: '#hero', label: 'Overview', icon: Shield },
    { id: 'visible-threat', href: '#visible-threat', label: 'Forensics', icon: Search },
    { id: 'capabilities', href: '#capabilities', label: 'Capabilities', icon: ShieldAlert },
    { id: 'evidence-pipeline', href: '#evidence-pipeline', label: 'How It Works', icon: BookOpen },
    { id: 'risk-assessment', href: '#risk-assessment', label: 'Risk Model', icon: Award },
    { id: 'final-cta', href: '#final-cta', label: 'Safety', icon: LifeBuoy },
  ];

  const currentNavLinks = isLanding ? landingNavLinks : appNavLinks;

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 12);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    if (!isLanding) return;

    const sectionIds = [
      'hero',
      'visible-threat',
      'capabilities',
      'evidence-pipeline',
      'risk-assessment',
      'final-cta',
    ];

    const handleScrollSpy = () => {
      const scrollPosition = window.scrollY + 140;
      for (let i = sectionIds.length - 1; i >= 0; i--) {
        const el = document.getElementById(sectionIds[i]);
        if (el && scrollPosition >= el.offsetTop) {
          setActiveSection(`#${sectionIds[i]}`);
          return;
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

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && mobileMenuOpen) {
        setMobileMenuOpen(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [mobileMenuOpen]);

  useEffect(() => {
    setMobileMenuOpen(false);
  }, [location.pathname]);

  const isItemActive = useCallback(
    (item: NavItem) => {
      if (isLanding) {
        return activeSection === item.href;
      }
      if (item.to === '/app/analyze') {
        return (
          location.pathname === '/app/analyze' ||
          location.pathname.startsWith('/app/analyze/') ||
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
    <header
      className={cn(
        'sticky top-0 z-50 bg-surface/95 backdrop-blur-md transition-all duration-[180ms] ease-tessel',
        isScrolled
          ? 'border-b border-outline-variant shadow-sticky-nav'
          : 'border-b border-outline-variant/60',
        className
      )}
    >
      {/* Emergency Helpline Safety Banner on App Routes */}
      {!isLanding && (
        <div
          id="safety-banner"
          className="bg-surface-container-low border-b border-outline-variant text-on-surface text-xs py-1.5 px-gutter text-center hidden md:flex flex-wrap items-center justify-center gap-2"
        >
          <AlertOctagon className="h-3.5 w-3.5 text-primary shrink-0" />
          <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-on-surface-variant">
            Facing an active digital arrest scam or urgent financial fraud? Dial National Helpline{' '}
            <strong className="underline text-primary">1930</strong> immediately.
          </span>
          <a
            href="tel:1930"
            className="ml-1 sm:ml-2 inline-flex items-center gap-1 bg-primary text-on-primary font-mono px-2.5 py-0.5 rounded-xs text-[10px] font-medium uppercase tracking-[0.12em] hover:opacity-90 transition-opacity shrink-0"
          >
            <PhoneCall className="h-3 w-3" />
            <span>Call 1930</span>
          </a>
        </div>
      )}

      {/* Main Navigation Bar (Full width so brand logo stays in the left corner) */}
      <div className="w-full px-4 sm:px-6">
        <div className="flex items-center justify-between h-16 gap-4">
          {/* Brand Logo Lockup (Left Corner) */}
          <Link
            to={isLanding ? '/' : '/app'}
            className="flex items-center gap-2 sm:gap-2.5 group select-none shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-vermilion"
            aria-label="CyberShield Home"
          >
            <div className="h-8 w-8 rounded bg-surface-container border border-outline-variant flex items-center justify-center text-primary group-hover:border-vermilion transition-colors duration-[180ms] ease-tessel shrink-0">
              <Shield className="h-4 w-4" />
            </div>
            <span className="font-sans font-medium text-base sm:text-title-lg text-text-primary whitespace-nowrap tracking-tight">
              CyberShield
            </span>
          </Link>

          {/* Desktop Navigation Links (Centered with breathing room on both sides) */}
          <nav
            className="hidden xl:flex flex-1 min-w-0 items-center justify-center gap-4 2xl:gap-6 px-3 2xl:px-6"
            aria-label="Main Navigation"
          >
            {currentNavLinks.map((item) => {
              const active = isItemActive(item);
              const linkClasses = cn(
                'relative py-1.5 text-xs 2xl:text-[13px] font-mono font-semibold uppercase tracking-[0.08em] 2xl:tracking-[0.12em] transition-colors duration-[180ms] ease-tessel inline-flex items-center gap-1.5 select-none whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-vermilion border-b-2',
                active
                  ? 'text-primary border-vermilion font-bold'
                  : 'text-on-surface/85 border-transparent hover:text-primary'
              );

              if (item.href) {
                return (
                  <a key={item.id} href={item.href} className={linkClasses}>
                    <span>{item.label}</span>
                  </a>
                );
              }

              return (
                <Link key={item.id} to={item.to || '/app'} className={linkClasses}>
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>

          {/* Desktop Right Controls */}
          <div className="hidden sm:flex items-center gap-3 shrink-0">
            <ThemeToggle size="sm" />
            <div className="h-4 w-px bg-outline-variant" />

            {isLanding ? (
              <div className="flex items-center gap-3">
                <Link
                  to="/login"
                  className="px-2.5 py-1.5 font-mono text-xs 2xl:text-[13px] font-semibold uppercase tracking-[0.1em] text-on-surface/85 hover:text-primary transition-colors whitespace-nowrap select-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-vermilion"
                >
                  Sign In
                </Link>
                <Link to="/signup">
                  <Button variant="primary" size="sm" className="gap-1.5 whitespace-nowrap">
                    <span>Get Started</span>
                    <ArrowRight className="h-3.5 w-3.5 transition-transform duration-[180ms] ease-tessel group-hover:translate-x-0.5" />
                  </Button>
                </Link>
              </div>
            ) : user ? (
              <button
                type="button"
                onClick={handleSignOut}
                title="Sign Out of CyberShield"
                aria-label="Sign Out of CyberShield"
                className="h-8 w-8 rounded-none border border-outline-variant bg-surface-container flex items-center justify-center text-on-surface-variant hover:text-error hover:border-error/50 transition-colors select-none shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-error"
              >
                <LogOut className="h-4 w-4 shrink-0" />
              </button>
            ) : (
              <div className="flex items-center gap-3">
                <Link
                  to="/login"
                  className="px-2.5 py-1.5 font-mono text-xs 2xl:text-[13px] font-semibold uppercase tracking-[0.1em] text-on-surface/85 hover:text-primary transition-colors whitespace-nowrap select-none"
                >
                  Sign In
                </Link>
                <Link to="/signup">
                  <Button variant="primary" size="sm" className="whitespace-nowrap">
                    Get Started
                  </Button>
                </Link>
              </div>
            )}
          </div>

          {/* Mobile & Tablet Navigation Trigger & Theme Toggle */}
          <div className="xl:hidden flex items-center gap-2">
            <ThemeToggle size="sm" className="sm:hidden" />
            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              className="p-2 rounded-none border border-outline-variant bg-surface-container text-on-surface-variant hover:text-on-surface hover:border-vermilion focus:outline-none focus-visible:ring-2 focus-visible:ring-vermilion min-h-[40px] min-w-[40px] flex items-center justify-center transition-colors"
              aria-label={mobileMenuOpen ? 'Close Navigation Menu' : 'Open Navigation Menu'}
              aria-expanded={mobileMenuOpen}
              aria-controls="mobile-navigation"
            >
              {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile & Tablet Navigation Drawer */}
      {mobileMenuOpen && (
        <div
          id="mobile-navigation"
          role="region"
          aria-label="Mobile Navigation"
          className="xl:hidden border-t border-outline-variant bg-surface-container-lowest px-4 sm:px-gutter pt-3 pb-6 space-y-2 animate-stage-in"
        >
          {user && (
            <div className="px-3.5 py-2.5 rounded-none bg-surface-container border border-outline-variant text-xs text-on-surface-variant flex items-center justify-between">
              <div className="flex items-center gap-2 truncate">
                <UserIcon className="h-3.5 w-3.5 text-primary shrink-0" />
                <span className="truncate font-mono text-[11px] text-on-surface">{user.email}</span>
              </div>
              <span className="code-chip shrink-0">Authenticated</span>
            </div>
          )}

          <div className="space-y-1 pt-1">
            {currentNavLinks.map((item) => {
              const active = isItemActive(item);
              const IconComponent = item.icon;

              const linkClasses = cn(
                'flex items-center justify-between px-3.5 py-2.5 rounded-none text-mono-lg font-mono uppercase tracking-[0.12em] font-medium min-h-[44px] transition-colors border',
                active
                  ? 'bg-surface-container text-primary border-vermilion'
                  : 'text-on-surface-variant border-transparent hover:text-on-surface hover:bg-surface-container/60'
              );

              const itemContent = (
                <>
                  <div className="flex items-center gap-2.5">
                    <IconComponent className={cn('h-4 w-4', active ? 'text-primary' : 'text-on-surface-variant')} />
                    <span>{item.label}</span>
                  </div>
                  {active && (
                    <span className="text-mono-sm uppercase font-mono font-medium px-1.5 py-0.5 rounded-xs bg-surface-container-low border border-outline-variant text-primary">
                      Active
                    </span>
                  )}
                </>
              );

              return item.href ? (
                <a
                  key={item.id}
                  href={item.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className={linkClasses}
                >
                  {itemContent}
                </a>
              ) : (
                <Link
                  key={item.id}
                  to={item.to || '/app'}
                  onClick={() => setMobileMenuOpen(false)}
                  className={linkClasses}
                >
                  {itemContent}
                </Link>
              );
            })}
          </div>

          <div className="pt-3 border-t border-outline-variant space-y-2">
            {isLanding ? (
              <>
                <Link
                  to="/signup"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center justify-center w-full min-h-[44px] px-4 py-2.5 text-mono-lg font-mono font-medium uppercase tracking-[0.14em] rounded-none bg-primary text-on-primary hover:opacity-90 transition-opacity"
                >
                  Get Started
                </Link>
                <Link
                  to="/login"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center justify-center w-full min-h-[44px] px-4 py-2.5 text-mono-lg font-mono font-medium uppercase tracking-[0.14em] rounded-none border border-outline-variant text-on-surface hover:border-vermilion transition-colors"
                >
                  Sign In
                </Link>
              </>
            ) : (
              <>
                <Link
                  to="/app/analyze"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center justify-center gap-2 w-full min-h-[44px] px-4 py-2.5 text-mono-lg font-mono font-medium uppercase tracking-[0.14em] rounded-none bg-primary text-on-primary hover:opacity-90 transition-opacity"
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
                    className="w-full min-h-[44px] px-4 py-2.5 text-sm font-mono font-medium text-on-error-container bg-error-container/50 border border-error/40 rounded hover:bg-error-container transition-colors flex items-center justify-center gap-2"
                  >
                    <LogOut className="h-4 w-4" />
                    <span>Sign Out</span>
                  </button>
                )}
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
};
