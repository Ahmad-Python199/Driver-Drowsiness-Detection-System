/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { TabType } from '../types';
import {
  LayoutDashboard,
  Video,
  TrendingUp,
  Settings,
  AlertOctagon,
  ShieldAlert,
  Sparkles,
} from 'lucide-react';

interface SidebarProps {
  activeTab: TabType;
  setActiveTab: (tab: TabType) => void;
  triggerEmergency: () => void;
  adminId?: string;
}

export default function Sidebar({
  activeTab,
  setActiveTab,
  triggerEmergency,
  adminId = "DS-9921-X",
}: SidebarProps) {
  const menuItems = [
    { id: 'home' as TabType, label: 'Home', icon: LayoutDashboard },
    { id: 'monitor' as TabType, label: 'Monitor', icon: Video },
    { id: 'analytics' as TabType, label: 'Analytics', icon: TrendingUp },
    { id: 'settings' as TabType, label: 'Settings', icon: Settings },
    { id: 'copilot' as TabType, label: 'AI Copilot', icon: Sparkles },
  ];

  const adminAvatarUrl = "https://lh3.googleusercontent.com/aida-public/AB6AXuASXwc7CNOaGOF08qf3HR7hYeo8O4FX1YEqW1CbDwCy2RnPkVwY6x3F_h5lTO4auQswMIJZDZUc9V5vQSuC2eT3ZdIXFQxWCAzFnqyMp-7Zu61BtiLHEIKwN1gNjaWFcF29bcTJazIZ0lyFwB3K7pkw4vEYWRTLoRG1GfhRIXS1whBpyNtZOO9QSrsgSQVqluTCpLWpuICYJ9hssk1o6nOXBfaiX5TWLTXPVsl1smXQRtCsdXmOMe0Kk1cd4v-CoKu2yJrH-Obnyck";

  return (
    <aside className="fixed left-0 top-0 h-full w-[280px] border-r border-white/10 bg-[#11131c]/30 backdrop-blur-xl flex flex-col py-6 z-50">
      {/* Brand Header */}
      <div className="px-6 mb-8 select-none">
        <h1 className="text-2xl font-extrabold tracking-tight bg-gradient-to-r from-cyan-400 to-blue-300 bg-clip-text text-transparent">
          DriveSafe AI
        </h1>
        <p className="text-xs font-semibold uppercase tracking-widest text-neutral-400 opacity-80 mt-1">
          Vigilance System
        </p>
      </div>

      {/* Navigation Menu */}
      <nav className="flex-1 space-y-1.5 px-3">
        {menuItems.map((item) => {
          const IconComponent = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`w-full flex items-center gap-4 px-4 py-3 rounded-xl transition-all duration-300 relative cursor-pointer text-left ${
                isActive
                  ? 'text-cyan-400 bg-white/5 border-l-4 border-cyan-400 font-medium shadow-[0_0_15px_rgba(99,247,255,0.05)]'
                  : 'text-neutral-400 hover:bg-white/5 hover:text-white'
              }`}
            >
              <IconComponent className={`w-5 h-5 ${isActive ? 'text-cyan-400' : 'text-neutral-400'}`} />
              <span className="font-sans text-sm">{item.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Emergency Trigger & Admin Footer */}
      <div className="mt-auto px-4 space-y-6">
        {/* Red Emergency Panic Button */}
        <button
          onClick={triggerEmergency}
          className="w-full py-4.5 bg-red-950 hover:bg-red-900 border border-red-500/30 text-red-100 font-sans font-bold text-xs tracking-widest rounded-xl hover:brightness-125 transition-all active:scale-95 flex items-center justify-center gap-2 cursor-pointer shadow-[0_0_20px_rgba(239,68,68,0.1)]"
        >
          <ShieldAlert className="w-4 h-4 text-red-400 animate-pulse" />
          EMERGENCY
        </button>

        {/* System Admin Identity */}
        <div className="flex items-center gap-3 p-3 bg-white/3 rounded-xl border border-white/5">
          <div className="w-10 h-10 rounded-full overflow-hidden border border-white/10 bg-neutral-800 shrink-0">
            <img
              className="w-full h-full object-cover"
              src={adminAvatarUrl}
              alt="System Administrator Avatar"
              referrerPolicy="no-referrer"
            />
          </div>
          <div className="overflow-hidden">
            <p className="text-xs font-bold text-neutral-200 uppercase tracking-wider truncate">
              Admin
            </p>
            <p className="text-[10px] text-neutral-400 uppercase tracking-tighter truncate">
              ID: {adminId}
            </p>
          </div>
        </div>
      </div>
    </aside>
  );
}
