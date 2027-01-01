import React from 'react';
import { Droplets, Leaf } from 'lucide-react';
import { FOOTER_INFO } from '../data/projectConfig';

export default function Footer() {
  return (
    <footer className="border-t border-emerald-950 bg-forest-950 text-emerald-100">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-center">
          <div>
            <div className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-800 text-white">
                <Leaf className="h-4 w-4 text-emerald-300" />
                <Droplets className="h-3.5 w-3.5 text-sky-300" />
              </div>
              <span className="text-base font-extrabold text-white">{FOOTER_INFO.title}</span>
            </div>
            <p className="mt-2 text-xs text-emerald-200/90">
              Subject: {FOOTER_INFO.subject} • {FOOTER_INFO.department}
            </p>
            <p className="mt-0.5 text-xs text-emerald-300/80">
              {FOOTER_INFO.college} • Academic Year: {FOOTER_INFO.academicYear}
            </p>
          </div>

          <div className="max-w-md rounded-xl border border-emerald-800/70 bg-emerald-900/40 p-3.5 text-xs leading-relaxed text-emerald-200">
            <strong className="text-white">Simulation Disclaimer:</strong> {FOOTER_INFO.disclaimer}
          </div>
        </div>
      </div>
    </footer>
  );
}
