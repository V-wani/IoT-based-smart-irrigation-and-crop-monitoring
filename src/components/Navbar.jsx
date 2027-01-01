import React, { useState } from 'react';
import { Droplets, Leaf, Menu, X } from 'lucide-react';

const NAV_LINKS = [
  { label: 'Home', href: '#home' },
  { label: '3D Model', href: '#model-section' },
  { label: 'System Architecture', href: '#architecture' },
  { label: 'Monitoring', href: '#monitoring' },
  { label: 'Working Principle', href: '#working-principle' },
  { label: 'Team', href: '#team' },
];

export default function Navbar({ paused }) {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-emerald-900/10 bg-white/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6 lg:px-8">
        {/* Logo */}
        <a href="#home" className="flex items-center gap-2.5">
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

        {/* Desktop Links */}
        <nav className="hidden items-center gap-6 lg:flex">
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="text-sm font-medium text-slate-600 transition hover:text-forest-900"
            >
              {link.label}
            </a>
          ))}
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
        <div className="border-t border-slate-200 bg-white px-4 py-3 lg:hidden">
          <div className="flex flex-col gap-2">
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className="rounded-lg px-3 py-2 text-sm font-medium text-slate-700 hover:bg-emerald-50 hover:text-forest-900"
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
