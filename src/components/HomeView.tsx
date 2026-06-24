/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { motion } from 'motion/react';
import { TabType } from '../types';
import {
  Eye,
  Brain,
  BellRing,
  BarChart4,
  CheckCircle2,
  ScanEye,
  TrendingDown,
  ShieldAlert,
} from 'lucide-react';

interface HomeViewProps {
  onNavigate: (tab: TabType) => void;
  onStartSimulation: () => void;
}

export default function HomeView({ onNavigate, onStartSimulation }: HomeViewProps) {
  const cockpitImgUrl = "https://lh3.googleusercontent.com/aida-public/AB6AXuDAwJLFr1eSAMXa_CGvt1ufr4qnoHFhdgG1mmWFuvf91IbgPYIt61uVzTc4hQomM_75BDPY-f7MvZXh5Z0XhxqvI-pEhCjKy2S-9tuaZQ9hRdk5DBGa45CbheZrj_RcfH_cd8ybKwO_AeEj5fz9GowdSYKJ78iiWKyWrbfP6sKZHG8bjXVJNU7LczmxErffygFSx9mA6jWbQwXWeoXRyCy44pbPkDO0cUgmpN0qp_44D_DNj02SsCyF2teslvlyyMQ2Uc9dx6f_YCA";

  const handleStartMonitoring = () => {
    onStartSimulation();
    onNavigate('monitor');
  };

  return (
    <div className="space-y-16">
      {/* Hero Section */}
      <section className="relative pt-8 pb-12 overflow-hidden">
        <div className="grid lg:grid-cols-2 gap-16 items-center">
          <div className="space-y-6 z-10">
            <motion.span
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="inline-block py-1 px-3 bg-white/5 rounded-full text-cyan-400 font-sans text-xs font-semibold tracking-widest border border-cyan-400/30"
            >
              AI SAFETY VIGILANCE
            </motion.span>
            
            <motion.h2
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="font-sans text-4xl md:text-5xl font-bold text-white leading-tight tracking-tight"
            >
              Drive Safer With AI-Powered <span className="text-cyan-400">Drowsiness Detection</span>
            </motion.h2>
            
            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="text-neutral-400 text-lg font-sans leading-relaxed max-w-xl"
            >
              Real-time fatigue monitoring using advanced computer vision and CNN-based predictions to keep drivers safe, focused, and fleets fully operational.
            </motion.p>
            
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="flex flex-wrap gap-4 pt-2"
            >
              <button
                onClick={handleStartMonitoring}
                className="px-6 py-3.5 bg-cyan-400 hover:bg-cyan-300 text-neutral-950 font-bold text-sm rounded-xl transition-all shadow-[0_0_20px_rgba(99,247,255,0.3)] hover:scale-[1.02] active:scale-95 cursor-pointer"
              >
                Start Monitoring
              </button>
              <button
                onClick={() => onNavigate('analytics')}
                className="px-6 py-3.5 border border-blue-300 hover:bg-blue-300/10 text-blue-300 font-bold text-sm rounded-xl transition-all hover:scale-[1.02] active:scale-95 cursor-pointer"
              >
                View Dashboard
              </button>
            </motion.div>
          </div>

          {/* Hero Visual Cockpit Container */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.2, duration: 0.6 }}
            className="relative"
          >
            <div className="bg-white/3 p-2 rounded-2xl border border-white/10 overflow-hidden aspect-video relative group shadow-2xl">
              <img
                className="w-full h-full object-cover rounded-xl"
                src={cockpitImgUrl}
                alt="Automotive Cockpit AI Monitor HUD Overlay"
                referrerPolicy="no-referrer"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0A0A0B] via-transparent to-transparent opacity-60 rounded-xl" />
              
              {/* Floating Live AI HUD details */}
              <div className="absolute top-6 right-6 bg-black/60 backdrop-blur-md px-3 py-1.5 rounded-lg border border-cyan-400/30 animate-pulse">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-cyan-400 animate-ping" />
                  <span className="text-[10px] font-bold text-cyan-400 uppercase tracking-widest">
                    AI SCANNING
                  </span>
                </div>
              </div>

              <div className="absolute bottom-6 left-6 bg-black/65 backdrop-blur-md p-4 rounded-xl flex items-center gap-4 border border-white/10 shadow-xl">
                <div className="w-12 h-12 rounded-full border-2 border-cyan-400 flex items-center justify-center bg-cyan-400/10 text-cyan-400 shrink-0">
                  <ScanEye className="w-6 h-6 animate-pulse" />
                </div>
                <div>
                  <p className="text-[10px] font-bold text-neutral-400 uppercase tracking-wider">
                    Fatigue Level
                  </p>
                  <p className="text-lg font-bold text-cyan-400 tracking-tight">
                    2.4% <span className="text-xs font-semibold text-emerald-400 uppercase tracking-wide ml-1">Optimal</span>
                  </p>
                </div>
              </div>
            </div>

            {/* Cyan Ambient Background Glow */}
            <div className="absolute -z-10 top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[120%] h-[120%] bg-cyan-500/5 blur-[120px] rounded-full pointer-events-none" />
          </motion.div>
        </div>
      </section>

      {/* Safety Infrastructure Bento Grid */}
      <section className="py-8">
        <div className="text-center mb-12">
          <h3 className="text-3xl font-bold text-white tracking-tight">
            Uncompromising Safety Infrastructure
          </h3>
          <p className="text-neutral-400 text-sm mt-2 max-w-2xl mx-auto">
            Leveraging deep convolutional neural networks to evaluate driver alertness and prevent accidents before they onset.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {/* Feature 1 */}
          <div className="bg-white/3 border border-white/10 p-6 rounded-2xl hover:border-cyan-400/40 transition-all duration-300 group">
            <div className="w-12 h-12 rounded-xl bg-cyan-400/10 border border-cyan-400/20 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform text-cyan-400">
              <Eye className="w-6 h-6" />
            </div>
            <h4 className="text-lg font-bold text-white mb-2">Real-Time Eye Tracking</h4>
            <p className="text-neutral-400 text-sm leading-relaxed">
              Advanced eyelid aperture tracking capable of identifying micro-sleep events in milliseconds.
            </p>
          </div>

          {/* Feature 2 */}
          <div className="bg-white/3 border border-white/10 p-6 rounded-2xl hover:border-cyan-400/40 transition-all duration-300 group">
            <div className="w-12 h-12 rounded-xl bg-blue-400/10 border border-blue-400/20 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform text-blue-300">
              <Brain className="w-6 h-6" />
            </div>
            <h4 className="text-lg font-bold text-white mb-2">CNN-Based Prediction</h4>
            <p className="text-neutral-400 text-sm leading-relaxed">
              Convolutional Neural Networks analyze multi-dimensional facial patterns to predict fatigue onset proactively.
            </p>
          </div>

          {/* Feature 3 */}
          <div className="bg-white/3 border border-white/10 p-6 rounded-2xl hover:border-cyan-400/40 transition-all duration-300 group">
            <div className="w-12 h-12 rounded-xl bg-red-400/10 border border-red-400/20 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform text-red-400">
              <BellRing className="w-6 h-6" />
            </div>
            <h4 className="text-lg font-bold text-white mb-2">Instant Alert System</h4>
            <p className="text-neutral-400 text-sm leading-relaxed">
              Multi-channel haptic and audible response triggers designed to immediately grab and focus driver attention.
            </p>
          </div>

          {/* Feature 4 */}
          <div className="bg-white/3 border border-white/10 p-6 rounded-2xl hover:border-cyan-400/40 transition-all duration-300 group">
            <div className="w-12 h-12 rounded-xl bg-amber-400/10 border border-amber-400/20 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform text-amber-300">
              <BarChart4 className="w-6 h-6" />
            </div>
            <h4 className="text-lg font-bold text-white mb-2">Safety Analytics</h4>
            <p className="text-neutral-400 text-sm leading-relaxed">
              Comprehensive fleet-wide safety dashboards and individualized telemetry report metrics.
            </p>
          </div>
        </div>
      </section>

      {/* Operational Intelligence Section */}
      <section className="py-8">
        <div className="bg-white/3 border border-white/5 rounded-3xl p-8 relative overflow-hidden">
          <div className="grid lg:grid-cols-3 gap-12 items-center">
            
            {/* Descriptive stats */}
            <div className="lg:col-span-1 space-y-6">
              <h3 className="text-3xl font-bold text-white tracking-tight">
                Operational Intelligence
              </h3>
              <p className="text-neutral-400 leading-relaxed text-sm">
                Monitor your entire fleet's alert frequency and general safety state within one high-tech telemetry interface.
              </p>
              
              <ul className="space-y-4">
                <li className="flex items-center gap-3 text-neutral-200">
                  <CheckCircle2 className="w-5 h-5 text-cyan-400 fill-cyan-450/10 shrink-0" />
                  <span className="text-sm font-medium">99.8% Prediction Accuracy</span>
                </li>
                <li className="flex items-center gap-3 text-neutral-200">
                  <CheckCircle2 className="w-5 h-5 text-cyan-400 fill-cyan-450/10 shrink-0" />
                  <span className="text-sm font-medium">Low Latency Edge Processing</span>
                </li>
                <li className="flex items-center gap-3 text-neutral-200">
                  <CheckCircle2 className="w-5 h-5 text-cyan-400 fill-cyan-450/10 shrink-0" />
                  <span className="text-sm font-medium">GDPR-Compliant Data Masking</span>
                </li>
              </ul>
            </div>

            {/* Fleet Telemetry Line Graph Mock Card */}
            <div className="lg:col-span-2">
              <div className="bg-black/30 border border-cyan-400/15 rounded-2xl p-6 relative">
                <div className="flex justify-between items-center mb-6">
                  <span className="text-xs font-bold text-neutral-400 tracking-wider uppercase">
                    FLEET TELEMETRY - UNIT #782
                  </span>
                  <div className="flex gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-cyan-400" />
                    <span className="w-2 h-2 rounded-full bg-white/20" />
                    <span className="w-2 h-2 rounded-full bg-white/20" />
                  </div>
                </div>

                {/* SVG Live Custom Line Graph */}
                <div className="h-48 w-full relative select-none">
                  <svg className="w-full h-full overflow-visible" viewBox="0 0 400 100" preserveAspectRatio="none">
                    <defs>
                      <linearGradient id="homeGraphGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#63f7ff" stopOpacity="0.2" />
                        <stop offset="100%" stopColor="#63f7ff" stopOpacity="0" />
                      </linearGradient>
                    </defs>
                    
                    {/* Glowing Data Path */}
                    <path
                      d="M 0 80 Q 50 75 100 60 T 200 40 T 300 75 T 400 20"
                      fill="none"
                      stroke="#63f7ff"
                      strokeWidth="2"
                      className="drop-shadow-[0_0_6px_#63f7ff]"
                    />
                    
                    {/* Shadow Area under line */}
                    <path
                      d="M 0 80 Q 50 75 100 60 T 200 40 T 300 75 T 400 20 L 400 100 L 0 100 Z"
                      fill="url(#homeGraphGrad)"
                    />

                    {/* Dotted target baseline path */}
                    <path
                      d="M 0 85 Q 50 80 100 70 T 200 55 T 300 80 T 400 30"
                      fill="none"
                      stroke="#b8c3ff"
                      strokeWidth="1.5"
                      strokeDasharray="4 3"
                      opacity="0.3"
                    />

                    {/* Data Points */}
                    <circle cx="100" cy="60" r="3.5" fill="#63f7ff" className="animate-ping" />
                    <circle cx="100" cy="60" r="3" fill="#63f7ff" />
                    <circle cx="200" cy="40" r="3" fill="#63f7ff" />
                    <circle cx="300" cy="75" r="3" fill="#63f7ff" />
                    <circle cx="400" cy="20" r="3" fill="#63f7ff" />
                  </svg>

                  {/* Grid Lines Overlay */}
                  <div className="absolute inset-0 grid grid-cols-4 pointer-events-none opacity-5">
                    <div className="border-r border-white h-full" />
                    <div className="border-r border-white h-full" />
                    <div className="border-r border-white h-full" />
                    <div className="h-full" />
                  </div>
                </div>

                {/* Sub-telemetry grid indicators */}
                <div className="grid grid-cols-3 gap-4 mt-6 pt-4 border-t border-white/5">
                  <div className="text-center">
                    <p className="text-[10px] font-bold text-neutral-500 uppercase tracking-wider">
                      Alert Frequency
                    </p>
                    <p className="text-lg font-bold text-blue-300 flex items-center justify-center gap-0.5 mt-0.5">
                      <TrendingDown className="w-4 h-4 text-blue-300" /> -12%
                    </p>
                  </div>
                  <div className="text-center">
                    <p className="text-[10px] font-bold text-neutral-500 uppercase tracking-wider">
                      Safety Score
                    </p>
                    <p className="text-lg font-bold text-cyan-400 mt-0.5">
                      94/100
                    </p>
                  </div>
                  <div className="text-center">
                    <p className="text-[10px] font-bold text-neutral-500 uppercase tracking-wider">
                      Active Units
                    </p>
                    <p className="text-lg font-bold text-white mt-0.5">
                      1,248
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer Area */}
      <footer className="mt-16 pt-8 border-t border-white/10 flex flex-col sm:flex-row justify-between items-center gap-4 text-neutral-500 text-xs">
        <div className="flex items-center gap-3">
          <span className="font-extrabold text-white text-sm">DriveSafe AI</span>
          <span>© 2026 Intelligent Automotive Safety</span>
        </div>
        <div className="flex gap-6 font-semibold uppercase tracking-wider text-[10px]">
          <a href="#" className="hover:text-cyan-400 transition-colors">Privacy</a>
          <a href="#" className="hover:text-cyan-400 transition-colors">Documentation</a>
          <a href="#" className="hover:text-cyan-400 transition-colors">Support</a>
        </div>
      </footer>
    </div>
  );
}
