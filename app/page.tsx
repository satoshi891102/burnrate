"use client";

import { useState, useEffect, useRef, useCallback } from "react";

/* ─── Salary presets ─── */
const roles = [
  { title: "Intern", hourly: 20, color: "#6EE7B7" },
  { title: "Junior Dev", hourly: 38, color: "#34D399" },
  { title: "Senior Dev", hourly: 72, color: "#10B981" },
  { title: "Designer", hourly: 55, color: "#8B5CF6" },
  { title: "Product Manager", hourly: 65, color: "#3B82F6" },
  { title: "Engineering Manager", hourly: 90, color: "#F59E0B" },
  { title: "Director", hourly: 110, color: "#EC4899" },
  { title: "VP", hourly: 145, color: "#EF4444" },
  { title: "C-Suite", hourly: 200, color: "#DC2626" },
  { title: "Custom", hourly: 0, color: "#6B7280" },
];

interface Attendee {
  id: string;
  title: string;
  hourly: number;
  color: string;
}

type Phase = "setup" | "running" | "receipt";

function formatMoney(cents: number): string {
  const dollars = cents / 100;
  if (dollars < 1) return `$${dollars.toFixed(3)}`;
  if (dollars < 100) return `$${dollars.toFixed(2)}`;
  if (dollars < 1000) return `$${dollars.toFixed(1)}`;
  return `$${Math.round(dollars).toLocaleString()}`;
}

function formatTime(seconds: number): string {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = seconds % 60;
  if (h > 0) return `${h}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

/* ─── Flame particle ─── */
function FlameParticle({ x, delay }: { x: number; delay: number }) {
  return (
    <div
      className="absolute bottom-0 w-2 h-2 rounded-full opacity-0"
      style={{
        left: `${x}%`,
        background: `hsl(${20 + Math.random() * 30}, 100%, ${50 + Math.random() * 20}%)`,
        animation: `flame 2s ease-out ${delay}s infinite`,
      }}
    />
  );
}

/* ─── Burning money animation ─── */
function BurningMoney({ costPerSecondCents, totalCents }: { costPerSecondCents: number; totalCents: number }) {
  const intensity = Math.min(1, costPerSecondCents / 500); // normalize to 0-1

  return (
    <div className="relative h-8 overflow-hidden">
      {Array.from({ length: Math.ceil(intensity * 20) + 3 }).map((_, i) => (
        <FlameParticle key={i} x={10 + Math.random() * 80} delay={Math.random() * 2} />
      ))}
      <style jsx>{`
        @keyframes flame {
          0% { opacity: 0; transform: translateY(0) scale(1); }
          20% { opacity: 0.8; }
          100% { opacity: 0; transform: translateY(-40px) scale(0.3); }
        }
      `}</style>
    </div>
  );
}

/* ─── Main ─── */
export default function BurnRate() {
  const [phase, setPhase] = useState<Phase>("setup");
  const [attendees, setAttendees] = useState<Attendee[]>([]);
  const [meetingName, setMeetingName] = useState("");
  const [customHourly, setCustomHourly] = useState("");
  const [elapsed, setElapsed] = useState(0);
  const [totalCents, setTotalCents] = useState(0);
  const [showAddMenu, setShowAddMenu] = useState(false);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const startTimeRef = useRef<number>(0);
  const addMenuRef = useRef<HTMLDivElement>(null);

  // Close dropdown on outside click
  useEffect(() => {
    if (!showAddMenu) return;
    const handler = (e: MouseEvent) => {
      if (addMenuRef.current && !addMenuRef.current.contains(e.target as Node)) {
        setShowAddMenu(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [showAddMenu]);

  // Cost per second in cents
  const costPerSecondCents = attendees.reduce((sum, a) => sum + (a.hourly * 100) / 3600, 0);

  const addAttendee = (role: typeof roles[0], customRate?: number) => {
    const hourly = role.title === "Custom" ? (customRate || 50) : role.hourly;
    setAttendees([...attendees, {
      id: Math.random().toString(36).slice(2),
      title: role.title === "Custom" ? `Custom ($${hourly}/hr)` : role.title,
      hourly,
      color: role.color,
    }]);
    setShowAddMenu(false);
    setCustomHourly("");
  };

  const removeAttendee = (id: string) => {
    setAttendees(attendees.filter(a => a.id !== id));
  };

  const startMeeting = () => {
    if (attendees.length === 0) return;
    setPhase("running");
    startTimeRef.current = Date.now();
    setElapsed(0);
    setTotalCents(0);
  };

  const stopMeeting = () => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
    setPhase("receipt");
  };

  const resetMeeting = () => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
    setPhase("setup");
    setElapsed(0);
    setTotalCents(0);
  };

  // Timer effect
  useEffect(() => {
    if (phase === "running") {
      timerRef.current = setInterval(() => {
        const now = Date.now();
        const secs = Math.floor((now - startTimeRef.current) / 1000);
        setElapsed(secs);
        setTotalCents(Math.round(costPerSecondCents * secs));
      }, 50);
      return () => { if (timerRef.current) clearInterval(timerRef.current); };
    }
  }, [phase, costPerSecondCents]);

  // Share receipt
  const handleShare = async () => {
    const text = `🔥 Meeting receipt from BurnRate\n\n${meetingName ? `"${meetingName}"\n` : ""}${attendees.length} attendees · ${formatTime(elapsed)}\nTotal cost: ${formatMoney(totalCents)}\n\nThis meeting could've been an email.\nhttps://burnrate-app.vercel.app`;

    if (navigator.share) {
      try { await navigator.share({ title: "BurnRate Receipt", text }); } catch {}
    } else {
      await navigator.clipboard.writeText(text);
    }
  };

  return (
    <div className="min-h-screen flex flex-col">
      {/* ─── SETUP ─── */}
      {phase === "setup" && (
        <div className="flex-1 flex flex-col">
          {/* Header */}
          <header className="border-b border-white/5 px-6 py-5">
            <div className="max-w-2xl mx-auto flex items-center justify-between">
              <div>
                <h1 className="text-2xl font-black tracking-tight">
                  Burn<span className="text-orange-500">Rate</span>
                </h1>
                <p className="text-xs text-gray-500 mt-0.5">How much is this meeting costing?</p>
              </div>
              {attendees.length > 0 && (
                <div className="text-right">
                  <div className="text-xs text-gray-500">Burn rate</div>
                  <div className="text-orange-400 font-mono font-bold">
                    ${(costPerSecondCents / 100 * 60).toFixed(2)}/min
                  </div>
                </div>
              )}
            </div>
          </header>

          <main className="flex-1 max-w-2xl mx-auto w-full px-6 py-8">
            {/* Meeting name */}
            <input
              type="text"
              value={meetingName}
              onChange={(e) => setMeetingName(e.target.value)}
              placeholder="Meeting name (optional)"
              className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white placeholder-gray-600 focus:outline-none focus:border-orange-500/50 transition-colors mb-6 text-sm"
            />

            {/* Attendees list */}
            <div className="space-y-2 mb-6">
              {attendees.map((a, i) => (
                <div
                  key={a.id}
                  className="flex items-center justify-between px-4 py-3 rounded-xl bg-white/5 border border-white/5 group hover:border-white/10 transition-colors"
                  style={{ animationDelay: `${i * 50}ms` }}
                >
                  <div className="flex items-center gap-3">
                    <div className="w-3 h-3 rounded-full" style={{ background: a.color }} />
                    <span className="text-sm font-medium">{a.title}</span>
                  </div>
                  <div className="flex items-center gap-4">
                    <span className="text-sm text-gray-500 font-mono">${a.hourly}/hr</span>
                    <button
                      onClick={() => removeAttendee(a.id)}
                      className="text-gray-600 hover:text-red-400 transition-colors sm:opacity-0 sm:group-hover:opacity-100"
                    >
                      ×
                    </button>
                  </div>
                </div>
              ))}
              {attendees.length === 0 && (
                <div className="text-center py-8 text-gray-600">
                  <div className="text-4xl mb-3">👥</div>
                  <p className="text-sm mb-6">Add attendees to calculate the burn rate</p>

                  {/* Quick presets */}
                  <div className="text-left">
                    <p className="text-xs uppercase tracking-wider text-gray-600 mb-3 text-center">Quick start — common meetings</p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {[
                        { name: "Daily Standup", attendees: [
                          { title: "Engineering Manager", hourly: 90, color: "#F59E0B" },
                          { title: "Senior Dev", hourly: 72, color: "#10B981" },
                          { title: "Senior Dev", hourly: 72, color: "#10B981" },
                          { title: "Junior Dev", hourly: 38, color: "#34D399" },
                          { title: "Junior Dev", hourly: 38, color: "#34D399" },
                        ]},
                        { name: "Sprint Planning", attendees: [
                          { title: "Product Manager", hourly: 65, color: "#3B82F6" },
                          { title: "Engineering Manager", hourly: 90, color: "#F59E0B" },
                          { title: "Senior Dev", hourly: 72, color: "#10B981" },
                          { title: "Senior Dev", hourly: 72, color: "#10B981" },
                          { title: "Designer", hourly: 55, color: "#8B5CF6" },
                          { title: "Junior Dev", hourly: 38, color: "#34D399" },
                        ]},
                        { name: "All-Hands (20 ppl)", attendees: [
                          { title: "C-Suite", hourly: 200, color: "#DC2626" },
                          { title: "VP", hourly: 145, color: "#EF4444" },
                          { title: "Director", hourly: 110, color: "#EC4899" },
                          { title: "Director", hourly: 110, color: "#EC4899" },
                          ...Array(6).fill({ title: "Senior Dev", hourly: 72, color: "#10B981" }),
                          ...Array(5).fill({ title: "Junior Dev", hourly: 38, color: "#34D399" }),
                          ...Array(3).fill({ title: "Designer", hourly: 55, color: "#8B5CF6" }),
                          ...Array(2).fill({ title: "Product Manager", hourly: 65, color: "#3B82F6" }),
                        ]},
                        { name: "1:1 with Manager", attendees: [
                          { title: "Engineering Manager", hourly: 90, color: "#F59E0B" },
                          { title: "Senior Dev", hourly: 72, color: "#10B981" },
                        ]},
                      ].map((preset) => {
                        const totalHourly = preset.attendees.reduce((s, a) => s + a.hourly, 0);
                        return (
                          <button
                            key={preset.name}
                            onClick={() => {
                              setMeetingName(preset.name);
                              setAttendees(preset.attendees.map(a => ({ ...a, id: Math.random().toString(36).slice(2) })));
                            }}
                            className="flex items-center justify-between px-4 py-3 rounded-xl bg-white/5 border border-white/5 hover:border-orange-500/30 transition-all text-left group"
                          >
                            <div>
                              <div className="text-sm font-medium text-gray-300 group-hover:text-white transition-colors">{preset.name}</div>
                              <div className="text-xs text-gray-600">{preset.attendees.length} people</div>
                            </div>
                            <div className="text-xs text-orange-400/60 font-mono group-hover:text-orange-400 transition-colors">
                              ${Math.round(totalHourly / 60)}/min
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Add attendee */}
            <div className="relative" ref={addMenuRef}>
              <button
                onClick={() => setShowAddMenu(!showAddMenu)}
                className="w-full py-3 border-2 border-dashed border-white/10 rounded-xl text-sm text-gray-500 hover:text-white hover:border-white/20 transition-all"
              >
                + Add Attendee
              </button>

              {showAddMenu && (
                <div className="absolute top-full left-0 right-0 mt-2 bg-[#141414] border border-white/10 rounded-xl overflow-hidden shadow-2xl z-10 animate-fadeIn">
                  <div className="p-2 max-h-80 overflow-y-auto">
                    {roles.map((role) => (
                      role.title === "Custom" ? (
                        <div key={role.title} className="px-3 py-2">
                          <div className="flex gap-2">
                            <input
                              type="number"
                              value={customHourly}
                              onChange={(e) => setCustomHourly(e.target.value)}
                              placeholder="Custom $/hr"
                              min="1"
                              className="flex-1 px-3 py-2 bg-white/5 border border-white/10 rounded-lg text-sm text-white placeholder-gray-600 focus:outline-none focus:border-orange-500/50"
                              autoFocus={false}
                            />
                            <button
                              onClick={() => customHourly && parseFloat(customHourly) > 0 && addAttendee(role, parseFloat(customHourly))}
                              className="px-4 py-2 bg-orange-500 text-black rounded-lg text-sm font-semibold hover:bg-orange-400 transition-colors"
                            >
                              Add
                            </button>
                          </div>
                        </div>
                      ) : (
                        <button
                          key={role.title}
                          onClick={() => addAttendee(role)}
                          className="w-full flex items-center justify-between px-3 py-2.5 rounded-lg hover:bg-white/5 transition-colors"
                        >
                          <div className="flex items-center gap-3">
                            <div className="w-2.5 h-2.5 rounded-full" style={{ background: role.color }} />
                            <span className="text-sm">{role.title}</span>
                          </div>
                          <span className="text-xs text-gray-500 font-mono">${role.hourly}/hr</span>
                        </button>
                      )
                    ))}
                  </div>
                  <div className="border-t border-white/5 p-2">
                    <button
                      onClick={() => setShowAddMenu(false)}
                      className="w-full py-2 text-xs text-gray-500 hover:text-white transition-colors"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Quick add */}
            {attendees.length > 0 && (
              <div className="mt-6 p-4 rounded-xl bg-orange-500/5 border border-orange-500/10">
                <div className="flex justify-between text-sm mb-2">
                  <span className="text-gray-400">{attendees.length} attendee{attendees.length !== 1 ? "s" : ""}</span>
                  <span className="text-orange-400 font-mono font-bold">
                    ${(costPerSecondCents / 100 * 3600).toFixed(0)}/hr combined
                  </span>
                </div>
                <div className="flex justify-between text-xs text-gray-500">
                  <span>Per minute: ${(costPerSecondCents / 100 * 60).toFixed(2)}</span>
                  <span>Per second: ${(costPerSecondCents / 100).toFixed(3)}</span>
                </div>
              </div>
            )}
          </main>

          {/* Start button */}
          <div className="p-6 border-t border-white/5">
            <div className="max-w-2xl mx-auto">
              <button
                onClick={startMeeting}
                disabled={attendees.length === 0}
                className="w-full py-5 bg-orange-500 hover:bg-orange-400 disabled:opacity-30 disabled:cursor-not-allowed text-black rounded-2xl text-lg font-black transition-all hover:scale-[1.01] active:scale-[0.99]"
              >
                🔥 Start Burning Money
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ─── RUNNING ─── */}
      {phase === "running" && (
        <div className="flex-1 flex flex-col items-center justify-center px-6 relative overflow-hidden">
          {/* Background glow */}
          <div
            className="absolute inset-0 opacity-20"
            style={{
              background: `radial-gradient(circle at 50% 60%, ${
                totalCents > 100000 ? "#ef4444" : totalCents > 50000 ? "#f59e0b" : "#f97316"
              } 0%, transparent 60%)`,
              transition: "background 2s ease",
            }}
          />

          {/* Flames */}
          <BurningMoney costPerSecondCents={costPerSecondCents} totalCents={totalCents} />

          {/* Timer */}
          <div className="text-center relative z-10">
            <div className="text-sm text-gray-500 mb-2 uppercase tracking-widest">
              {meetingName || "Meeting"} in progress
            </div>

            {/* Big money display */}
            <div
              className="font-mono font-black tracking-tight leading-none transition-all"
              style={{
                fontSize: totalCents > 1000000 ? "4rem" : totalCents > 100000 ? "5rem" : "6rem",
                color: totalCents > 100000 ? "#ef4444" : totalCents > 50000 ? "#f59e0b" : "#f97316",
              }}
            >
              {formatMoney(totalCents)}
            </div>

            {/* Time */}
            <div className="text-2xl font-mono text-gray-500 mt-4">
              {formatTime(elapsed)}
            </div>

            {/* Per-second ticker */}
            <div className="text-sm text-gray-600 mt-2 font-mono">
              +${(costPerSecondCents / 100).toFixed(3)}/sec · {attendees.length} attendee{attendees.length !== 1 ? "s" : ""}
            </div>

            {/* Milestones */}
            {totalCents > 0 && (
              <div className="mt-8 flex gap-3 justify-center flex-wrap">
                {[
                  { label: "☕ Coffee", cents: 600, color: "#92400E" },
                  { label: "🍕 Pizza", cents: 2000, color: "#B45309" },
                  { label: "🎬 Movie ticket", cents: 1500, color: "#7C3AED" },
                  { label: "🎮 Game", cents: 7000, color: "#059669" },
                  { label: "✈️ Flight", cents: 30000, color: "#2563EB" },
                  { label: "💻 MacBook", cents: 200000, color: "#DC2626" },
                ].filter(m => totalCents >= m.cents).map((m) => (
                  <span
                    key={m.label}
                    className="px-3 py-1 rounded-full text-xs font-medium border"
                    style={{ borderColor: m.color + "40", color: m.color, background: m.color + "10" }}
                  >
                    {m.label} ✓
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* Stop button */}
          <div className="absolute bottom-8 left-0 right-0 px-6">
            <div className="max-w-md mx-auto">
              <button
                onClick={stopMeeting}
                className="w-full py-4 bg-red-500/10 border-2 border-red-500/30 hover:bg-red-500/20 text-red-400 rounded-2xl text-lg font-bold transition-all"
              >
                ■ End Meeting
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ─── RECEIPT ─── */}
      {phase === "receipt" && (
        <div className="flex-1 flex flex-col items-center justify-center px-6 py-12">
          <div className="w-full max-w-md">
            {/* Receipt card */}
            <div className="bg-white text-black rounded-3xl overflow-hidden shadow-2xl">
              {/* Receipt header */}
              <div className="bg-[#0a0a0a] text-white px-8 py-6 text-center">
                <h2 className="text-xl font-black">Meeting Receipt</h2>
                <p className="text-gray-400 text-xs mt-1">
                  {new Date().toLocaleDateString("en-US", { weekday: "long", year: "numeric", month: "long", day: "numeric" })}
                </p>
              </div>

              {/* Receipt body */}
              <div className="px-8 py-6">
                {meetingName && (
                  <div className="text-center mb-6">
                    <p className="text-sm text-gray-500">Meeting</p>
                    <p className="font-bold text-lg">&ldquo;{meetingName}&rdquo;</p>
                  </div>
                )}

                {/* Line items */}
                <div className="space-y-2 border-b border-dashed border-gray-300 pb-4 mb-4">
                  {attendees.map((a) => {
                    const cost = (a.hourly * elapsed) / 3600;
                    return (
                      <div key={a.id} className="flex justify-between text-sm">
                        <span className="text-gray-600">{a.title}</span>
                        <span className="font-mono">${cost.toFixed(2)}</span>
                      </div>
                    );
                  })}
                </div>

                {/* Duration */}
                <div className="flex justify-between text-sm mb-1">
                  <span className="text-gray-500">Duration</span>
                  <span className="font-mono">{formatTime(elapsed)}</span>
                </div>
                <div className="flex justify-between text-sm mb-4">
                  <span className="text-gray-500">Attendees</span>
                  <span className="font-mono">{attendees.length}</span>
                </div>

                {/* Total */}
                <div className="border-t-2 border-black pt-4 flex justify-between items-end">
                  <span className="font-black text-lg">TOTAL</span>
                  <span className="font-mono font-black text-3xl text-red-600">
                    {formatMoney(totalCents)}
                  </span>
                </div>

                {/* Per-person */}
                <div className="text-right text-xs text-gray-400 mt-1 font-mono">
                  ${(totalCents / 100 / attendees.length).toFixed(2)} per person
                </div>

                {/* Fun stat */}
                <div className="mt-6 p-4 bg-gray-50 rounded-xl text-center">
                  <p className="text-xs text-gray-500 mb-1">This meeting cost the equivalent of</p>
                  <p className="font-bold text-lg">
                    {totalCents < 600 ? "not even a coffee ☕" :
                     totalCents < 1000 ? `${Math.round(totalCents / 600)} coffees ☕` :
                     totalCents < 5000 ? `${Math.round(totalCents / 1500)} movie tickets 🎬` :
                     totalCents < 20000 ? `${Math.round(totalCents / 2000)} pizzas 🍕` :
                     totalCents < 100000 ? `${Math.round(totalCents / 7000)} video games 🎮` :
                     totalCents < 500000 ? `${Math.round(totalCents / 30000)} plane tickets ✈️` :
                     `${(totalCents / 200000).toFixed(1)} MacBooks 💻`}
                  </p>
                </div>

                {/* The tagline */}
                <p className="text-center text-sm text-gray-400 mt-4 italic">
                  This meeting could&apos;ve been an email.
                </p>
              </div>

              {/* Footer */}
              <div className="bg-gray-50 px-8 py-4 text-center">
                <p className="text-xs text-gray-400">
                  Generated by <span className="font-bold text-black">BurnRate</span>
                </p>
              </div>
            </div>

            {/* Actions */}
            <div className="mt-6 space-y-3">
              <button
                onClick={handleShare}
                className="w-full py-4 bg-orange-500 hover:bg-orange-400 text-black rounded-2xl font-bold text-lg transition-all hover:scale-[1.01] active:scale-[0.99]"
              >
                📤 Share Receipt
              </button>
              <button
                onClick={resetMeeting}
                className="w-full py-3 bg-white/5 border border-white/10 rounded-xl text-sm text-gray-400 hover:text-white transition-colors"
              >
                Start New Meeting
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Footer */}
      {(phase === "setup" || phase === "receipt") && (
        <footer className="border-t border-white/5 mt-8">
          <div className="max-w-2xl mx-auto px-6 py-8">
            <p className="text-xs text-gray-600 uppercase tracking-wider mb-3 text-center">More free tools</p>
            <div className="grid grid-cols-2 gap-3">
              <a
                href="https://lifeinweeks-azure.vercel.app"
                className="p-4 rounded-xl bg-white/5 border border-white/5 hover:border-white/20 transition-all group"
                target="_blank"
              >
                <div className="text-lg mb-1">📅</div>
                <div className="text-sm font-medium text-gray-300 group-hover:text-white transition-colors">Life in Weeks</div>
                <div className="text-xs text-gray-600">Your life as ~4,000 boxes</div>
              </a>
              <a
                href="https://haggle-kappa.vercel.app/check"
                className="p-4 rounded-xl bg-white/5 border border-white/5 hover:border-white/20 transition-all group"
                target="_blank"
              >
                <div className="text-lg mb-1">💸</div>
                <div className="text-sm font-medium text-gray-300 group-hover:text-white transition-colors">Am I Overpaying?</div>
                <div className="text-xs text-gray-600">Check your bills in 10 seconds</div>
              </a>
            </div>
            <p className="text-center text-xs text-gray-600 mt-6">
              Built with 🔥 by{" "}
              <a href="https://x.com/memecat671" className="text-gray-500 hover:text-white transition-colors">
                Basirah
              </a>
            </p>
          </div>
        </footer>
      )}

      <style jsx global>{`
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(8px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .animate-fadeIn {
          animation: fadeIn 0.3s ease-out;
        }
      `}</style>
    </div>
  );
}
