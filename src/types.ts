/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type TabType = 'home' | 'monitor' | 'analytics' | 'settings' | 'copilot';

export interface TelemetryState {
  fatigueLevel: number;
  eyeState: 'OPEN' | 'CLOSED';
  blinkCounter: number;
  yawnDetection: 'None' | 'Yawning';
  driveDuration: string;
  latencyMs: number;
  keypointsTracked: number;
  lEyeAspect: number;
  rEyeAspect: number;
  pitch: number;
  yaw: number;
  roll: number;
  vigilanceConfidence: number;
  alertLevel: 'low' | 'moderate' | 'critical';
  isSimulating: boolean;
  simulationPhase: 'idle' | 'warning_onset' | 'critical_alert';
  isCameraActive: boolean;
}

export interface SystemSettings {
  opticalSource: string;
  detectionSensitivity: number;
  soundAlarm: boolean;
  visualFlash: boolean;
  hapticFeedback: boolean;
  missionProfile: 'standard' | 'long_haul';
}

export interface TelemetryEvent {
  id: string;
  timestamp: string;
  type: 'alert' | 'system' | 'info';
  title: string;
  description: string;
  level: 'Critical' | 'Success' | 'Info';
}
