import { useState } from 'react';
import {
  CheckSquare,
  Square,
  Clock,
  ExternalLink,
  BookOpen,
  Compass,
} from 'lucide-react';
import { useApp } from '../context/AppContext';

const HORIZONS = [
  { key: '7-day', title: '7-Day Plan', subtitle: 'Quick foundational wins' },
  { key: '15-day', title: '15-Day Plan', subtitle: 'Practical exercises & mini-builds' },
  { key: '30-day', title: '30-Day Plan', subtitle: 'Portfolio & deployment depth' },
];

export function RoadmapPage() {
  const { roadmap, toggleRoadmapTask } = useApp();
  const [selectedHorizon, setSelectedHorizon] = useState('all');

  const totalTasks = roadmap.length;
  const completedTasks = roadmap.filter((t) => t.completed).length;
  const remainingTasks = totalTasks - completedTasks;
  const progressPercent = totalTasks ? Math.round((completedTasks / totalTasks) * 100) : 0;

  const visibleHorizons =
    selectedHorizon === 'all'
      ? HORIZONS
      : HORIZONS.filter((h) => h.key === selectedHorizon);

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-brand-blue">
            Skill Development Roadmap
          </p>
          <h1 className="mt-1 font-display text-2xl font-bold text-slate-900 sm:text-3xl">
            Personalized 7 / 15 / 30-Day Plan
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Targeted tasks generated from your identified skill gaps and weak evidence areas.
          </p>
        </div>
      </div>

      {/* Progress Summary */}
      <div className="card p-6">
        <div className="grid grid-cols-1 items-center gap-6 md:grid-cols-12">
          <div className="md:col-span-6">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Overall Readiness Development
            </p>
            <div className="mt-2 flex items-baseline gap-3">
              <span className="font-display text-4xl font-extrabold text-slate-900">
                {progressPercent}%
              </span>
              <span className="text-sm text-slate-500">complete</span>
            </div>
            <div className="mt-3 h-3 w-full overflow-hidden rounded-full bg-slate-100">
              <div
                className="h-full rounded-full bg-gradient-to-r from-brand-blue via-brand-violet to-brand-cyan transition-all duration-500"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3 md:col-span-6">
            <div className="rounded-xl bg-slate-50 p-4 text-center">
              <p className="font-display text-2xl font-extrabold text-slate-900">{totalTasks}</p>
              <p className="mt-0.5 text-xs text-slate-500">Total Tasks</p>
            </div>
            <div className="rounded-xl bg-emerald-50 p-4 text-center">
              <p className="font-display text-2xl font-extrabold text-emerald-700">
                {completedTasks}
              </p>
              <p className="mt-0.5 text-xs text-emerald-700">Completed</p>
            </div>
            <div className="rounded-xl bg-blue-50 p-4 text-center">
              <p className="font-display text-2xl font-extrabold text-brand-blue">
                {remainingTasks}
              </p>
              <p className="mt-0.5 text-xs text-brand-blue">Remaining</p>
            </div>
          </div>
        </div>
      </div>

      {/* Horizon Filter */}
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setSelectedHorizon('all')}
          className={`rounded-xl border px-3.5 py-2 text-xs font-semibold transition-colors ${
            selectedHorizon === 'all'
              ? 'border-brand-blue bg-blue-50 text-brand-blue'
              : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
          }`}
        >
          All Horizons
        </button>
        {HORIZONS.map((h) => (
          <button
            key={h.key}
            type="button"
            onClick={() => setSelectedHorizon(h.key)}
            className={`rounded-xl border px-3.5 py-2 text-xs font-semibold transition-colors ${
              selectedHorizon === h.key
                ? 'border-brand-blue bg-blue-50 text-brand-blue'
                : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
            }`}
          >
            {h.title}
          </button>
        ))}
      </div>

      {/* Horizon Sections */}
      <div className="space-y-8">
        {visibleHorizons.map((horizon) => {
          const tasks = roadmap.filter((t) => t.horizon === horizon.key);
          const done = tasks.filter((t) => t.completed).length;

          return (
            <section key={horizon.key} className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-50 text-brand-blue">
                    <Compass className="h-4 w-4" />
                  </div>
                  <div>
                    <h2 className="text-lg font-bold text-slate-900">{horizon.title}</h2>
                    <p className="text-xs text-slate-500">{horizon.subtitle}</p>
                  </div>
                </div>
                <span className="text-xs font-semibold text-slate-600">
                  {done} / {tasks.length} completed
                </span>
              </div>

              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                {tasks.map((task) => (
                  <div
                    key={task.id}
                    className={`card flex flex-col p-5 transition-all ${
                      task.completed ? 'bg-slate-50/70 opacity-85' : ''
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <button
                        type="button"
                        onClick={() => toggleRoadmapTask(task.id)}
                        className="mt-0.5 shrink-0 text-brand-blue focus:outline-none"
                        aria-label={`Mark "${task.title}" as ${task.completed ? 'incomplete' : 'complete'}`}
                      >
                        {task.completed ? (
                          <CheckSquare className="h-5 w-5 text-emerald-600" />
                        ) : (
                          <Square className="h-5 w-5 text-slate-400 hover:text-brand-blue" />
                        )}
                      </button>

                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="badge bg-blue-50 text-brand-blue">{task.skill}</span>
                          <span
                            className={`badge ${
                              task.priority === 'High'
                                ? 'bg-rose-50 text-rose-700'
                                : 'bg-amber-50 text-amber-700'
                            }`}
                          >
                            {task.priority} priority
                          </span>
                        </div>

                        <h3
                          className={`mt-2.5 text-sm font-bold ${
                            task.completed ? 'text-slate-500 line-through' : 'text-slate-900'
                          }`}
                        >
                          {task.title}
                        </h3>
                        <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                          {task.description}
                        </p>

                        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3 text-xs">
                          <span className="inline-flex items-center gap-1.5 text-slate-500">
                            <Clock className="h-3.5 w-3.5" />
                            Est. {task.duration}
                          </span>
                          <div className="flex flex-wrap gap-2">
                            {task.resources.map((res) => (
                              <a
                                key={res.url}
                                href={res.url}
                                target="_blank"
                                rel="noreferrer"
                                className="inline-flex items-center gap-1 font-semibold text-brand-blue hover:underline"
                              >
                                <BookOpen className="h-3.5 w-3.5" />
                                {res.label}
                                <ExternalLink className="h-3 w-3" />
                              </a>
                            ))}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}
