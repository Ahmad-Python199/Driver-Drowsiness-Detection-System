/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { SystemSettings } from '../types';
import {
  Video,
  Sliders,
  Volume2,
  VolumeX,
  Sparkles,
  Eye,
  Shield,
  Truck,
  Building,
  CheckCircle,
  HelpCircle,
  Undo2,
} from 'lucide-react';

interface SettingsViewProps {
  settings: SystemSettings;
  setSettings: React.Dispatch<React.SetStateAction<SystemSettings>>;
  addTelemetryEvent: (type: 'alert' | 'system' | 'info', title: string, desc: string, level: 'Critical' | 'Success' | 'Info') => void;
}

export default function SettingsView({
  settings,
  setSettings,
  addTelemetryEvent,
}: SettingsViewProps) {
  // Local scratchpad states to allow "Cancel Changes"
  const [localSettings, setLocalSettings] = useState<SystemSettings>({ ...settings });
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const handleSave = () => {
    setSettings({ ...localSettings });
    showToast("Configuration saved successfully.");
    addTelemetryEvent(
      'system',
      'Settings Updated',
      `Sensitivity set to ${localSettings.detectionSensitivity}. Mission profile: ${localSettings.missionProfile}.`,
      'Success'
    );
  };

  const handleCancel = () => {
    setLocalSettings({ ...settings });
    showToast("Changes reverted to active state.");
  };

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  return (
    <div className="space-y-6 pb-12 select-none">
      
      {/* Page Header */}
      <div className="mb-8">
        <h2 className="text-3xl font-bold text-white tracking-tight font-sans">
          Detection Settings
        </h2>
        <p className="text-neutral-400 text-sm mt-1 max-w-2xl">
          Configure AI visual analysis, telemetry sensitivity, and critical alert feedback systems for maximum road safety.
        </p>
      </div>

      {/* Configuration Bento Grid */}
      <div className="grid grid-cols-12 gap-6 items-start">
        
        {/* Optical Source Selection Card */}
        <div className="col-span-12 md:col-span-8 bg-[#11131c]/50 border border-white/10 p-6 rounded-2xl flex flex-col justify-between h-[250px] relative group hover:border-white/15 transition-all">
          <div>
            <div className="flex items-center justify-between mb-4">
              <span className="text-[10px] font-bold text-cyan-400 tracking-widest uppercase">
                Optical Source
              </span>
              <Video className="w-5 h-5 text-neutral-400" />
            </div>
            
            <h3 className="text-xl font-bold text-white mb-1">
              Active Camera Device
            </h3>
            <p className="text-xs text-neutral-400 max-w-lg mb-4">
              Select the primary optical device input for real-time driver facial landmark tracking and eye occlusion analysis.
            </p>
          </div>

          <div className="relative">
            <select
              value={localSettings.opticalSource}
              onChange={(e) => setLocalSettings(prev => ({ ...prev, opticalSource: e.target.value }))}
              className="w-full bg-neutral-900 border border-white/10 text-neutral-200 px-4 py-3 rounded-xl cursor-pointer focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400/40 outline-none transition-all appearance-none text-sm font-medium"
            >
              <option value="built-in">Integrated HD Webcam (System Default)</option>
              <option value="external">DriveSafe External AI Cam (X-Series 4K)</option>
              <option value="fleet-link">FleetLink Secondary Monitor Sensor</option>
            </select>
          </div>

          <div className="mt-4 flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-cyan-400 animate-pulse shadow-[0_0_8px_#63f7ff]" />
            <span className="text-[10px] text-cyan-400 font-bold uppercase tracking-wider">
              LIVE FEED ACTIVE • 4K @ 60FPS
            </span>
          </div>
        </div>

        {/* Alert Sensitivity Slider Card */}
        <div className="col-span-12 md:col-span-4 bg-[#11131c]/50 border border-white/10 p-6 rounded-2xl flex flex-col h-[250px] relative group hover:border-white/15 transition-all">
          <div className="flex items-center justify-between mb-4">
            <span className="text-[10px] font-bold text-cyan-400 tracking-widest uppercase">
              Analysis Precision
            </span>
            <Sliders className="w-5 h-5 text-neutral-400" />
          </div>

          <h3 className="text-xl font-bold text-white mb-2">
            Detection Sensitivity
          </h3>

          <div className="flex-1 flex flex-col justify-center gap-4">
            <div className="flex justify-between items-end">
              <span className="text-neutral-500 font-bold text-[10px] tracking-wider uppercase">RELAXED</span>
              <span className="text-3xl font-extrabold text-cyan-400 font-sans tracking-tight drop-shadow-[0_0_6px_rgba(99,247,255,0.4)]">
                {localSettings.detectionSensitivity.toString().padStart(2, '0')}
              </span>
              <span className="text-neutral-500 font-bold text-[10px] tracking-wider uppercase">STRICT</span>
            </div>

            <input
              type="range"
              min="1"
              max="10"
              value={localSettings.detectionSensitivity}
              onChange={(e) => setLocalSettings(prev => ({ ...prev, detectionSensitivity: Number(e.target.value) }))}
              className="w-full h-1.5 bg-neutral-800 rounded-lg appearance-none cursor-pointer accent-cyan-400 focus:outline-none"
            />
          </div>

          <p className="text-[10px] text-neutral-500 leading-relaxed mt-2">
            Higher values increase detection speed but might trigger alerts in rapid head shakes.
          </p>
        </div>

        {/* Feedback Protocols Checklist Toggles */}
        <div className="col-span-12 md:col-span-5 bg-[#11131c]/50 border border-white/10 p-6 rounded-2xl space-y-4">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[10px] font-bold text-cyan-400 tracking-widest uppercase">
              Response Protocols
            </span>
            <Shield className="w-5 h-5 text-neutral-400" />
          </div>

          {/* Toggle 1: Sound Alarm */}
          <div className="flex items-center justify-between p-3.5 border border-white/5 bg-white/3 rounded-xl">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-cyan-400/10 border border-cyan-400/20 flex items-center justify-center text-cyan-400 shrink-0">
                <Volume2 className="w-4 h-4" />
              </div>
              <div>
                <p className="text-sm font-bold text-neutral-200">Sound Alarm</p>
                <p className="text-[10px] text-neutral-400 mt-0.5">Audible 85dB failsafe tone</p>
              </div>
            </div>
            
            <button
              onClick={() => setLocalSettings(prev => ({ ...prev, soundAlarm: !prev.soundAlarm }))}
              className={`w-11 h-6 rounded-full transition-colors relative cursor-pointer ${
                localSettings.soundAlarm ? 'bg-cyan-400' : 'bg-neutral-800'
              }`}
            >
              <div className={`w-4 h-4 rounded-full bg-white absolute top-1 transition-all ${
                localSettings.soundAlarm ? 'right-1' : 'left-1'
              }`} />
            </button>
          </div>

          {/* Toggle 2: Visual Flash */}
          <div className="flex items-center justify-between p-3.5 border border-white/5 bg-white/3 rounded-xl">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-cyan-400/10 border border-cyan-400/20 flex items-center justify-center text-cyan-400 shrink-0">
                <Sparkles className="w-4 h-4 animate-pulse" />
              </div>
              <div>
                <p className="text-sm font-bold text-neutral-200">Visual Flash</p>
                <p className="text-[10px] text-neutral-400 mt-0.5">Cockpit border flashing alert</p>
              </div>
            </div>
            
            <button
              onClick={() => setLocalSettings(prev => ({ ...prev, visualFlash: !prev.visualFlash }))}
              className={`w-11 h-6 rounded-full transition-colors relative cursor-pointer ${
                localSettings.visualFlash ? 'bg-cyan-400' : 'bg-neutral-800'
              }`}
            >
              <div className={`w-4 h-4 rounded-full bg-white absolute top-1 transition-all ${
                localSettings.visualFlash ? 'right-1' : 'left-1'
              }`} />
            </button>
          </div>

          {/* Toggle 3: Haptic Feedback */}
          <div className="flex items-center justify-between p-3.5 border border-white/5 bg-white/3 rounded-xl">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-cyan-400/10 border border-cyan-400/20 flex items-center justify-center text-cyan-400 shrink-0">
                <Sliders className="w-4 h-4" />
              </div>
              <div>
                <p className="text-sm font-bold text-neutral-200">Haptic Feedback</p>
                <p className="text-[10px] text-neutral-400 mt-0.5">Steering wheel active vibration</p>
              </div>
            </div>
            
            <button
              onClick={() => setLocalSettings(prev => ({ ...prev, hapticFeedback: !prev.hapticFeedback }))}
              className={`w-11 h-6 rounded-full transition-colors relative cursor-pointer ${
                localSettings.hapticFeedback ? 'bg-cyan-400' : 'bg-neutral-800'
              }`}
            >
              <div className={`w-4 h-4 rounded-full bg-white absolute top-1 transition-all ${
                localSettings.hapticFeedback ? 'right-1' : 'left-1'
              }`} />
            </button>
          </div>
        </div>

        {/* Mission Profile Radio selection Card */}
        <div className="col-span-12 md:col-span-7 bg-[#11131c]/50 border border-white/10 p-6 rounded-2xl flex flex-col justify-between h-full min-h-[350px]">
          <div>
            <div className="flex items-center justify-between mb-4">
              <span className="text-[10px] font-bold text-cyan-400 tracking-widest uppercase">
                Mission Profile
              </span>
              <Truck className="w-5 h-5 text-neutral-400" />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              
              {/* Standard mode radio card option */}
              <div
                onClick={() => setLocalSettings(prev => ({ ...prev, missionProfile: 'standard' }))}
                className={`relative group cursor-pointer bg-white/3 rounded-xl p-4 border transition-all ${
                  localSettings.missionProfile === 'standard'
                    ? 'border-cyan-400 bg-cyan-400/5'
                    : 'border-white/5 hover:bg-white/10'
                }`}
              >
                <div className="flex flex-col gap-3">
                  <Building className={`w-6 h-6 ${localSettings.missionProfile === 'standard' ? 'text-cyan-400' : 'text-neutral-400'}`} />
                  <h4 className="font-bold text-md text-white">Standard Mode</h4>
                  <p className="text-[10px] text-neutral-400 leading-relaxed">
                    Optimized parameters for daily city commutes and casual highway driving scenarios.
                  </p>
                </div>
              </div>

              {/* Long Haul mode radio card option */}
              <div
                onClick={() => setLocalSettings(prev => ({ ...prev, missionProfile: 'long_haul' }))}
                className={`relative group cursor-pointer bg-white/3 rounded-xl p-4 border transition-all ${
                  localSettings.missionProfile === 'long_haul'
                    ? 'border-cyan-400 bg-cyan-400/5 shadow-[0_0_15px_rgba(99,247,255,0.1)]'
                    : 'border-white/5 hover:bg-white/10'
                }`}
              >
                <div className="flex flex-col gap-3">
                  <Truck className={`w-6 h-6 ${localSettings.missionProfile === 'long_haul' ? 'text-cyan-400' : 'text-neutral-400'}`} />
                  <h4 className="font-bold text-md text-white">Long Haul Mode</h4>
                  <p className="text-[10px] text-neutral-400 leading-relaxed">
                    Aggressive predictive checks designed for commercial heavy logistics and night shifts.
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Long Haul Mode parameters active disclaimer */}
          <div className="mt-6 p-4 bg-cyan-400/10 border border-cyan-400/20 rounded-xl flex items-start gap-3">
            <HelpCircle className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
            <p className="text-[10px] text-cyan-400 font-medium leading-relaxed">
              {localSettings.missionProfile === 'long_haul' 
                ? "LONG HAUL mode uses aggressive pupil-dilation velocity and head pose deviations to trigger warnings 2.5 seconds earlier than Standard mode."
                : "STANDARD mode applies normal aperture thresholds, reducing sensitivity to small micro-yawning occurrences during short trips."}
            </p>
          </div>
        </div>

        {/* Form Actions Footer Row */}
        <div className="col-span-12 flex justify-end gap-4 pt-4">
          <button
            onClick={handleCancel}
            className="px-5 py-3 border border-white/20 hover:bg-white/5 rounded-xl text-neutral-300 hover:text-white text-xs font-bold uppercase tracking-wider flex items-center gap-2 cursor-pointer transition-colors"
          >
            <Undo2 className="w-4 h-4" />
            Cancel Changes
          </button>
          
          <button
            onClick={handleSave}
            className="px-8 py-3 bg-cyan-400 hover:bg-cyan-300 text-neutral-950 font-bold text-xs uppercase tracking-wider rounded-xl transition-all hover:scale-102 cursor-pointer shadow-lg"
          >
            Save Configuration
          </button>
        </div>
      </div>

      {/* Local save toast alert */}
      <AnimatePresence>
        {toastMessage && (
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 50 }}
            className="fixed bottom-6 right-6 z-50 bg-[#1d1f29] border border-cyan-400/40 px-5 py-3 rounded-xl shadow-2xl flex items-center gap-3 text-sm text-white font-sans"
          >
            <CheckCircle className="w-5 h-5 text-cyan-400 fill-cyan-400/10" />
            <p className="font-semibold">{toastMessage}</p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
