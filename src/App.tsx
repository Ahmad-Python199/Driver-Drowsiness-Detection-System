/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { TabType, TelemetryState, SystemSettings, TelemetryEvent } from './types';
import Sidebar from './components/Sidebar';
import Header from './components/Header';
import EmergencyOverlay from './components/EmergencyOverlay';
import HomeView from './components/HomeView';
import MonitorView from './components/MonitorView';
import AnalyticsView from './components/AnalyticsView';
import SettingsView from './components/SettingsView';
import CopilotView from './components/CopilotView';

export default function App() {
  // Global App States
  const [activeTab, setActiveTab] = useState<TabType>('home');
  const [searchValue, setSearchValue] = useState("");

  const [settings, setSettings] = useState<SystemSettings>({
    opticalSource: 'external',
    detectionSensitivity: 7,
    soundAlarm: true,
    visualFlash: true,
    hapticFeedback: false,
    missionProfile: 'long_haul',
  });

  const [telemetry, setTelemetry] = useState<TelemetryState>({
    fatigueLevel: 0.0,
    eyeState: 'OPEN',
    blinkCounter: 0,
    yawnDetection: 'None',
    driveDuration: '00:00:00',
    latencyMs: 0,
    keypointsTracked: 0,
    lEyeAspect: 0.0,
    rEyeAspect: 0.0,
    pitch: 0,
    yaw: 0,
    roll: 0,
    vigilanceConfidence: 100,
    alertLevel: 'low',
    isSimulating: false,
    simulationPhase: 'idle',
    isCameraActive: false,
  });

  const [events, setEvents] = useState<TelemetryEvent[]>([
    {
      id: '1',
      timestamp: '00:00:00',
      type: 'system',
      title: 'New User Profile Initialized',
      description: 'System calibrated at 0.0% fatigue levels. Ready for camera scanning.',
      level: 'Success',
    },
  ]);

  // Event handlers
  const addTelemetryEvent = (
    type: 'alert' | 'system' | 'info',
    title: string,
    description: string,
    level: 'Critical' | 'Success' | 'Info'
  ) => {
    const now = new Date();
    const timeStr = [
      now.getHours().toString().padStart(2, '0'),
      now.getMinutes().toString().padStart(2, '0'),
      now.getSeconds().toString().padStart(2, '0')
    ].join(":");

    const newEvent: TelemetryEvent = {
      id: Date.now().toString(),
      timestamp: timeStr,
      type,
      title,
      description,
      level,
    };

    setEvents((prev) => [newEvent, ...prev]);
  };

  const handleClearEvents = () => {
    setEvents([]);
  };

  const triggerEmergencyOverlay = () => {
    setTelemetry((prev) => ({
      ...prev,
      isSimulating: true,
      simulationPhase: 'critical_alert',
      alertLevel: 'critical',
    }));
  };

  const handleDismissEmergency = () => {
    setTelemetry((prev) => ({
      ...prev,
      isSimulating: false,
      simulationPhase: 'idle',
      eyeState: 'OPEN',
      blinkCounter: 12,
      yawnDetection: 'None',
      lEyeAspect: 0.32,
      rEyeAspect: 0.31,
      vigilanceConfidence: 98,
      alertLevel: 'low',
      fatigueLevel: 2.4,
    }));
    addTelemetryEvent('system', 'Emergency Alert Dismissed', 'Driver confirmed alertness state via tactile confirmation.', 'Success');
  };

  const handleStartSimulation = () => {
    setTelemetry((prev) => ({
      ...prev,
      isSimulating: true,
      simulationPhase: 'warning_onset',
    }));
  };

  // Filter events if search query is present
  const filteredEvents = events.filter(e => 
    e.title.toLowerCase().includes(searchValue.toLowerCase()) || 
    e.description.toLowerCase().includes(searchValue.toLowerCase())
  );

  return (
    <div className="relative min-h-screen bg-[#0A0A0B] text-[#e2e1ef] font-sans antialiased overflow-x-hidden">
      
      {/* Sidebar Left Navigation Panel */}
      <Sidebar
        activeTab={activeTab}
        setActiveTab={(tab) => {
          setActiveTab(tab);
          setSearchValue(""); // Clear search on tab switch
        }}
        triggerEmergency={triggerEmergencyOverlay}
      />

      {/* Main Content Workspace Layout */}
      <div className="ml-[280px] min-h-screen flex flex-col">
        {/* Top Sticky Header */}
        <Header
          searchValue={searchValue}
          onSearchChange={setSearchValue}
          isSimulating={telemetry.isSimulating}
          searchPlaceholder={
            activeTab === 'home' 
              ? 'Search home resources...' 
              : activeTab === 'monitor'
              ? 'Search operator keywords...'
              : activeTab === 'analytics'
              ? 'Search event logs...'
              : activeTab === 'copilot'
              ? 'Ask Safety Copilot safety questions...'
              : 'Search config parameters...'
          }
        />

        {/* Content Canvas */}
        <main className="flex-1 pt-28 pb-16 px-8 max-w-7xl mx-auto w-full">
          {activeTab === 'home' && (
            <HomeView
              onNavigate={setActiveTab}
              onStartSimulation={handleStartSimulation}
            />
          )}

          {activeTab === 'monitor' && (
            <MonitorView
              telemetry={telemetry}
              setTelemetry={setTelemetry}
              settings={settings}
              triggerEmergency={triggerEmergencyOverlay}
              addTelemetryEvent={addTelemetryEvent}
            />
          )}

          {activeTab === 'analytics' && (
            <AnalyticsView
              events={filteredEvents}
              onClearEvents={handleClearEvents}
            />
          )}

          {activeTab === 'settings' && (
            <SettingsView
              settings={settings}
              setSettings={setSettings}
              addTelemetryEvent={addTelemetryEvent}
            />
          )}

          {activeTab === 'copilot' && (
            <CopilotView
              telemetry={telemetry}
              events={events}
              addTelemetryEvent={addTelemetryEvent}
            />
          )}
        </main>
      </div>

      {/* Emergency Active Alert Overlay */}
      <EmergencyOverlay
        isActive={telemetry.simulationPhase === 'critical_alert'}
        onDismiss={handleDismissEmergency}
        soundAlarm={settings.soundAlarm}
        visualFlash={settings.visualFlash}
      />

      {/* Floating Ambient Atmosphere Glimmers */}
      <div className="fixed inset-0 -z-10 pointer-events-none overflow-hidden select-none">
        <div className="absolute top-[-10%] right-[-10%] w-[500px] h-[500px] bg-[#dde1ff]/3 rounded-full blur-[140px]" />
        <div className="absolute bottom-[-10%] left-[-5%] w-[450px] h-[450px] bg-[#63f7ff]/3 rounded-full blur-[120px]" />
      </div>
    </div>
  );
}
