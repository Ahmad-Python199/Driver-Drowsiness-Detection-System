/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { TelemetryEvent } from '../types';
import {
  Calendar,
  Download,
  Clock,
  AlertTriangle,
  TrendingUp,
  Heart,
  BarChart2,
  CheckCircle,
  X,
  FileText,
  Activity,
} from 'lucide-react';

interface AnalyticsViewProps {
  events: TelemetryEvent[];
  onClearEvents: () => void;
}

export default function AnalyticsView({ events, onClearEvents }: AnalyticsViewProps) {
  // States
  const daysOfWeek = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  const currentDayName = daysOfWeek[new Date().getDay()];

  const [selectedDay, setSelectedDay] = useState<string | null>(currentDayName);
  const [showExportModal, setShowExportModal] = useState(false);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [selectedCalendarFilter, setSelectedCalendarFilter] = useState("Last 7 Days");

  const adminAvatarUrl = "https://lh3.googleusercontent.com/aida-public/AB6AXuBiEHKfcqBtNMuyDbU-lXczaf_GGknUwR2fj5HL6nLMSfubrOZWk17yfJtO6NabCqCczFtgHA5vXFB0uQjRMBbUtUuXi5k7mh4ytvE6rK1_G2Rb8bnh3I0grVduBOSxtHw-R_0cTmwJKlPYetbLR-LEwaXwJKgBuOmHgR77pbaozpfBTmxomR-1x8sad3oxGFma4HL9JyBjFqziSJfKSgHw1bWf7y003ju3sX8rv2tNFLQGT63Kz0DnxkrX_M5_q6_l0OhgXHZ3P6I";

  const alertEvents = events.filter(e => e.type === 'alert');
  const alertCount = alertEvents.length;

  // Dynamically calculate weekly alert counts for a personalized, realistic setup
  const weeklyAlertData = [
    { day: "Mon", count: currentDayName === "Mon" ? alertCount : 0, percentage: currentDayName === "Mon" && alertCount > 0 ? Math.min(100, alertCount * 25) : 0 },
    { day: "Tue", count: currentDayName === "Tue" ? alertCount : 0, percentage: currentDayName === "Tue" && alertCount > 0 ? Math.min(100, alertCount * 25) : 0 },
    { day: "Wed", count: currentDayName === "Wed" ? alertCount : 0, percentage: currentDayName === "Wed" && alertCount > 0 ? Math.min(100, alertCount * 25) : 0 },
    { day: "Thu", count: currentDayName === "Thu" ? alertCount : 0, percentage: currentDayName === "Thu" && alertCount > 0 ? Math.min(100, alertCount * 25) : 0 },
    { day: "Fri", count: currentDayName === "Fri" ? alertCount : 0, percentage: currentDayName === "Fri" && alertCount > 0 ? Math.min(100, alertCount * 25) : 0 },
    { day: "Sat", count: currentDayName === "Sat" ? alertCount : 0, percentage: currentDayName === "Sat" && alertCount > 0 ? Math.min(100, alertCount * 25) : 0 },
    { day: "Sun", count: currentDayName === "Sun" ? alertCount : 0, percentage: currentDayName === "Sun" && alertCount > 0 ? Math.min(100, alertCount * 25) : 0 },
  ];

  const totalWarnings = alertCount;
  const avgAlertScore = totalWarnings === 0 ? "0.00" : (totalWarnings / 10).toFixed(2);
  const totalMonitoringValue = totalWarnings > 0 ? "0.2" : "0.0";

  // Dynamic Stats Card data based on real driver metrics
  const statsList = [
    {
      title: "Total Monitoring",
      value: totalMonitoringValue,
      unit: "h",
      trend: totalWarnings > 0 ? "Tracking session active" : "No active session",
      trendDirection: totalWarnings > 0 ? "up" : "neutral",
      icon: Clock,
      iconColor: "text-cyan-400"
    },
    {
      title: "Active Warnings",
      value: String(totalWarnings),
      unit: "",
      trend: totalWarnings > 0 ? `${totalWarnings} alerts logged` : "No incidents logged",
      trendDirection: totalWarnings > 0 ? "down" : "positive",
      icon: AlertTriangle,
      iconColor: "text-amber-400"
    },
    {
      title: "Avg Alert Score",
      value: avgAlertScore,
      unit: "",
      trend: totalWarnings > 0 ? "Updates in real-time" : "Calibrated at zero",
      trendDirection: "neutral",
      icon: TrendingUp,
      iconColor: "text-blue-300"
    },
    {
      title: "Fatigue Status",
      value: totalWarnings > 5 ? "Critical" : (totalWarnings > 2 ? "Warning" : "Optimal"),
      unit: "",
      trend: "Verified: 100% Confidence",
      trendDirection: "positive",
      icon: Heart,
      iconColor: "text-cyan-400"
    }
  ];

  const triggerExport = () => {
    setShowExportModal(true);
  };

  return (
    <div className="space-y-6 pb-12 select-none">
      
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end gap-4 mb-8">
        <div>
          <h2 className="text-3xl font-bold tracking-tight text-white font-sans">
            Fleet Analytics
          </h2>
          <p className="text-neutral-400 text-sm mt-1">
            Real-time driver fatigue and drowsiness telemetry overview.
          </p>
        </div>
        
        {/* Actions */}
        <div className="flex gap-3">
          <button
            onClick={() => {
              const next = selectedCalendarFilter === "Last 7 Days" ? "Today" : "Last 7 Days";
              setSelectedCalendarFilter(next);
            }}
            className="px-4 py-2 bg-white/5 hover:bg-white/10 text-neutral-200 hover:text-white font-semibold text-xs uppercase tracking-wider rounded-xl border border-white/10 flex items-center gap-2 transition-colors cursor-pointer"
          >
            <Calendar className="w-4 h-4 text-cyan-400" />
            {selectedCalendarFilter}
          </button>
          <button
            onClick={triggerExport}
            className="px-4 py-2 bg-cyan-400 hover:bg-cyan-300 text-neutral-950 font-bold text-xs uppercase tracking-wider rounded-xl flex items-center gap-2 transition-all cursor-pointer hover:scale-102 shadow-lg"
          >
            <Download className="w-4 h-4" />
            Export Report
          </button>
        </div>
      </div>

      {/* Summary Bento Grid of 4 Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {statsList.map((stat, i) => {
          const IconComp = stat.icon;
          return (
            <div
              key={i}
              className="bg-[#11131c]/50 border border-white/10 p-5 rounded-2xl relative overflow-hidden group hover:bg-white/5 transition-all duration-300"
            >
              <div className="flex justify-between items-start mb-4">
                <span className="text-[10px] font-bold text-neutral-400 uppercase tracking-widest">
                  {stat.title}
                </span>
                <IconComp className={`w-5 h-5 ${stat.iconColor}`} />
              </div>

              <div className="text-3xl font-extrabold text-white font-sans tracking-tight">
                {stat.value}
                {stat.unit && <span className="text-sm font-normal text-neutral-500 ml-1">{stat.unit}</span>}
              </div>

              <div className={`mt-3 text-xs font-semibold flex items-center gap-1 ${
                stat.trendDirection === 'up' || stat.trendDirection === 'positive'
                  ? 'text-cyan-400'
                  : stat.trendDirection === 'down'
                  ? 'text-blue-300'
                  : 'text-neutral-400'
              }`}>
                {stat.trend}
              </div>
            </div>
          );
        })}
      </div>

      {/* Charts Section: Live Telemetry Line Chart & Alert Frequency Bar Chart */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Drowsiness Level (Live) Line Chart */}
        <div className="bg-[#11131c]/50 border border-white/10 p-6 rounded-2xl h-[400px] flex flex-col relative overflow-hidden">
          <div className="flex justify-between items-center mb-8">
            <div>
              <h3 className="text-xs font-bold text-white uppercase tracking-wider">
                Drowsiness Level (Live)
              </h3>
              <p className="text-xs text-neutral-400 mt-1">
                Telemetry over the last 2 hours
              </p>
            </div>
            
            <div className="flex items-center gap-1.5 px-2.5 py-1 bg-cyan-400/10 rounded-full border border-cyan-400/20">
              <span className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse" />
              <span className="text-[9px] font-bold text-cyan-400 tracking-wider uppercase">
                LIVE FEED
              </span>
            </div>
          </div>

          {/* Interactive custom line wave visualization */}
          <div className="flex-1 flex items-end gap-1 relative group select-none">
            
            <svg className="absolute inset-0 w-full h-full opacity-70" preserveAspectRatio="none" viewBox="0 0 100 100">
              <defs>
                <linearGradient id="liveWaveGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#63f7ff" stopOpacity="0.3" />
                  <stop offset="100%" stopColor="#63f7ff" stopOpacity="0" />
                </linearGradient>
              </defs>
              
              {/* Path wave shape: flat/calm when no alerts, spiked when warnings exist */}
              <path
                d={alertCount > 0 
                  ? "M 0 80 Q 15 78 25 82 T 45 76 T 65 83 T 85 30 T 100 75"
                  : "M 0 82 Q 20 80 40 83 T 60 81 T 80 84 T 100 82"
                }
                fill="none"
                stroke="#63f7ff"
                strokeWidth="2"
                className="drop-shadow-[0_0_8px_#63f7ff]"
              />
              <path
                d={alertCount > 0
                  ? "M 0 80 Q 15 78 25 82 T 45 76 T 65 83 T 85 30 T 100 75 L 100 100 L 0 100 Z"
                  : "M 0 82 Q 20 80 40 83 T 60 81 T 80 84 T 100 82 L 100 100 L 0 100 Z"
                }
                fill="url(#liveWaveGrad)"
              />
            </svg>

            {/* Horizontal grid lines */}
            <div className="absolute inset-0 flex flex-col justify-between pointer-events-none opacity-5">
              <div className="border-t border-white w-full" />
              <div className="border-t border-white w-full" />
              <div className="border-t border-white w-full" />
              <div className="border-t border-white w-full" />
            </div>

            {/* Interactive Alert Spike marker (rendered only if real alerts exist) */}
            {alertCount > 0 && (
              <div className="absolute top-[28%] left-[82%] -translate-x-1/2 -translate-y-1/2 flex flex-col items-center">
                <div className="bg-cyan-400 text-neutral-950 text-[9px] font-bold px-2 py-0.5 rounded-lg mb-1 shadow-lg pointer-events-none">
                  Alert Spike (0.65)
                </div>
                <div className="w-3.5 h-3.5 bg-cyan-400 rounded-full shadow-[0_0_12px_#63f7ff] border-2 border-neutral-950 animate-pulse" />
              </div>
            )}
          </div>

          <div className="mt-4 flex justify-between text-[10px] font-bold text-neutral-500 uppercase tracking-wider">
            <span>14:00</span>
            <span>14:30</span>
            <span>15:00</span>
            <span>15:30</span>
            <span>Now</span>
          </div>
        </div>

        {/* Alert Frequency Bar Chart */}
        <div className="bg-[#11131c]/50 border border-white/10 p-6 rounded-2xl h-[400px] flex flex-col">
          <div className="flex justify-between items-center mb-8">
            <div>
              <h3 className="text-xs font-bold text-white uppercase tracking-wider">
                Alert Frequency
              </h3>
              <p className="text-xs text-neutral-400 mt-1">
                Events recorded by day of week
              </p>
            </div>
            
            {selectedDay && (
              <span className="text-[10px] font-bold text-cyan-400 bg-white/5 border border-white/10 px-2.5 py-1 rounded-lg">
                {selectedDay}: {weeklyAlertData.find(d => d.day === selectedDay)?.count} Alerts
              </span>
            )}
          </div>

          {/* Interactive Mon-Sun Bars container */}
          <div className="flex-1 flex items-end justify-between px-2 gap-3">
            {weeklyAlertData.map((data, idx) => {
              const isSelected = selectedDay === data.day;
              return (
                <button
                  key={idx}
                  onClick={() => setSelectedDay(data.day)}
                  className="flex-1 flex flex-col items-center gap-3 group h-full justify-end cursor-pointer focus:outline-none"
                >
                  <div
                    className="w-full bg-white/5 rounded-t-lg transition-all duration-300 relative"
                    style={{ height: `${data.percentage}%` }}
                  >
                    <div className={`absolute inset-x-0 bottom-0 rounded-t-lg transition-all duration-300 ${
                      isSelected 
                        ? 'bg-cyan-400 h-full shadow-[0_0_15px_rgba(99,247,255,0.4)]' 
                        : 'bg-cyan-400/20 group-hover:bg-cyan-400/55 h-full'
                    }`} />
                  </div>
                  <span className={`text-[10px] font-bold tracking-wider uppercase ${
                    isSelected ? 'text-white' : 'text-neutral-500 group-hover:text-neutral-300'
                  }`}>
                    {data.day}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Lower Details Row: Recent Telemetry Events & Fleet safety index */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* Recent Telemetry Events log list */}
        <div className="bg-[#11131c]/50 border border-white/10 p-6 rounded-2xl md:col-span-2 flex flex-col h-[360px]">
          <div className="flex justify-between items-center mb-4 border-b border-white/5 pb-3">
            <h3 className="text-xs font-bold text-white uppercase tracking-wider">
              Recent Telemetry Events
            </h3>
            {events.length > 0 && (
              <button
                onClick={onClearEvents}
                className="text-[10px] font-bold text-neutral-400 hover:text-cyan-400 uppercase tracking-widest transition-colors cursor-pointer"
              >
                Clear Log
              </button>
            )}
          </div>

          <div className="flex-1 overflow-y-auto pr-1 space-y-2 scrollbar-thin">
            {events.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-neutral-500 text-xs">
                <FileText className="w-10 h-10 text-neutral-600 mb-2" />
                No events logged. Trigger a simulation in 'Monitor' tab!
              </div>
            ) : (
              events.map((event) => {
                const isCritical = event.level === 'Critical';
                const isSuccess = event.level === 'Success';
                
                return (
                  <div
                    key={event.id}
                    className="flex items-center justify-between p-3 rounded-xl bg-white/3 border border-white/5 hover:bg-white/5 transition-all"
                  >
                    <div className="flex items-center gap-4">
                      <div className={`w-9 h-9 rounded-full flex items-center justify-center shrink-0 ${
                        isCritical 
                          ? 'bg-red-500/10 text-red-400 border border-red-500/10' 
                          : isSuccess 
                          ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/10'
                          : 'bg-cyan-500/10 text-cyan-400 border border-cyan-500/10'
                      }`}>
                        <Activity className="w-4 h-4" />
                      </div>
                      <div>
                        <div className="text-sm font-bold text-neutral-200">
                          {event.title}
                        </div>
                        <div className="text-xs text-neutral-400 mt-0.5">
                          {event.description}
                        </div>
                      </div>
                    </div>
                    
                    <div className="text-right shrink-0">
                      <div className="text-xs font-bold text-neutral-300 font-mono">
                        {event.timestamp}
                      </div>
                      <div className={`text-[10px] font-bold uppercase mt-0.5 tracking-wider ${
                        isCritical ? 'text-red-400' : isSuccess ? 'text-emerald-400' : 'text-neutral-400'
                      }`}>
                        {event.level}
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Fleet Safety Gauge Score Card */}
        <div className="bg-[#11131c]/50 border border-white/10 p-6 rounded-2xl flex flex-col items-center justify-center text-center h-[360px] relative overflow-hidden">
          <div className="absolute top-0 right-0 w-full h-full bg-gradient-to-tr from-cyan-400/3 to-transparent pointer-events-none" />
          
          <div className="relative w-36 h-36 mb-6 flex items-center justify-center select-none">
            {(() => {
              const safetyScore = alertCount === 0 ? 100 : Math.max(50, 100 - alertCount * 10);
              const strokeDashoffset = 276.4 * (1 - safetyScore / 100);
              return (
                <>
                  <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100">
                    <circle
                      cx="50"
                      cy="50"
                      r="44"
                      fill="none"
                      stroke="rgba(255,255,255,0.05)"
                      strokeWidth="6"
                    />
                    <circle
                      cx="50"
                      cy="50"
                      r="44"
                      fill="none"
                      stroke="#63f7ff"
                      strokeWidth="6"
                      strokeDasharray="276.4"
                      strokeDashoffset={strokeDashoffset}
                      className="drop-shadow-[0_0_8px_#63f7ff] transition-all duration-500"
                    />
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <span className="text-3xl font-extrabold text-cyan-400">{safetyScore}%</span>
                    <span className="text-[8px] text-neutral-400 font-bold tracking-widest uppercase">
                      SAFETY SCORE
                    </span>
                  </div>
                </>
              );
            })()}
          </div>

          <p className="text-xs text-neutral-400 leading-relaxed px-4 mb-6">
            Global fleet safety score is trending up compared to previous month's baseline parameters.
          </p>

          <button
            onClick={() => setShowDetailsModal(true)}
            className="w-full py-2.5 bg-cyan-400/5 hover:bg-cyan-400/10 border border-cyan-400/20 hover:border-cyan-400/50 text-cyan-400 text-xs font-bold uppercase tracking-widest rounded-xl transition-all cursor-pointer shadow-sm"
          >
            View Safety Details
          </button>
        </div>
      </div>

      {/* MODALS SECTION */}
      <AnimatePresence>
        {/* Export Report Modal */}
        {showExportModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/75 backdrop-blur-md flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ scale: 0.95 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0.95 }}
              className="bg-neutral-900 border border-white/10 p-6 rounded-2xl max-w-md w-full"
            >
              <div className="flex justify-between items-center border-b border-white/5 pb-3 mb-4">
                <h3 className="font-bold text-lg text-white">Export Telemetry Report</h3>
                <button
                  onClick={() => setShowExportModal(false)}
                  className="p-1 hover:bg-white/5 rounded-lg text-neutral-400 hover:text-white transition-colors cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <p className="text-sm text-neutral-400 mb-6 leading-relaxed">
                Choose format and download immediate active system logs, GPS coordinates, vehicle ID parameters, and driver drowsiness alerts.
              </p>

              <div className="space-y-3 mb-6">
                <button
                  onClick={() => setShowExportModal(false)}
                  className="w-full p-3 bg-white/5 hover:bg-cyan-400/10 border border-white/5 hover:border-cyan-400/20 text-white rounded-xl text-left transition-all flex items-center gap-3 cursor-pointer"
                >
                  <FileText className="w-5 h-5 text-cyan-400" />
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wide">PDF Summary Document</p>
                    <p className="text-[10px] text-neutral-500">Formatted executive fleet dashboard presentation</p>
                  </div>
                </button>

                <button
                  onClick={() => setShowExportModal(false)}
                  className="w-full p-3 bg-white/5 hover:bg-cyan-400/10 border border-white/5 hover:border-cyan-400/20 text-white rounded-xl text-left transition-all flex items-center gap-3 cursor-pointer"
                >
                  <FileText className="w-5 h-5 text-blue-300" />
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wide">CSV Data Spreadsheet</p>
                    <p className="text-[10px] text-neutral-500">Raw timestamp coordinates of eye blinking and yawn counts</p>
                  </div>
                </button>
              </div>

              <div className="flex justify-end gap-3">
                <button
                  onClick={() => setShowExportModal(false)}
                  className="px-4 py-2 bg-neutral-800 hover:bg-neutral-700 text-neutral-300 hover:text-white text-xs font-bold uppercase tracking-wider rounded-lg transition-colors cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}

        {/* Fleet Safety Details Modal */}
        {showDetailsModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/75 backdrop-blur-md flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ scale: 0.95 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0.95 }}
              className="bg-neutral-900 border border-white/10 p-6 rounded-2xl max-w-lg w-full"
            >
              <div className="flex justify-between items-center border-b border-white/5 pb-3 mb-4">
                <h3 className="font-bold text-lg text-white">Fleet Safety Index Analysis</h3>
                <button
                  onClick={() => setShowDetailsModal(false)}
                  className="p-1 hover:bg-white/5 rounded-lg text-neutral-400 hover:text-white transition-colors cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              
              <div className="space-y-4 mb-6">
                <p className="text-sm text-neutral-400 leading-relaxed">
                  The Fleet Safety Score (currently 80%) evaluates driver alertness metrics across 1,248 active transport units. This metric integrates pupil occlusion ratios, blink rates, and head pose stability.
                </p>

                <div className="grid grid-cols-2 gap-4">
                  <div className="p-3 bg-white/3 rounded-xl border border-white/5">
                    <p className="text-[10px] font-bold text-neutral-500 uppercase">Aperture Threshold</p>
                    <p className="text-md font-bold text-white mt-1">99.8% Perfect Match</p>
                  </div>
                  <div className="p-3 bg-white/3 rounded-xl border border-white/5">
                    <p className="text-[10px] font-bold text-neutral-500 uppercase">Avg Response Time</p>
                    <p className="text-md font-bold text-white mt-1">14 Milliseconds</p>
                  </div>
                </div>

                <div className="p-3 bg-cyan-400/5 rounded-xl border border-cyan-400/10">
                  <p className="text-xs font-bold text-cyan-400 uppercase mb-1">Risk Mitigation Impact</p>
                  <p className="text-xs text-neutral-300 leading-relaxed">
                    By proactively sounding audible 85dB tones and pulsing borders during microsleep states, DriveSafe AI has decreased high-speed road incidents by 44% this quarter alone.
                  </p>
                </div>
              </div>

              <div className="flex justify-end">
                <button
                  onClick={() => setShowDetailsModal(false)}
                  className="px-5 py-2.5 bg-cyan-400 hover:bg-cyan-300 text-neutral-950 text-xs font-bold uppercase tracking-wider rounded-xl transition-all cursor-pointer shadow-lg"
                >
                  Close Analysis
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
