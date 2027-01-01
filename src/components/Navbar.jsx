import React, { useEffect, useRef, useState } from 'react';
import { Droplets, Leaf, Menu, X } from 'lucide-react';

const NAV_LINKS = [
  { id: 'home', label: 'Home', href: '#home' },
  { id: 'model-section', label: '3D Model', href: '#model-section' },
  { id: 'architecture', label: 'System Architecture', href: '#architecture' },
  { id: 'monitoring', label: 'Monitoring', href: '#monitoring' },
  { id: 'working-principle', label: 'Working Principle', href: '#working-principle' },
  { id: 'team', label: 'Team', href: '#team' },
];

export default function Navbar({ paused }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [activeId, setActiveId] = useState('home');
  const [indicatorStyle, setIndicatorStyle] = useState({ left: 0, width: 0, opacity: 0 });
  const navRef = useRef(null);
  const itemRefs = useRef({});

  // Update sliding indicator position whenever activeId changes
  useEffect(() => {
    const el = itemRefs.current[activeId];
    const container = navRef.current;
    if (el && container) {
      const elRect = el.getBoundingClientRect();
      const parentRect = container.getBoundingClientRect();
      setIndicatorStyle({
        left: elRect.left - parentRect.left,
        width: elRect.width,
        opacity: 1,
      });
    }
  }, [activeId]);

  // Track visible section on scroll
  useEffect(() => {
    const handleScroll = () => {
      const scrollY = window.scrollY + 140;
      for (let i = NAV_LINKS.length - 1; i >= 0; i--) {
        const sec = document.getElementById(NAV_LINKS[i].id);
        if (sec && sec.offsetTop <= scrollY) {
          setActiveId(NAV_LINKS[i].id);
          break;
        }
      }
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <header className="sticky top-0 z-40 border-b border-emerald-900/10 bg-white/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6 lg:px-8">
        {/* Logo */}
        <a href="#home" onClick={() => setActiveId('home')} className="flex items-center gap-2.5">
          <div className="relative flex h-9 w-9 items-center justify-center rounded-xl bg-forest-900 text-white shadow-sm">
            <Leaf className="h-4 w-4 -translate-x-0.5 text-emerald-300" />
            <Droplets className="h-3.5 w-3.5 translate-x-0.5 translate-y-1 text-sky-300" />
          </div>
          <div>
            <span className="text-lg font-extrabold tracking-tight text-forest-950">
              AquaGrow
            </span>
            <span className="hidden sm:inline-block ml-2 rounded-md bg-emerald-100 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-forest-800">
              Digital IoT Sim
            </span>
          </div>
        </a>

        {/* Desktop Links with single sliding active indicator */}
        <nav ref={navRef} className="relative hidden items-center gap-1 lg:flex">
          <span
            className="pointer-events-none absolute bottom-0 h-0.5 rounded-full bg-forest-900 transition-all duration-300 ease-out"
            style={{
              left: `${indicatorStyle.left}px`,
              width: `${indicatorStyle.width}px`,
              opacity: indicatorStyle.opacity,
            }}
          />
          {NAV_LINKS.map((link) => {
            const active = activeId === link.id;
            return (
              <a
                key={link.href}
                ref={(el) => {
                  itemRefs.current[link.id] = el;
                }}
                href={link.href}
                onClick={() => setActiveId(link.id)}
                className={`rounded-lg px-3 py-1.5 text-sm font-medium transition-colors duration-200 ${
                  active
                    ? 'font-semibold text-forest-950'
                    : 'text-slate-600 hover:text-forest-900'
                }`}
              >
                {link.label}
              </a>
            );
          })}
        </nav>

        {/* Status Indicator + Mobile Menu Toggle */}
        <div className="flex items-center gap-3">
          <div className="inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-semibold text-forest-900">
            <span
              className={`h-2 w-2 rounded-full ${
                paused ? 'bg-amber-500' : 'bg-emerald-500 animate-pulse'
              }`}
            />
            <span>{paused ? 'Simulation Paused' : 'Simulation Online'}</span>
          </div>

          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            className="rounded-lg p-1.5 text-slate-600 hover:bg-slate-100 lg:hidden"
            aria-label="Toggle Menu"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      {mobileOpen && (
        <div className="animate-popover border-t border-slate-200 bg-white px-4 py-3 lg:hidden">
          <div className="flex flex-col gap-1">
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => {
                  setActiveId(link.id);
                  setMobileOpen(false);
                }}
                className={`rounded-lg px-3 py-2 text-sm font-medium transition ${
                  activeId === link.id
                    ? 'bg-emerald-50 font-semibold text-forest-900'
                    : 'text-slate-700 hover:bg-emerald-50 hover:text-forest-900'
                }`}
              >
                {link.label}
              </a>
            ))}
          </div>
        </div>
      )}
    </header>
  );
}
