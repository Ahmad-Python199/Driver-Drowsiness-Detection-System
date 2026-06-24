/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Search, Bell, Wifi, User, CheckCircle2 } from 'lucide-react';

interface HeaderProps {
  searchPlaceholder?: string;
  isSimulating: boolean;
  onSearchChange?: (val: string) => void;
  searchValue?: string;
}

export default function Header({
  searchPlaceholder = "Search fleet telemetry...",
  isSimulating,
  onSearchChange,
  searchValue = "",
}: HeaderProps) {
  return (
    <header className="fixed top-0 right-0 w-[calc(100%-280px)] h-20 bg-[#11131c]/50 backdrop-blur-md border-b border-white/5 flex items-center justify-between px-8 z-40">
      {/* Search Input Box */}
      <div className="flex items-center bg-black/40 rounded-full px-4 py-1.5 border border-white/10 w-96">
        <Search className="w-4 h-4 text-neutral-400 mr-2 shrink-0" />
        <input
          type="text"
          value={searchValue}
          onChange={(e) => onSearchChange?.(e.target.value)}
          className="bg-transparent border-none outline-none focus:ring-0 text-sm text-neutral-200 placeholder:text-neutral-500 w-full"
          placeholder={searchPlaceholder}
        />
      </div>

      {/* Right Navigation Controls */}
      <div className="flex items-center gap-6">
        {/* Connection status and telemetry indicators */}
        <div className="flex items-center gap-4 text-neutral-400 border-r border-white/10 pr-6">
          <button className="relative p-1 hover:text-cyan-400 transition-colors cursor-pointer group">
            <Bell className="w-5 h-5 text-neutral-400 group-hover:text-cyan-400" />
            <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-cyan-400 border border-neutral-900 animate-ping" />
          </button>
          
          <button className="p-1 hover:text-cyan-400 transition-colors cursor-pointer">
            <Wifi className="w-5 h-5 text-neutral-400 hover:text-cyan-400" />
          </button>

          <button className="p-1 hover:text-cyan-400 transition-colors cursor-pointer">
            <User className="w-5 h-5 text-neutral-400 hover:text-cyan-400" />
          </button>
        </div>

        {/* Live System Signal */}
        <div className="flex flex-col items-end select-none">
          <div className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse shadow-[0_0_8px_#63f7ff]" />
            <span className="font-sans text-xs font-semibold text-cyan-400 tracking-wider">
              LIVE STATUS
            </span>
          </div>
          <span className="text-[10px] text-neutral-400 font-medium uppercase tracking-widest mt-0.5">
            SECURE CONNECTION: ACTIVE
          </span>
        </div>
      </div>
    </header>
  );
}
