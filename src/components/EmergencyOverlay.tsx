/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { AlertTriangle, CheckCircle, Phone, MapPin, Navigation, HelpCircle, ShieldAlert } from 'lucide-react';

interface EmergencyOverlayProps {
  isActive: boolean;
  onDismiss: () => void;
  soundAlarm: boolean;
  visualFlash: boolean;
}

export default function EmergencyOverlay({
  isActive,
  onDismiss,
  soundAlarm,
  visualFlash,
}: EmergencyOverlayProps) {
  const [alarmPulseState, setAlarmPulseState] = useState(true);
  const [showCallModal, setShowCallModal] = useState(false);

  useEffect(() => {
    if (!isActive) return;

    // Toggle overlay opacity back and forth to simulate warning lights flashing
    const interval = setInterval(() => {
      setAlarmPulseState((prev) => !prev);
    }, 800);

    return () => clearInterval(interval);
  }, [isActive]);

  // Audio Alarm Logic using Web Audio API
  useEffect(() => {
    if (!isActive || !soundAlarm) return;

    let audioCtx: AudioContext | null = null;
    let osc: OscillatorNode | null = null;
    let gain: GainNode | null = null;
    let interval: any = null;

    try {
      const AudioCtxClass = window.AudioContext || (window as any).webkitAudioContext;
      if (AudioCtxClass) {
        audioCtx = new AudioCtxClass();
        
        const triggerBeep = () => {
          if (!audioCtx) return;
          if (audioCtx.state === 'suspended') {
            audioCtx.resume();
          }

          osc = audioCtx.createOscillator();
          gain = audioCtx.createGain();
          
          osc.type = 'sawtooth';
          osc.frequency.setValueAtTime(880, audioCtx.currentTime);
          gain.gain.setValueAtTime(0.25, audioCtx.currentTime);
          
          osc.connect(gain);
          gain.connect(audioCtx.destination);
          
          osc.start();
          
          setTimeout(() => {
            try {
              if (osc) {
                osc.stop();
                osc.disconnect();
                osc = null;
              }
              if (gain) {
                gain.disconnect();
                gain = null;
              }
            } catch (err) {
              // ignore safe close errors
            }
          }, 350);
        };

        // Start periodic beeping
        interval = setInterval(triggerBeep, 750);
        triggerBeep(); // Trigger immediate first beep
      }
    } catch (e) {
      console.warn("AudioContext not supported or blocked by iframe permissions", e);
    }

    return () => {
      if (interval) clearInterval(interval);
      if (osc) {
        try {
          osc.stop();
          osc.disconnect();
        } catch (e) {}
      }
      if (gain) {
        try {
          gain.disconnect();
        } catch (e) {}
      }
      if (audioCtx) {
        try {
          audioCtx.close();
        } catch (e) {}
      }
    };
  }, [isActive, soundAlarm]);

  if (!isActive) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{
          opacity: 1,
          scale: 1,
          backgroundColor: alarmPulseState && visualFlash
            ? 'rgba(100, 0, 8, 0.98)'
            : 'rgba(20, 2, 5, 0.99)'
        }}
        exit={{ opacity: 0, scale: 1.05 }}
        transition={{ duration: 0.5 }}
        className="fixed inset-0 z-[100] flex flex-col items-center justify-center p-6 text-center select-none overflow-hidden"
        id="emergency-overlay"
      >
        {/* Pulsating Ring Background Effects */}
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none overflow-hidden">
          <motion.div
            animate={{ scale: [0.8, 1.5], opacity: [0.5, 0] }}
            transition={{ repeat: Infinity, duration: 2, ease: "easeOut" }}
            className="absolute w-[300px] h-[300px] rounded-full border-4 border-red-500/20"
          />
          <motion.div
            animate={{ scale: [0.8, 1.5], opacity: [0.4, 0] }}
            transition={{ repeat: Infinity, duration: 2, ease: "easeOut", delay: 0.6 }}
            className="absolute w-[300px] h-[300px] rounded-full border-4 border-red-500/40"
          />
          <motion.div
            animate={{ scale: [0.8, 1.5], opacity: [0.3, 0] }}
            transition={{ repeat: Infinity, duration: 2, ease: "easeOut", delay: 1.2 }}
            className="absolute w-[300px] h-[300px] rounded-full border-4 border-red-500/10"
          />
        </div>

        {/* Central Warning Content */}
        <div className="relative z-10 flex flex-col items-center max-w-3xl">
          
          {/* Iconic Pulsing Warning Circle */}
          <motion.div
            animate={{
              boxShadow: alarmPulseState 
                ? "0 0 40px rgba(239, 68, 68, 0.5)" 
                : "0 0 10px rgba(239, 68, 68, 0.2)",
              borderColor: alarmPulseState ? "#ef4444" : "#b91c1c",
              scale: alarmPulseState ? 1.03 : 1
            }}
            transition={{ duration: 0.4 }}
            className="w-36 h-36 md:w-48 md:h-48 bg-red-950/50 border-2 rounded-full flex items-center justify-center mb-8"
          >
            <motion.div
              animate={{
                x: [0, -3, 3, -3, 3, 0],
              }}
              transition={{
                repeat: Infinity,
                duration: 0.15,
                repeatType: "mirror"
              }}
            >
              <AlertTriangle className="w-16 h-16 md:w-24 md:h-24 text-red-500 fill-red-500" />
            </motion.div>
          </motion.div>

          {/* Warning Messaging Hierarchy */}
          <h1 className="font-sans text-4xl md:text-6xl font-extrabold text-white mb-4 tracking-tighter uppercase drop-shadow-2xl">
            Drowsiness Detected
          </h1>

          <div className="max-w-2xl px-4 mb-8">
            <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-lg text-sm font-bold bg-red-500 text-red-950 mb-4 animate-bounce">
              <ShieldAlert className="w-4 h-4" />
              {soundAlarm ? "AUDIBLE ALARM ACTIVE" : "VISUAL WARNING ONLY"}
            </span>
            <p className="text-xl md:text-2xl text-white/90 font-medium leading-relaxed">
              Pull over immediately. Your attention levels have dropped below the safety threshold.
            </p>
          </div>

          {/* Action Button Cluster */}
          <div className="flex flex-col sm:flex-row gap-4 w-full max-w-lg px-4">
            <button
              onClick={onDismiss}
              className="flex-1 py-4 px-6 bg-white hover:bg-neutral-100 text-red-950 font-bold text-lg rounded-xl transition-all flex items-center justify-center gap-2 shadow-2xl active:scale-95 cursor-pointer"
            >
              <CheckCircle className="w-5 h-5 text-emerald-600 fill-emerald-100" />
              DISMISS (I'M AWAKE)
            </button>
            <button
              onClick={() => setShowCallModal(true)}
              className="flex-1 py-4 px-6 border-2 border-white/40 hover:bg-white/10 text-white font-bold text-lg rounded-xl transition-all flex items-center justify-center gap-2 backdrop-blur-md active:scale-95 cursor-pointer"
            >
              <Phone className="w-5 h-5" />
              EMERGENCY CONTACT
            </button>
          </div>

          {/* Live Vehicle Status Sub-bar */}
          <div className="mt-12 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 bg-black/60 backdrop-blur-md border border-white/10 px-6 py-3 rounded-full text-xs">
            <div className="flex items-center gap-2 text-white/80">
              <MapPin className="w-4 h-4 text-cyan-400" />
              <span className="font-semibold tracking-wider">GPS: ACTIVE (34.0522° N, 118.2437° W)</span>
            </div>
            <div className="hidden sm:block w-px h-4 bg-white/20" />
            <div className="flex items-center gap-2 text-white/80">
              <Navigation className="w-4 h-4 text-cyan-400" />
              <span className="font-semibold tracking-wider">SPEED: 65 MPH</span>
            </div>
            <div className="hidden sm:block w-px h-4 bg-white/20" />
            <div className="flex items-center gap-2 text-red-400 font-semibold animate-pulse">
              <HelpCircle className="w-4 h-4" />
              <span>AI ALERT LEVEL 4</span>
            </div>
          </div>
        </div>

        {/* Dispatch Contact Modal */}
        <AnimatePresence>
          {showCallModal && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-[110] bg-black/85 backdrop-blur-md flex items-center justify-center p-4"
            >
              <motion.div
                initial={{ scale: 0.9, y: 20 }}
                animate={{ scale: 1, y: 0 }}
                exit={{ scale: 0.9, y: 20 }}
                className="bg-neutral-900 border border-red-500/30 p-6 rounded-2xl max-w-md w-full text-left"
              >
                <div className="flex items-center gap-3 border-b border-white/10 pb-4 mb-4">
                  <div className="w-10 h-10 rounded-full bg-red-500/10 flex items-center justify-center text-red-400">
                    <Phone className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-bold text-lg text-white">Emergency Dispatch Hub</h3>
                    <p className="text-xs text-neutral-400">Automated vehicle telemetry linked</p>
                  </div>
                </div>
                
                <p className="text-sm text-neutral-300 mb-6">
                  Initiating fail-safe connection to fleet administrators and road assistance dispatch. Telemetry, GPS coords, and active camera feed have been synced.
                </p>

                <div className="space-y-3 mb-6">
                  <div className="p-3 bg-white/5 rounded-xl border border-white/5 flex justify-between items-center">
                    <div>
                      <p className="text-xs text-neutral-400">Fleet Dispatch Center</p>
                      <p className="text-sm font-semibold text-white">1-800-VIGILANCE</p>
                    </div>
                    <span className="text-xs px-2 py-0.5 bg-red-500/10 text-red-400 border border-red-500/20 rounded font-semibold">Priority</span>
                  </div>
                  <div className="p-3 bg-white/5 rounded-xl border border-white/5 flex justify-between items-center">
                    <div>
                      <p className="text-xs text-neutral-400">Assigned Operator Supervisor</p>
                      <p className="text-sm font-semibold text-white">Thomas Vance (Logistics)</p>
                    </div>
                  </div>
                </div>

                <div className="flex gap-3">
                  <button
                    onClick={() => setShowCallModal(false)}
                    className="flex-1 py-2.5 px-4 bg-neutral-800 text-neutral-300 hover:text-white rounded-lg transition-colors font-semibold text-sm text-center"
                  >
                    Cancel Call
                  </button>
                  <a
                    href="tel:18005550199"
                    onClick={() => setShowCallModal(false)}
                    className="flex-1 py-2.5 px-4 bg-red-600 hover:bg-red-500 text-white rounded-lg transition-all text-center font-bold text-sm"
                  >
                    Dial Now
                  </a>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </AnimatePresence>
  );
}
