/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { TelemetryState, SystemSettings } from '../types';
import {
  Eye,
  ScanEye,
  Minimize,
  Maximize,
  VideoOff,
  Video,
  Grid,
  TrendingUp,
  AlertTriangle,
  Play,
  RotateCcw,
  Gauge,
  Activity,
  Award,
  PhoneCall,
  Clock,
  Compass,
} from 'lucide-react';

interface MonitorViewProps {
  telemetry: TelemetryState;
  setTelemetry: React.Dispatch<React.SetStateAction<TelemetryState>>;
  settings: SystemSettings;
  triggerEmergency: () => void;
  addTelemetryEvent: (type: 'alert' | 'system' | 'info', title: string, desc: string, level: 'Critical' | 'Success' | 'Info') => void;
}

export default function MonitorView({
  telemetry,
  setTelemetry,
  settings,
  triggerEmergency,
  addTelemetryEvent,
}: MonitorViewProps) {
  // UI states
  const [isZoomed, setIsZoomed] = useState(false);
  const [isCameraFeedOn, setIsCameraFeedOn] = useState(true);
  const [isGridView, setIsGridView] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [simSecondsLeft, setSimSecondsLeft] = useState<number | null>(null);

  // Real-time Webcam FaceMesh States and Refs
  const [webcamEnabled, setWebcamEnabled] = useState(false);
  const [scriptsLoaded, setScriptsLoaded] = useState(false);
  const [loadingScripts, setLoadingScripts] = useState(false);
  const [webcamError, setWebcamError] = useState<string | null>(null);
  const [webcamLoading, setWebcamLoading] = useState(false);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const faceMeshRef = useRef<any>(null);
  const cameraRef = useRef<any>(null);
  const consecutiveClosedFramesRef = useRef<number>(0);

  const driverImgUrl = "https://lh3.googleusercontent.com/aida-public/AB6AXuBGwZvMemViL33x2D-0Ow5KbMIhr81Z3soFSn4FkK9wqPIB59Mp1ewVDRKGMXdr9LQM2LWaVV_521VlZngSIHLv13xXWvvGVDmBHc_FPZK0snxUJgFmZwI_6Bfc4Oz-L4vQz72Kw0uc6vpzv7nk_DJGTmN9yoPQbFRkjcUqldlDgSnHhG5nOc5UQKa4gx0gHptQYjl8s454KvfO3QcuPrIzsUaVXZirr3hCAwmOHi0hNMJa7S6i0fourA5NPUWpIKVy0g8HsFb9Vd0";
  const operatorAvatarUrl = "https://lh3.googleusercontent.com/aida-public/AB6AXuBmwmvUn66MyoABEck1CfxDnePwqQeEM0YPjwj3dZ8gXUXo34T3ERFbBLuFQ3EjBYWq_HgN8WC4kJ4t9LCpYCvJEbeP0m4esDm10WtfcJTXSV3_IAzO2KmjWIBBAG-L7cN1uAmCCIpLfQ-76VSRxzuqH89nMD-SRgqqkbfokfAe439TrKJ0u81AI_K5DklJYFLATtDckU-TUYwoDc6TN4TPGptsryWxmJREVuE_OpTF6CWIIQqFeF3STix_2LXB9qPXHQgT3oD6EG4";

  // Math Distance & Ratios Helpers
  const getDistance = (p1: any, p2: any) => {
    if (!p1 || !p2) return 0;
    const dx = p1.x - p2.x;
    const dy = p1.y - p2.y;
    return Math.sqrt(dx * dx + dy * dy);
  };

  const calculateEAR = (landmarks: any[]) => {
    // Left eye: 362, 385, 387, 263, 373, 380
    const l_p1 = landmarks[362];
    const l_p2 = landmarks[385];
    const l_p3 = landmarks[387];
    const l_p4 = landmarks[263];
    const l_p5 = landmarks[373];
    const l_p6 = landmarks[380];

    let l_ear = 0.32;
    if (l_p1 && l_p2 && l_p3 && l_p4 && l_p5 && l_p6) {
      const d_v1 = getDistance(l_p2, l_p6);
      const d_v2 = getDistance(l_p3, l_p5);
      const d_h = getDistance(l_p1, l_p4);
      if (d_h > 0) {
        l_ear = (d_v1 + d_v2) / (2.0 * d_h);
      }
    }

    // Right eye: 33, 160, 158, 133, 153, 144
    const r_p1 = landmarks[33];
    const r_p2 = landmarks[160];
    const r_p3 = landmarks[158];
    const r_p4 = landmarks[133];
    const r_p5 = landmarks[153];
    const r_p6 = landmarks[144];

    let r_ear = 0.31;
    if (r_p1 && r_p2 && r_p3 && r_p4 && r_p5 && r_p6) {
      const d_v1 = getDistance(r_p2, r_p6);
      const d_v2 = getDistance(r_p3, r_p5);
      const d_h = getDistance(r_p1, r_p4);
      if (d_h > 0) {
        r_ear = (d_v1 + d_v2) / (2.0 * d_h);
      }
    }

    return { left: l_ear, right: r_ear, average: (l_ear + r_ear) / 2 };
  };

  const calculateMAR = (landmarks: any[]) => {
    const p1 = landmarks[13];
    const p2 = landmarks[14];
    const p3 = landmarks[78];
    const p4 = landmarks[308];
    if (p1 && p2 && p3 && p4) {
      const d_v = getDistance(p1, p2);
      const d_h = getDistance(p3, p4);
      if (d_h > 0) {
        return d_v / d_h;
      }
    }
    return 0.1;
  };

  const estimatePose = (landmarks: any[]) => {
    const nose = landmarks[4];
    const left_face = landmarks[234];
    const right_face = landmarks[454];
    const top_face = landmarks[10];
    const bottom_face = landmarks[152];
    const left_eye = landmarks[263];
    const right_eye = landmarks[33];

    let yaw = 0;
    let pitch = 0;
    let roll = 0;

    if (nose && left_face && right_face) {
      const d_left = getDistance(nose, left_face);
      const d_right = getDistance(nose, right_face);
      const total_w = d_left + d_right;
      if (total_w > 0) {
        const ratio = d_left / total_w; 
        yaw = (ratio - 0.5) * 110; 
      }
    }

    if (nose && top_face && bottom_face) {
      const d_top = getDistance(nose, top_face);
      const d_bottom = getDistance(nose, bottom_face);
      const total_h = d_top + d_bottom;
      if (total_h > 0) {
        const ratio = d_top / total_h; 
        pitch = (ratio - 0.42) * 90;
      }
    }

    if (left_eye && right_eye) {
      const dy = left_eye.y - right_eye.y;
      const dx = left_eye.x - right_eye.x;
      if (dx !== 0) {
        roll = Math.atan2(dy, dx) * (180 / Math.PI);
      }
    }

    return { pitch, yaw, roll };
  };

  // Dynamic script loading for MediaPipe FaceMesh
  useEffect(() => {
    if (!webcamEnabled || scriptsLoaded || loadingScripts) return;

    setLoadingScripts(true);
    setWebcamLoading(true);

    const loadScript = (src: string): Promise<void> => {
      return new Promise((resolve, reject) => {
        if (document.querySelector(`script[src="${src}"]`)) {
          resolve();
          return;
        }
        const script = document.createElement('script');
        script.src = src;
        script.crossOrigin = 'anonymous';
        script.onload = () => resolve();
        script.onerror = () => reject(new Error(`Failed to load ${src}`));
        document.head.appendChild(script);
      });
    };

    Promise.all([
      loadScript('https://unpkg.com/@mediapipe/camera_utils/camera_utils.js'),
      loadScript('https://unpkg.com/@mediapipe/face_mesh/face_mesh.js')
    ])
      .then(() => {
        setScriptsLoaded(true);
        setLoadingScripts(false);
      })
      .catch((err) => {
        console.error("Error loading MediaPipe scripts", err);
        setWebcamError("Failed to load facial tracking modules. Check internet access.");
        setLoadingScripts(false);
        setWebcamLoading(false);
        setWebcamEnabled(false);
      });
  }, [webcamEnabled, scriptsLoaded, loadingScripts]);

  // FaceMesh tracking effect
  useEffect(() => {
    if (!webcamEnabled || !scriptsLoaded) {
      if (cameraRef.current) {
        try {
          cameraRef.current.stop();
        } catch (e) {}
        cameraRef.current = null;
      }
      if (faceMeshRef.current) {
        try {
          faceMeshRef.current.close();
        } catch (e) {}
        faceMeshRef.current = null;
      }
      setWebcamLoading(false);
      return;
    }

    const videoElement = videoRef.current;
    const canvasElement = canvasRef.current;
    if (!videoElement || !canvasElement) return;

    setWebcamLoading(true);
    setWebcamError(null);

    let active = true;

    const FaceMeshClass = (window as any).FaceMesh;
    if (!FaceMeshClass) {
      setWebcamError("Facial analysis engine could not be instantiated.");
      setWebcamLoading(false);
      return;
    }

    const faceMesh = new FaceMeshClass({
      locateFile: (file: string) => {
        // Force standard non-SIMD WebAssembly files for maximum compatibility in sandboxed frames
        const targetFile = file.replace('simd_wasm_bin', 'wasm_bin');
        return `https://unpkg.com/@mediapipe/face_mesh/${targetFile}`;
      }
    });

    faceMesh.setOptions({
      maxNumFaces: 1,
      refineLandmarks: true,
      minDetectionConfidence: 0.5,
      minTrackingConfidence: 0.5
    });

    faceMeshRef.current = faceMesh;

    faceMesh.onResults((results: any) => {
      if (!active) return;
      setWebcamLoading(false);

      const ctx = canvasElement.getContext('2d');
      if (!ctx) return;

      if (canvasElement.width !== results.image.width || canvasElement.height !== results.image.height) {
        canvasElement.width = results.image.width;
        canvasElement.height = results.image.height;
      }

      ctx.clearRect(0, 0, canvasElement.width, canvasElement.height);

      if (isCameraFeedOn) {
        ctx.drawImage(results.image, 0, 0, canvasElement.width, canvasElement.height);
      } else {
        ctx.fillStyle = '#090a0f';
        ctx.fillRect(0, 0, canvasElement.width, canvasElement.height);
      }

      if (!results.multiFaceLandmarks || results.multiFaceLandmarks.length === 0) {
        setTelemetry(prev => ({
          ...prev,
          vigilanceConfidence: Math.max(20, prev.vigilanceConfidence - 0.5),
          keypointsTracked: 0
        }));
        return;
      }

      const landmarks = results.multiFaceLandmarks[0];
      const earData = calculateEAR(landmarks);
      const mar = calculateMAR(landmarks);
      const pose = estimatePose(landmarks);

      const sensitivity = settings.detectionSensitivity;
      const consecutiveFramesThreshold = Math.max(8, 40 - sensitivity * 3.2);
      const earThreshold = 0.18;
      const eyesClosed = earData.average < earThreshold;

      let nextEyeState: 'OPEN' | 'CLOSED' = 'OPEN';
      let nextYawn: 'None' | 'Yawning' = 'None';

      if (eyesClosed) {
        consecutiveClosedFramesRef.current += 1;
      } else {
        consecutiveClosedFramesRef.current = 0;
      }

      if (consecutiveClosedFramesRef.current >= consecutiveFramesThreshold) {
        nextEyeState = 'CLOSED';
        
        setTelemetry(prev => {
          if (prev.simulationPhase !== 'critical_alert') {
            setTimeout(() => {
              triggerEmergency();
              addTelemetryEvent('alert', 'Driver Sleep Detected', `Eye Aspect Ratio fell below threshold!`, 'Critical');
            }, 0);
          }
          return {
            ...prev,
            simulationPhase: 'critical_alert',
            alertLevel: 'critical',
            eyeState: 'CLOSED',
            fatigueLevel: Math.min(100, prev.fatigueLevel + 1.5),
            vigilanceConfidence: Math.max(5, prev.vigilanceConfidence - 5)
          };
        });
      } else {
        nextEyeState = eyesClosed ? 'CLOSED' : 'OPEN';
      }

      if (mar > 0.45) {
        nextYawn = 'Yawning';
      }

      setTelemetry(prev => {
        const currentVigilance = nextEyeState === 'CLOSED'
          ? Math.max(5, prev.vigilanceConfidence - 8)
          : Math.min(99.4, prev.vigilanceConfidence + (eyesClosed ? -2 : 0.4));
        
        const nextFatigue = nextYawn === 'Yawning'
          ? Math.min(98.5, prev.fatigueLevel + 0.3)
          : (nextEyeState === 'CLOSED' ? Math.min(100, prev.fatigueLevel + 1) : Math.max(1.8, prev.fatigueLevel - 0.05));

        return {
          ...prev,
          lEyeAspect: earData.left,
          rEyeAspect: earData.right,
          eyeState: nextEyeState,
          yawnDetection: nextYawn,
          vigilanceConfidence: Number(currentVigilance.toFixed(1)),
          fatigueLevel: Number(nextFatigue.toFixed(1)),
          pitch: Math.round(pose.pitch),
          yaw: Math.round(pose.yaw),
          roll: Math.round(pose.roll),
          keypointsTracked: landmarks.length,
          latencyMs: Math.round(10 + Math.random() * 8)
        };
      });

      // DRAW NEON FACE MESH OVERLAYS
      // Red if eyes are closed or starting to close, green if open
      const isClosing = eyesClosed || earData.average < 0.22;
      const colorOutline = isClosing ? '#ef4444' : '#10b981';
      const colorSecondary = isClosing ? '#b91c1c' : '#059669';

      const FaceOvalConn = (window as any).FACEMESH_FACE_OVAL;
      if (FaceOvalConn) {
        drawConnectors(ctx, landmarks, FaceOvalConn, colorOutline, 1.5);
      }

      const LeftEyeConn = (window as any).FACEMESH_LEFT_EYE;
      const RightEyeConn = (window as any).FACEMESH_RIGHT_EYE;
      if (LeftEyeConn) drawConnectors(ctx, landmarks, LeftEyeConn, colorOutline, 1);
      if (RightEyeConn) drawConnectors(ctx, landmarks, RightEyeConn, colorOutline, 1);

      const LeftEyebrowConn = (window as any).FACEMESH_LEFT_EYEBROW;
      const RightEyebrowConn = (window as any).FACEMESH_RIGHT_EYEBROW;
      if (LeftEyebrowConn) drawConnectors(ctx, landmarks, LeftEyebrowConn, colorOutline, 1);
      if (RightEyebrowConn) drawConnectors(ctx, landmarks, RightEyebrowConn, colorOutline, 1);

      const LipsConn = (window as any).FACEMESH_LIPS;
      if (LipsConn) drawConnectors(ctx, landmarks, LipsConn, colorSecondary, 1);

      const l_top = landmarks[385];
      const l_bot = landmarks[373];
      if (l_top && l_bot) {
        ctx.strokeStyle = colorOutline;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(l_top.x * canvasElement.width, l_top.y * canvasElement.height);
        ctx.lineTo(l_bot.x * canvasElement.width, l_bot.y * canvasElement.height);
        ctx.stroke();
      }

      const r_top = landmarks[160];
      const r_bot = landmarks[144];
      if (r_top && r_bot) {
        ctx.strokeStyle = colorOutline;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(r_top.x * canvasElement.width, r_top.y * canvasElement.height);
        ctx.lineTo(r_bot.x * canvasElement.width, r_bot.y * canvasElement.height);
        ctx.stroke();
      }

      const noseTip = landmarks[4];
      if (noseTip) {
        const nx = noseTip.x * canvasElement.width;
        const ny = noseTip.y * canvasElement.height;
        ctx.strokeStyle = colorSecondary;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(nx - 8, ny);
        ctx.lineTo(nx + 8, ny);
        ctx.moveTo(nx, ny - 8);
        ctx.lineTo(nx, ny + 8);
        ctx.stroke();
        
        ctx.fillStyle = colorOutline;
        ctx.beginPath();
        ctx.arc(nx, ny, 2.5, 0, 2 * Math.PI);
        ctx.fill();
      }
    });

    function drawConnectors(ctx: CanvasRenderingContext2D, landmarks: any[], connections: any[][], color: string, lineWidth = 1) {
      ctx.strokeStyle = color;
      ctx.lineWidth = lineWidth;
      for (const connection of connections) {
        const start = landmarks[connection[0]];
        const end = landmarks[connection[1]];
        if (start && end) {
          ctx.beginPath();
          ctx.moveTo(start.x * ctx.canvas.width, start.y * ctx.canvas.height);
          ctx.lineTo(end.x * ctx.canvas.width, end.y * ctx.canvas.height);
          ctx.stroke();
        }
      }
    }

    const CameraClass = (window as any).Camera;
    if (CameraClass) {
      const camera = new CameraClass(videoElement, {
        onFrame: async () => {
          if (active && faceMeshRef.current) {
            try {
              await faceMeshRef.current.send({ image: videoElement });
            } catch (err) {
              console.error("MediaPipe FaceMesh processing error:", err);
            }
          }
        },
        width: 640,
        height: 480
      });
      cameraRef.current = camera;
      
      camera.start()
        .then(() => {
          if (active) {
            setWebcamLoading(false);
          }
        })
        .catch((err: any) => {
          console.error("Camera start failed", err);
          if (active) {
            setWebcamError("Camera access denied or device already in use.");
            setWebcamLoading(false);
            setWebcamEnabled(false);
          }
        });
    } else {
      setWebcamError("Camera utilities library not available.");
      setWebcamLoading(false);
      setWebcamEnabled(false);
    }

    return () => {
      active = false;
      if (cameraRef.current) {
        try {
          cameraRef.current.stop();
        } catch (e) {}
        cameraRef.current = null;
      }
      if (faceMeshRef.current) {
        try {
          faceMeshRef.current.close();
        } catch (e) {}
        faceMeshRef.current = null;
      }
    };
  }, [webcamEnabled, scriptsLoaded, isCameraFeedOn]);

  // Micro-interactions and fluctuation of numbers
  useEffect(() => {
    if (webcamEnabled) return;

    const timer = setInterval(() => {
      // Small random variations to simulate live active camera tracking
      setTelemetry((prev) => {
        if (prev.simulationPhase !== 'idle') return prev;

        const variation = (Math.random() * 0.04 - 0.02);
        const nextLEye = Math.max(0.28, Math.min(0.42, Number((prev.lEyeAspect + variation).toFixed(2))));
        const nextREye = Math.max(0.27, Math.min(0.41, Number((prev.rEyeAspect + variation).toFixed(2))));
        const nextConfidence = Math.max(96, Math.min(99, Number((prev.vigilanceConfidence + (Math.random() * 0.4 - 0.2)).toFixed(1))));
        
        return {
          ...prev,
          lEyeAspect: nextLEye,
          rEyeAspect: nextREye,
          vigilanceConfidence: nextConfidence,
          pitch: Math.max(-3, Math.min(5, prev.pitch + Math.floor(Math.random() * 3 - 1))),
          yaw: Math.max(-4, Math.min(4, prev.yaw + Math.floor(Math.random() * 3 - 1))),
          roll: Math.max(-2, Math.min(2, prev.roll + Math.floor(Math.random() * 2 - 0.5))),
        };
      });
    }, 2000);

    return () => clearInterval(timer);
  }, [setTelemetry, webcamEnabled]);

  // Handle Drowsiness Simulator Sequence
  const startDrowsinessSimulation = () => {
    if (telemetry.isSimulating) return;

    addTelemetryEvent('system', 'Simulation Initiated', 'User started driver drowsiness simulation script.', 'Info');
    setTelemetry(prev => ({
      ...prev,
      isSimulating: true,
      simulationPhase: 'warning_onset'
    }));
    
    // Countdown process
    setSimSecondsLeft(4);
  };

  useEffect(() => {
    if (simSecondsLeft === null) return;

    if (simSecondsLeft > 0) {
      const timeout = setTimeout(() => {
        setSimSecondsLeft(simSecondsLeft - 1);
        
        // Progressively degrade metrics
        setTelemetry(prev => {
          const ratioMultiplier = (simSecondsLeft / 4);
          const degradedLEye = Number((0.32 * ratioMultiplier).toFixed(2));
          const degradedREye = Number((0.31 * ratioMultiplier).toFixed(2));
          const degradedConfidence = Math.round(98 * ratioMultiplier);
          
          return {
            ...prev,
            lEyeAspect: Math.max(0.06, degradedLEye),
            rEyeAspect: Math.max(0.05, degradedREye),
            vigilanceConfidence: Math.max(12, degradedConfidence),
            eyeState: simSecondsLeft <= 2 ? 'CLOSED' : 'OPEN',
            yawnDetection: simSecondsLeft <= 3 ? 'Yawning' : 'None',
            blinkCounter: simSecondsLeft <= 2 ? 2 : 12,
            alertLevel: simSecondsLeft <= 2 ? 'critical' : 'moderate',
            fatigueLevel: Number(((1 - ratioMultiplier) * 85 + 2.4).toFixed(1)),
          };
        });

      }, 1000);
      return () => clearTimeout(timeout);
    } else {
      // Countdown finished -> TRIGGER ACTIVE CRITICAL OVERLAY ALARM
      setSimSecondsLeft(null);
      setTelemetry(prev => ({
        ...prev,
        simulationPhase: 'critical_alert',
        alertLevel: 'critical',
        eyeState: 'CLOSED',
        lEyeAspect: 0.04,
        rEyeAspect: 0.03,
        vigilanceConfidence: 8.5
      }));
      triggerEmergency();
      addTelemetryEvent('alert', 'Eyes Closed Triggered', 'Driver fell asleep! Heavy eyelids detected.', 'Critical');
    }
  }, [simSecondsLeft, setTelemetry, triggerEmergency]);

  const resetSimulationState = () => {
    setTelemetry(prev => ({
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
    setSimSecondsLeft(null);
    showToast("Simulator recalibrated successfully");
    addTelemetryEvent('system', 'System Re-calibration', 'Automated system restart and telemetry reset.', 'Success');
  };

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  const triggerCalibration = () => {
    showToast("Camera focal point recalibrated.");
    addTelemetryEvent('system', 'Optical Auto-Focus', 'Camera focal calibration completed successfully.', 'Success');
  };

  // Convert drive duration string to simulated counter
  const [liveDuration, setLiveDuration] = useState("02:44:12");
  useEffect(() => {
    const timer = setInterval(() => {
      setLiveDuration(prev => {
        const parts = prev.split(":").map(Number);
        let seconds = parts[2] + 1;
        let minutes = parts[1];
        let hours = parts[0];
        
        if (seconds >= 60) {
          seconds = 0;
          minutes += 1;
        }
        if (minutes >= 60) {
          minutes = 0;
          hours += 1;
        }
        
        return [
          hours.toString().padStart(2, '0'),
          minutes.toString().padStart(2, '0'),
          seconds.toString().padStart(2, '0')
        ].join(":");
      });
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="space-y-6 pb-12 select-none">
      
      {/* Simulation Banner Info */}
      <AnimatePresence>
        {telemetry.isSimulating && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="bg-red-500/10 border border-red-500/30 rounded-xl p-4 flex items-center justify-between gap-4"
          >
            <div className="flex items-center gap-3">
              <AlertTriangle className="w-5 h-5 text-red-400 animate-bounce" />
              <div>
                <p className="text-sm font-bold text-red-200 uppercase">
                  Active Drowsiness Simulation
                </p>
                <p className="text-xs text-neutral-400">
                  {simSecondsLeft !== null 
                    ? `Simulating slow fatigue onset. Critical event triggering in ${simSecondsLeft} seconds...` 
                    : `Emergency Alarm is ACTIVE! Click 'DISMISS' on the alert overlay or 'Reset Simulator' below to return driver to normal awake state.`}
                </p>
              </div>
            </div>
            <button
              onClick={resetSimulationState}
              className="px-3 py-1.5 bg-red-500/20 hover:bg-red-500 text-red-300 hover:text-white rounded text-xs font-bold transition-all cursor-pointer"
            >
              Reset Simulator
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="grid grid-cols-12 gap-6 h-full items-start">
        {/* Left Interactive Camera Monitoring Feed Panel */}
        <div className="col-span-12 lg:col-span-8 space-y-6 flex flex-col">
          
          <div className="relative glass-panel rounded-2xl overflow-hidden border border-white/10 aspect-video group">
            {/* Hidden Video element for streaming camera frames to face mesh */}
            {webcamEnabled && (
              <video
                ref={videoRef}
                style={{ position: 'absolute', width: '1px', height: '1px', opacity: 0, pointerEvents: 'none' }}
                playsInline
                muted
                autoPlay
              />
            )}

            {/* Render Canvas or Static Image */}
            {webcamEnabled ? (
              <canvas
                ref={canvasRef}
                className="absolute inset-0 w-full h-full object-cover bg-black"
                style={{ transform: 'scaleX(-1)' }}
              />
            ) : (
              isCameraFeedOn ? (
                <div 
                  onClick={() => {
                    setWebcamEnabled(true);
                    showToast("Accessing webcam...");
                  }}
                  className="absolute inset-0 cursor-pointer group/feed overflow-hidden"
                  title="Click to activate real-time webcam face recognition"
                >
                  <motion.img
                    animate={{ scale: isZoomed ? 1.25 : 1 }}
                    className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover/feed:scale-105"
                    src={driverImgUrl}
                    alt="AI Tracking Face Camera Stream"
                    referrerPolicy="no-referrer"
                  />
                  {/* Glassmorphism prompt overlay on hover */}
                  <div className="absolute inset-0 bg-neutral-950/50 opacity-0 group-hover/feed:opacity-100 transition-opacity duration-300 flex flex-col items-center justify-center backdrop-blur-[2px]">
                    <div className="bg-neutral-900/90 backdrop-blur-md px-5 py-4 rounded-xl border border-white/10 text-center shadow-[0_0_30px_rgba(6,182,212,0.15)] transform translate-y-3 group-hover/feed:translate-y-0 transition-transform duration-300 max-w-[280px]">
                      <div className="w-10 h-10 bg-cyan-400/20 rounded-full flex items-center justify-center mx-auto mb-2 border border-cyan-400/30">
                        <Video className="w-5 h-5 text-cyan-300 animate-pulse" />
                      </div>
                      <p className="text-xs font-extrabold text-white uppercase tracking-wider">Start Live Face Tracking</p>
                      <p className="text-[10px] text-neutral-400 mt-1">Click anywhere to use your real camera for live eye & yawn tracking</p>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="absolute inset-0 bg-neutral-950 flex flex-col items-center justify-center text-neutral-500">
                  <VideoOff className="w-16 h-16 text-neutral-600 mb-2 animate-pulse" />
                  <p className="text-sm font-semibold uppercase tracking-wider">Camera Stream Offline</p>
                  <p className="text-xs text-neutral-600 mt-1">Optical device feed cut off by system admin</p>
                </div>
              )
            )}

            {/* Webcam loading spinner */}
            {webcamEnabled && webcamLoading && (
              <div className="absolute inset-0 bg-neutral-950/80 backdrop-blur-md flex flex-col items-center justify-center text-neutral-300 z-20">
                <div className="w-10 h-10 border-4 border-cyan-400/20 border-t-cyan-400 rounded-full animate-spin mb-3" />
                <p className="text-xs font-bold tracking-widest uppercase text-cyan-300 text-center">Initializing Live Face Mesh...</p>
                <p className="text-[10px] text-neutral-500 mt-1 text-center">Loading AI model modules from MediaPipe CDN</p>
              </div>
            )}

            {/* Webcam error display */}
            {webcamEnabled && webcamError && (
              <div className="absolute inset-0 bg-red-950/95 backdrop-blur-md flex flex-col items-center justify-center text-red-200 p-6 text-center z-20">
                <AlertTriangle className="w-12 h-12 text-red-500 mb-2 animate-bounce" />
                <p className="text-xs font-bold tracking-widest uppercase text-red-400">Webcam Connection Error</p>
                <p className="text-[11px] text-neutral-300 mt-2 max-w-sm">{webcamError}</p>
                <button
                  onClick={() => setWebcamEnabled(false)}
                  className="mt-4 px-3 py-1.5 bg-white/10 hover:bg-white/20 text-white rounded-lg text-xs font-bold transition-all border border-white/10 cursor-pointer"
                >
                  Return to Simulated Mode
                </button>
              </div>
            )}

            {/* Holographic grid lines face mesh visual overlay */}
            {isCameraFeedOn && !webcamError && (
              <div className="absolute inset-0 bg-[radial-gradient(circle,rgba(99,247,255,0.06)_1px,transparent_1px)] bg-[size:16px_16px] pointer-events-none opacity-80" />
            )}

            {/* HUD Overlay Camera and GPS Labels */}
            <div className="absolute top-4 left-4 flex flex-col gap-1.5 z-10">
              <div className="flex items-center gap-2 px-3 py-1 bg-black/60 backdrop-blur-md rounded-lg border border-white/10">
                <span className={`w-2 h-2 rounded-full ${telemetry.simulationPhase === 'critical_alert' ? 'bg-red-500 animate-ping' : 'bg-red-500 animate-pulse'}`} />
                <span className="text-[10px] font-bold text-neutral-300 tracking-widest uppercase">
                  {telemetry.simulationPhase === 'critical_alert' ? "ALERT TRIGGERED" : "REC LIVE: CAM_INTERNAL_01"}
                </span>
              </div>
              <div className="px-3 py-0.5 bg-black/40 backdrop-blur-md rounded-lg border border-white/5 text-[9px] text-neutral-400 font-medium tracking-wider">
                COORD: 34.0522° N, 118.2437° W
              </div>
            </div>

            {/* Webcam Quick-Activation floating button */}
            {!webcamEnabled && isCameraFeedOn && (
              <div className="absolute top-4 right-4 z-10">
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    setWebcamEnabled(true);
                    showToast("Accessing webcam...");
                  }}
                  className="px-3.5 py-2 bg-gradient-to-r from-cyan-400 to-blue-500 hover:from-cyan-300 hover:to-blue-400 text-neutral-950 font-extrabold text-[10px] uppercase tracking-wider rounded-lg transition-all border border-cyan-400/20 flex items-center gap-1.5 cursor-pointer shadow-[0_0_15px_rgba(34,211,238,0.25)] animate-pulse"
                >
                  <Video className="w-3.5 h-3.5" />
                  Enable Real Webcam
                </button>
              </div>
            )}

            {/* Central Awake/Drowsy status indicator display */}
            {isCameraFeedOn && (
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 flex flex-col items-center pointer-events-none select-none text-center">
                <div className="flex items-center gap-4">
                  <div className="w-12 md:w-24 h-[1px] bg-gradient-to-r from-transparent to-cyan-400" />
                  <h2 className={`text-3xl md:text-5xl font-extrabold tracking-widest ${
                    telemetry.alertLevel === 'critical' 
                      ? 'text-red-500 drop-shadow-[0_0_15px_rgba(239,68,68,0.8)]' 
                      : 'text-cyan-400 drop-shadow-[0_0_10px_rgba(99,247,255,0.7)]'
                  }`}>
                    {telemetry.eyeState === 'CLOSED' ? "SLEEP DETECTED" : "AWAKE"}
                  </h2>
                  <div className="w-12 md:w-24 h-[1px] bg-gradient-to-l from-transparent to-cyan-400" />
                </div>
                <p className="text-[10px] text-blue-300 font-bold tracking-[0.25em] uppercase mt-2">
                  AI VIGILANCE ACTIVE
                </p>
              </div>
            )}

            {/* Grid overlay lines indicator if grid mode is true */}
            {isGridView && isCameraFeedOn && (
              <div className="absolute inset-0 grid grid-cols-3 grid-rows-3 pointer-events-none border border-cyan-400/20">
                <div className="border-r border-b border-cyan-400/10" />
                <div className="border-r border-b border-cyan-400/10" />
                <div className="border-b border-cyan-400/10" />
                <div className="border-r border-b border-cyan-400/10" />
                <div className="border-r border-b border-cyan-400/10" />
                <div className="border-b border-cyan-400/10" />
                <div className="border-r border-cyan-400/10" />
                <div className="border-r border-cyan-400/10" />
                <div className="h-full w-full" />
              </div>
            )}

            {/* Bottom HUD bar layout */}
            <div className="absolute bottom-0 left-0 w-full p-4 bg-gradient-to-t from-black/80 to-transparent flex justify-between items-end z-10">
              <div className="flex gap-8">
                <div className="flex flex-col">
                  <span className="text-[9px] font-bold text-neutral-400 tracking-wider">
                    FACIAL KEYPOINTS
                  </span>
                  <span className="text-sm font-extrabold text-blue-300 tracking-wide mt-0.5">
                    {telemetry.keypointsTracked} TRACKED
                  </span>
                </div>
                <div className="flex flex-col">
                  <span className="text-[9px] font-bold text-neutral-400 tracking-wider">
                    LATENCY
                  </span>
                  <span className="text-sm font-extrabold text-blue-300 tracking-wide mt-0.5">
                    {telemetry.latencyMs}MS
                  </span>
                </div>
              </div>

              {/* Quick feed view buttons */}
              <div className="flex gap-2">
                <button
                  onClick={() => setIsZoomed(!isZoomed)}
                  title="Toggle Zoom"
                  className="p-2 bg-black/60 hover:bg-neutral-800 text-neutral-300 hover:text-white rounded-full transition-colors border border-white/10 cursor-pointer"
                >
                  {isZoomed ? <Minimize className="w-4 h-4" /> : <Maximize className="w-4 h-4" />}
                </button>
                <button
                  onClick={() => setIsCameraFeedOn(!isCameraFeedOn)}
                  title="Toggle Camera Stream"
                  className="p-2 bg-black/60 hover:bg-neutral-800 text-neutral-300 hover:text-white rounded-full transition-colors border border-white/10 cursor-pointer"
                >
                  {isCameraFeedOn ? <Video className="w-4 h-4 text-cyan-400" /> : <VideoOff className="w-4 h-4 text-neutral-500" />}
                </button>
                <button
                  onClick={() => setIsGridView(!isGridView)}
                  title="Toggle Grid Lines"
                  className="p-2 bg-black/60 hover:bg-neutral-800 text-neutral-300 hover:text-white rounded-full transition-colors border border-white/10 cursor-pointer"
                >
                  <Grid className={`w-4 h-4 ${isGridView ? 'text-cyan-400' : 'text-neutral-300'}`} />
                </button>
              </div>
            </div>
          </div>

          {/* Three Micro-Visualizers (Eye Ratio Metrics) */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            {/* L-Eye Aspect ratio */}
            <div className="bg-[#11131c]/50 border border-white/10 rounded-2xl p-4 flex flex-col justify-between">
              <div className="flex justify-between items-start">
                <span className="text-[10px] font-bold text-neutral-400 tracking-wider">
                  L-EYE ASPECT
                </span>
                <Eye className="w-4 h-4 text-cyan-400" />
              </div>
              <div className="flex items-end gap-3 mt-4">
                <span className={`text-2xl font-bold font-mono tracking-tight ${telemetry.lEyeAspect < 0.15 ? 'text-red-400' : 'text-white'}`}>
                  {telemetry.lEyeAspect.toFixed(2)}
                </span>
                <div className="flex-1 h-2 bg-white/5 rounded-full mb-1.5 overflow-hidden border border-white/5">
                  <div
                    className={`h-full rounded-full transition-all duration-300 ${telemetry.lEyeAspect < 0.15 ? 'bg-red-500 animate-pulse' : 'bg-cyan-400'}`}
                    style={{ width: `${Math.min(100, (telemetry.lEyeAspect / 0.42) * 100)}%` }}
                  />
                </div>
              </div>
            </div>

            {/* R-Eye Aspect ratio */}
            <div className="bg-[#11131c]/50 border border-white/10 rounded-2xl p-4 flex flex-col justify-between">
              <div className="flex justify-between items-start">
                <span className="text-[10px] font-bold text-neutral-400 tracking-wider">
                  R-EYE ASPECT
                </span>
                <Eye className="w-4 h-4 text-cyan-400" />
              </div>
              <div className="flex items-end gap-3 mt-4">
                <span className={`text-2xl font-bold font-mono tracking-tight ${telemetry.rEyeAspect < 0.15 ? 'text-red-400' : 'text-white'}`}>
                  {telemetry.rEyeAspect.toFixed(2)}
                </span>
                <div className="flex-1 h-2 bg-white/5 rounded-full mb-1.5 overflow-hidden border border-white/5">
                  <div
                    className={`h-full rounded-full transition-all duration-300 ${telemetry.rEyeAspect < 0.15 ? 'bg-red-500 animate-pulse' : 'bg-cyan-400'}`}
                    style={{ width: `${Math.min(100, (telemetry.rEyeAspect / 0.42) * 100)}%` }}
                  />
                </div>
              </div>
            </div>

            {/* Head Pose orientations */}
            <div className="bg-[#11131c]/50 border border-white/10 rounded-2xl p-4 flex flex-col justify-between">
              <div className="flex justify-between items-start">
                <span className="text-[10px] font-bold text-neutral-400 tracking-wider">
                  HEAD ORIENTATION
                </span>
                <Compass className="w-4 h-4 text-cyan-400" />
              </div>
              <div className="flex flex-col gap-1 mt-4">
                <div className="flex justify-between text-[10px] font-mono text-neutral-400">
                  <span>P: {telemetry.pitch}°</span>
                  <span>Y: {telemetry.yaw}°</span>
                  <span>R: {telemetry.roll}°</span>
                </div>
                <div className="h-1.5 bg-white/5 rounded-full overflow-hidden border border-white/5 mt-1">
                  <div
                    className="h-full bg-blue-400 rounded-full transition-all duration-300"
                    style={{ width: `${Math.min(100, (Math.abs(telemetry.pitch) + Math.abs(telemetry.yaw) + Math.abs(telemetry.roll)) * 8)}%` }}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Interactive Simulator Controller Console Panel */}
          <div className="bg-neutral-900/40 border border-cyan-400/10 p-6 rounded-2xl relative overflow-hidden">
            <div className="absolute top-0 right-0 p-4 opacity-5 pointer-events-none">
              <Activity className="w-24 h-24 text-cyan-400" />
            </div>
            <h3 className="text-md font-bold text-white uppercase tracking-wider mb-2">
              Vigilance Simulation Hub
            </h3>
            <p className="text-xs text-neutral-400 mb-4 leading-relaxed">
              {webcamEnabled 
                ? "🔴 LIVE WEBCAM MODE ACTIVE: Your camera is tracking your face, eye blinks, and yawning live! Try closing your eyes for 1.5 seconds to watch the AI detect your sleep state and sound the automatic sirens!" 
                : "Test and demonstrate active response mechanisms. Connect your real camera below for live eye-blink detection, or initiate the automated drowsiness simulation sequence."}
            </p>

            <div className="flex flex-wrap gap-4">
              <button
                onClick={() => {
                  setWebcamEnabled(!webcamEnabled);
                  if (!webcamEnabled) {
                    showToast("Accessing webcam...");
                  } else {
                    showToast("Returned to virtual simulation mode.");
                  }
                }}
                className={`px-5 py-2.5 font-bold text-xs uppercase tracking-wider rounded-xl transition-all flex items-center gap-2 cursor-pointer ${
                  webcamEnabled 
                    ? 'bg-emerald-500 hover:bg-emerald-400 text-neutral-950 shadow-[0_0_15px_rgba(16,185,129,0.25)]'
                    : 'bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white shadow-[0_0_15px_rgba(124,58,237,0.25)] border border-violet-500/20'
                }`}
              >
                <Video className="w-4 h-4" />
                {webcamEnabled ? "🟢 Webcam Active (Disable)" : "🎥 Start Real Webcam Detection"}
              </button>

              <button
                onClick={startDrowsinessSimulation}
                disabled={telemetry.isSimulating || webcamEnabled}
                className={`px-5 py-2.5 bg-cyan-400 hover:bg-cyan-300 text-neutral-950 font-bold text-xs uppercase tracking-wider rounded-xl transition-all shadow-[0_0_15px_rgba(99,247,255,0.15)] flex items-center gap-2 cursor-pointer ${
                  telemetry.isSimulating || webcamEnabled ? 'opacity-40 cursor-not-allowed' : ''
                }`}
              >
                <Play className="w-4 h-4 fill-current" />
                Simulate Fatigue Onset
              </button>
              
              <button
                onClick={() => {
                  setTelemetry(prev => ({
                    ...prev,
                    isSimulating: true,
                    simulationPhase: 'critical_alert',
                    alertLevel: 'critical',
                    eyeState: 'CLOSED',
                    lEyeAspect: 0.03,
                    rEyeAspect: 0.02
                  }));
                  triggerEmergency();
                  addTelemetryEvent('alert', 'Panic Triggered', 'Manual administrator emergency alarm trigger.', 'Critical');
                }}
                disabled={webcamEnabled}
                className={`px-5 py-2.5 bg-red-950 hover:bg-red-900 border border-red-500/30 text-red-100 font-bold text-xs uppercase tracking-wider rounded-xl transition-all flex items-center gap-2 cursor-pointer ${
                  webcamEnabled ? 'opacity-40 cursor-not-allowed' : ''
                }`}
              >
                <AlertTriangle className="w-4 h-4 text-red-400" />
                Trigger Instant Alert
              </button>

              <button
                onClick={resetSimulationState}
                className="px-5 py-2.5 bg-neutral-800 hover:bg-neutral-700 text-neutral-300 hover:text-white font-bold text-xs uppercase tracking-wider rounded-xl transition-all flex items-center gap-2 cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                Reset Simulation
              </button>

              <button
                onClick={triggerCalibration}
                className="px-5 py-2.5 border border-white/10 hover:bg-white/5 text-neutral-400 hover:text-white font-bold text-xs uppercase tracking-wider rounded-xl transition-all cursor-pointer ml-auto"
              >
                Calibration Check
              </button>
            </div>
          </div>
        </div>

        {/* Right Dashboard Column (Telemetry Stats & Operator) */}
        <div className="col-span-12 lg:col-span-4 space-y-6">
          
          {/* Circular Vigilance Confidence Gauge */}
          <div className="bg-[#11131c]/50 border border-white/10 rounded-2xl p-6 flex flex-col items-center justify-center text-center relative overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-br from-cyan-400/3 to-transparent pointer-events-none" />
            <span className="text-[10px] font-bold text-neutral-400 tracking-widest uppercase mb-4">
              VIGILANCE CONFIDENCE
            </span>
            
            {/* SVG Ring Gauge */}
            <div className="relative w-44 h-44 flex items-center justify-center select-none">
              <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100">
                <circle
                  cx="50"
                  cy="50"
                  r="44"
                  fill="none"
                  stroke="rgba(255,255,255,0.05)"
                  strokeWidth="6"
                />
                <motion.circle
                  cx="50"
                  cy="50"
                  r="44"
                  fill="none"
                  stroke={telemetry.vigilanceConfidence < 60 ? "#ef4444" : "#63f7ff"}
                  strokeWidth="6.5"
                  strokeDasharray="276.4"
                  animate={{
                    strokeDashoffset: 276.4 - (276.4 * telemetry.vigilanceConfidence) / 100
                  }}
                  transition={{ duration: 0.5, ease: "easeOut" }}
                  className="drop-shadow-[0_0_8px_rgba(99,247,255,0.4)]"
                />
              </svg>

              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-4xl font-extrabold tracking-tight font-sans text-white">
                  {telemetry.vigilanceConfidence.toFixed(0)}
                  <span className="text-xl font-bold opacity-60 ml-0.5">%</span>
                </span>
                <span className={`text-[10px] font-bold uppercase tracking-widest mt-1 ${
                  telemetry.vigilanceConfidence < 60 ? 'text-red-400' : 'text-cyan-400'
                }`}>
                  {telemetry.vigilanceConfidence < 60 ? "CRITICAL FATIGUE" : "AWAKE STATE"}
                </span>
              </div>
            </div>
          </div>

          {/* Telemetry Stats Card Checklist */}
          <div className="bg-[#11131c]/50 border border-white/10 rounded-2xl p-6 flex flex-col gap-5">
            <h3 className="text-xs font-bold text-cyan-400 border-b border-white/5 pb-3 uppercase tracking-wider">
              REAL-TIME TELEMETRY
            </h3>

            <div className="space-y-4">
              {/* Eye State */}
              <div className="flex justify-between items-center">
                <div className="flex items-center gap-3 text-neutral-300">
                  <ScanEye className="w-4 h-4 text-neutral-500" />
                  <span className="text-sm">Eye State</span>
                </div>
                <span className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full border ${
                  telemetry.eyeState === 'CLOSED' 
                    ? 'bg-red-500/10 text-red-400 border-red-500/20' 
                    : 'bg-cyan-500/10 text-cyan-400 border-cyan-400/20'
                }`}>
                  {telemetry.eyeState}
                </span>
              </div>

              {/* Blink Counter */}
              <div className="flex justify-between items-center">
                <div className="flex items-center gap-3 text-neutral-300">
                  <Activity className="w-4 h-4 text-neutral-500" />
                  <span className="text-sm">Blink Counter</span>
                </div>
                <span className="text-sm font-bold text-neutral-100 font-mono">
                  {telemetry.blinkCounter} <span className="text-xs text-neutral-500 font-normal">bpm</span>
                </span>
              </div>

              {/* Yawn Detection */}
              <div className="flex justify-between items-center">
                <div className="flex items-center gap-3 text-neutral-300">
                  <Activity className="w-4 h-4 text-neutral-500" />
                  <span className="text-sm">Yawn Detection</span>
                </div>
                <span className={`text-sm font-bold ${telemetry.yawnDetection === 'Yawning' ? 'text-red-400 font-extrabold animate-pulse' : 'text-neutral-400 font-medium'}`}>
                  {telemetry.yawnDetection}
                </span>
              </div>

              {/* Drive Duration */}
              <div className="flex justify-between items-center">
                <div className="flex items-center gap-3 text-neutral-300">
                  <Clock className="w-4 h-4 text-neutral-500" />
                  <span className="text-sm">Drive Duration</span>
                </div>
                <span className="text-sm font-bold text-neutral-100 font-mono tracking-wide">
                  {liveDuration}
                </span>
              </div>
            </div>

            {/* Alert Level Progress Bar Slider indicator */}
            <div className="mt-4 pt-4 border-t border-white/5 space-y-2">
              <div className="flex justify-between items-center">
                <span className="text-[10px] font-bold text-neutral-400 tracking-wider">
                  ALERT LEVEL
                </span>
                <span className={`text-[10px] font-bold uppercase tracking-wider ${
                  telemetry.alertLevel === 'critical' ? 'text-red-400 font-extrabold' : 'text-cyan-400'
                }`}>
                  {telemetry.alertLevel === 'critical' ? "CRITICAL / UNSTABLE" : "LOW / STABLE"}
                </span>
              </div>

              {/* Custom alert meter divided grids */}
              <div className="h-3 bg-white/5 rounded-full flex gap-1 p-[2px] border border-white/5">
                <div className={`flex-1 rounded-full ${
                  telemetry.alertLevel === 'low' || telemetry.alertLevel === 'moderate' || telemetry.alertLevel === 'critical'
                    ? 'bg-cyan-400' : 'bg-white/5'
                }`} />
                <div className={`flex-1 rounded-full ${
                  telemetry.alertLevel === 'moderate' || telemetry.alertLevel === 'critical'
                    ? (telemetry.alertLevel === 'critical' ? 'bg-red-500' : 'bg-cyan-400') : 'bg-white/5'
                }`} />
                <div className={`flex-1 rounded-full ${
                  telemetry.alertLevel === 'critical' ? 'bg-red-500' : 'bg-white/5'
                }`} />
                <div className={`flex-1 rounded-full ${
                  telemetry.alertLevel === 'critical' ? 'bg-red-500 animate-pulse' : 'bg-white/5'
                }`} />
              </div>
            </div>
          </div>

          {/* Operator Profile Card */}
          <div className="bg-[#11131c]/50 border border-white/10 rounded-2xl p-4 flex items-center gap-4">
            <div className="w-16 h-16 rounded-xl overflow-hidden border border-white/10 bg-neutral-800 shrink-0">
              <img
                className="w-full h-full object-cover"
                src={operatorAvatarUrl}
                alt="Assigned Driver Marcus Sterling"
                referrerPolicy="no-referrer"
              />
            </div>
            
            <div className="flex-1 min-w-0">
              <p className="text-[9px] font-bold text-cyan-400 uppercase tracking-widest mb-0.5">
                ASSIGNED OPERATOR
              </p>
              <h4 className="text-md font-bold text-white truncate">
                Marcus Sterling
              </h4>
              <p className="text-xs text-neutral-400 flex items-center gap-1 mt-0.5">
                <Award className="w-3.5 h-3.5 text-cyan-400 fill-cyan-400/10 shrink-0" />
                Class A Commercial
              </p>
            </div>

            <button
              onClick={() => showToast("Calling operator Marcus Sterling...")}
              className="p-3 bg-white/3 hover:bg-cyan-400/10 text-neutral-400 hover:text-cyan-400 border border-white/5 hover:border-cyan-400/30 rounded-xl transition-all cursor-pointer shadow-sm active:scale-95"
            >
              <PhoneCall className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Floating success feedback Toast Notification */}
      <AnimatePresence>
        {toastMessage && (
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 50 }}
            className="fixed bottom-6 right-6 z-50 bg-[#1d1f29] border border-cyan-400/40 px-5 py-3 rounded-xl shadow-2xl flex items-center gap-3 text-sm text-white"
          >
            <span className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse" />
            <p className="font-semibold">{toastMessage}</p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
