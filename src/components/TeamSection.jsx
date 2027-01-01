import React from 'react';
import { Award, BookOpen, Scale, Users } from 'lucide-react';
import { PATENT_PROJECT_INFO, TEAM_MEMBERS } from '../data/projectConfig';

export default function TeamSection() {
  return (
    <section id="team" className="border-t border-slate-200 bg-[#f6f8f6] py-14">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Academic Patent Project Information */}
        <div className="rounded-2xl border border-emerald-900/15 bg-white p-6 shadow-sm sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
            <div className="flex items-center gap-2.5">
              <div className="rounded-xl bg-forest-900 p-2.5 text-white">
                <Scale className="h-5 w-5" />
              </div>
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-emerald-700">
                  Patent Law for Engineers and Scientists
                </span>
                <h2 className="text-xl font-extrabold text-slate-900 sm:text-2xl">
                  Academic Patent Project Disclosure
                </h2>
              </div>
            </div>
            <span className="rounded-full border border-amber-300 bg-amber-50 px-3 py-1 text-xs font-bold text-amber-900">
              Academic Prototype • Not a Granted/Filed Patent
            </span>
          </div>

          <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
            <div className="space-y-4 lg:col-span-7">
              <div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  Title of Invention
                </h3>
                <p className="mt-1 text-base font-bold text-slate-900">
                  {PATENT_PROJECT_INFO.titleOfInvention}
                </p>
              </div>
              <div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  Field of Invention
                </h3>
                <p className="mt-1 text-sm text-slate-700">
                  {PATENT_PROJECT_INFO.fieldOfInvention}
                </p>
              </div>
              <div>
                <h3 className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-500">
                  <BookOpen className="h-3.5 w-3.5" /> Abstract
                </h3>
                <p className="mt-1 text-sm leading-relaxed text-slate-600">
                  {PATENT_PROJECT_INFO.abstract}
                </p>
              </div>
            </div>

            <div className="flex flex-col justify-between gap-4 lg:col-span-5">
              <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-5">
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-forest-900">
                  <Award className="h-4 w-4 text-emerald-700" />
                  Core Innovation
                </div>
                <p className="mt-2 text-sm font-semibold leading-relaxed text-forest-950">
                  &ldquo;{PATENT_PROJECT_INFO.coreInnovation}&rdquo;
                </p>
              </div>

              <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-xs leading-relaxed text-slate-600">
                {PATENT_PROJECT_INFO.academicNote}
              </div>
            </div>
          </div>
        </div>

        {/* Group Members */}
        <div className="mt-12">
          <div className="flex items-center gap-2">
            <Users className="h-5 w-5 text-forest-800" />
            <h2 className="text-2xl font-extrabold text-slate-900">Project Team Members</h2>
          </div>
          <p className="mt-1 text-sm text-slate-600">
            Department of Computer Engineering • Zeal College of Engineering and Research
          </p>

          <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {TEAM_MEMBERS.map((member) => (
              <div
                key={member.rollNumber}
                className="flex flex-col items-center rounded-2xl border border-slate-200 bg-white p-5 text-center shadow-sm transition hover:-translate-y-0.5 hover:border-emerald-300"
              >
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-forest-900 to-emerald-600 font-mono text-lg font-extrabold text-white shadow-sm">
                  {member.initials}
                </div>
                <h3 className="mt-3 text-sm font-bold text-slate-900">{member.name}</h3>
                <span className="mt-1 rounded-full bg-emerald-50 px-2.5 py-0.5 font-mono text-xs font-bold text-forest-900">
                  {member.rollNumber}
                </span>
                <p className="mt-2 text-[11px] text-slate-500">{member.role}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
