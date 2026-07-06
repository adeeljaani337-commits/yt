/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from 'react';
import { DRSReview } from '../types';

interface DrsReviewSystemProps {
  onClose: (decision: 'OUT' | 'NOT OUT') => void;
  batsmanName: string;
  bowlerName: string;
  isLbw: boolean;
}

export default function DrsReviewSystem({ onClose, batsmanName, bowlerName, isLbw }: DrsReviewSystemProps) {
  const [step, setStep] = useState<'intro' | 'ultraedge' | 'balltrack' | 'decision'>('intro');
  const [ultraEdgeStatus, setUltraEdgeStatus] = useState<'analyzing' | 'flatline' | 'spike'>('analyzing');
  const [pitching, setPitching] = useState<'inline' | 'outside-off' | 'outside-leg'>('inline');
  const [impact, setImpact] = useState<'inline' | 'outside' | 'no-impact'>('inline');
  const [wickets, setWickets] = useState<'hitting' | 'missing' | 'clipping'>('hitting');
  const [decision, setDecision] = useState<'OUT' | 'NOT OUT'>('OUT');

  useEffect(() => {
    // Randomize pathing details for DRS variety
    const r1 = Math.random();
    if (r1 < 0.4) {
      setPitching('inline');
      setImpact('inline');
      setWickets('hitting');
      setDecision('OUT');
    } else if (r1 < 0.7) {
      setPitching('outside-off');
      setImpact('outside');
      setWickets('clipping');
      setDecision('NOT OUT');
    } else {
      setPitching('inline');
      setImpact('inline');
      setWickets('missing');
      setDecision('NOT OUT');
    }

    // Step progression timer
    const t1 = setTimeout(() => setStep('ultraedge'), 2000);
    const t2 = setTimeout(() => {
      setUltraEdgeStatus(Math.random() > 0.6 ? 'spike' : 'flatline');
    }, 3500);
    const t3 = setTimeout(() => setStep('balltrack'), 5000);
    const t4 = setTimeout(() => setStep('decision'), 8500);

    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
      clearTimeout(t4);
    };
  }, []);

  // Audio Waveform Spike canvas drawing
  useEffect(() => {
    if (step !== 'ultraedge') return;
    const canvas = document.getElementById('ultraedge-canvas') as HTMLCanvasElement;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animFrame: number;
    let frame = 0;

    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.strokeStyle = '#00ffcc';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(0, canvas.height / 2);

      for (let x = 0; x < canvas.width; x++) {
        // Flatline base noise
        let yNoise = (Math.random() - 0.5) * 5;

        // Big spike in center representing contact if 'spike' status
        if (ultraEdgeStatus === 'spike' && x > 140 && x < 180) {
          const factor = Math.sin((x - 140) / 40 * Math.PI);
          yNoise += Math.sin(frame * 0.8) * 45 * factor;
        }

        ctx.lineTo(x, canvas.height / 2 + yNoise);
      }
      ctx.stroke();

      // Draw standard decibel grids
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.15)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(0, canvas.height / 4); ctx.lineTo(canvas.width, canvas.height / 4);
      ctx.moveTo(0, canvas.height * 3 / 4); ctx.lineTo(canvas.width, canvas.height * 3 / 4);
      ctx.stroke();

      frame++;
      animFrame = requestAnimationFrame(draw);
    };

    draw();
    return () => cancelAnimationFrame(animFrame);
  }, [step, ultraEdgeStatus]);

  return (
    <div className="fixed inset-0 bg-black/95 z-50 flex flex-col justify-between p-6 overflow-y-auto animate-fade-in font-sans">
      {/* Broadcast Header bar */}
      <div className="flex justify-between items-center border-b border-slate-800 pb-4">
        <div className="flex items-center gap-3">
          <span className="bg-emerald-600 text-white text-[10px] font-black uppercase px-2.5 py-1 rounded">LIVE DRS</span>
          <h2 className="text-xl font-bold tracking-wider text-slate-100">DECISION REVIEW SYSTEM (DRS)</h2>
        </div>
        <div className="text-right">
          <div className="text-xs text-slate-400 uppercase font-semibold">Review requested by</div>
          <div className="text-sm font-black text-amber-400">{batsmanName ? 'Batting Side' : 'Bowling Side'}</div>
        </div>
      </div>

      {/* Main Broadcast TV Panel */}
      <div className="flex-1 flex flex-col justify-center items-center my-6">
        <div className="w-full max-w-4xl aspect-video bg-slate-950 rounded-2xl border-2 border-slate-700 overflow-hidden relative flex flex-col justify-between">
          
          {/* TV Watermark */}
          <div className="absolute top-4 left-4 bg-red-600/90 text-white font-extrabold text-xs px-3 py-1 rounded-md shadow uppercase tracking-widest flex items-center gap-1.5 z-10">
            <span className="h-2 w-2 rounded-full bg-white animate-ping" />
            Super Sports Pakistan HD
          </div>

          {/* Core Visualizer based on Step */}
          <div className="flex-1 flex items-center justify-center p-6 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-slate-900 to-slate-950">
            {step === 'intro' && (
              <div className="text-center space-y-4 animate-pulse">
                <div className="text-5xl">📡</div>
                <h3 className="text-2xl font-black text-slate-100 uppercase tracking-widest">Third Umpire Review</h3>
                <p className="text-slate-400 text-sm max-w-md mx-auto">Connecting high-speed cameras and stadium tracking arrays to render path projection...</p>
              </div>
            )}

            {step === 'ultraedge' && (
              <div className="w-full flex flex-col items-center space-y-6">
                <div className="text-center">
                  <span className="text-[10px] uppercase font-bold text-amber-400 tracking-widest">Spectral Sound Analyzer</span>
                  <h3 className="text-2xl font-black text-slate-100">ULTRA EDGE</h3>
                </div>
                
                {/* Simulated Oscilloscope */}
                <div className="relative w-full max-w-md bg-slate-900 rounded-xl p-4 border border-slate-700 shadow-inner">
                  <canvas id="ultraedge-canvas" width="320" height="150" className="w-full h-[150px]" />
                  <div className="absolute top-2 right-2 flex items-center gap-1.5 bg-black/50 px-2 py-0.5 rounded text-[9px] text-slate-400">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                    Mic Array 3 Active
                  </div>
                </div>

                <div className="text-center">
                  {ultraEdgeStatus === 'analyzing' && <div className="text-sm text-slate-400 font-semibold animate-pulse">Scanning audio frequencies...</div>}
                  {ultraEdgeStatus === 'flatline' && (
                    <div className="text-sm text-emerald-400 font-black tracking-widest flex items-center gap-2">
                      <span>✓ FLATLINE - NO BAT CONTACT DETECTED</span>
                    </div>
                  )}
                  {ultraEdgeStatus === 'spike' && (
                    <div className="text-sm text-red-400 font-black tracking-widest flex items-center gap-2 animate-bounce">
                      <span>⚡ NOISE SPIKE - CONTACT CONFIRMED!</span>
                    </div>
                  )}
                </div>
              </div>
            )}

            {step === 'balltrack' && (
              <div className="w-full flex flex-col md:flex-row items-center justify-around gap-6">
                <div className="space-y-4 text-center md:text-left">
                  <span className="text-[10px] uppercase font-bold text-sky-400 tracking-widest">Hawk-Eye Trajectory Projection</span>
                  <h3 className="text-3xl font-black text-slate-100">BALL TRACKING</h3>
                  <p className="text-slate-400 text-xs max-w-xs">3D virtual tracking calculating spin angle, seam movement, and impact line.</p>
                </div>

                {/* 3 Red Lights Box (LBW Matrix) */}
                <div className="bg-slate-900 border border-slate-700 rounded-xl p-4 w-72 space-y-4">
                  <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                    <span className="text-xs font-bold text-slate-400">PITCHING</span>
                    <span className={`px-2.5 py-0.5 rounded text-[10px] font-black uppercase ${pitching === 'inline' ? 'bg-emerald-950 text-emerald-400 border border-emerald-500/20' : 'bg-red-950 text-red-400 border border-red-500/20'}`}>
                      {pitching.replace('-', ' ')}
                    </span>
                  </div>
                  <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                    <span className="text-xs font-bold text-slate-400">IMPACT LINE</span>
                    <span className={`px-2.5 py-0.5 rounded text-[10px] font-black uppercase ${impact === 'inline' ? 'bg-emerald-950 text-emerald-400 border border-emerald-500/20' : 'bg-red-950 text-red-400 border border-red-500/20'}`}>
                      {impact}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-400">HITTING WICKETS</span>
                    <span className={`px-2.5 py-0.5 rounded text-[10px] font-black uppercase ${wickets === 'hitting' ? 'bg-emerald-950 text-emerald-400 border border-emerald-500/20' : wickets === 'clipping' ? 'bg-yellow-950 text-yellow-400 border border-yellow-500/20' : 'bg-red-950 text-red-400 border border-red-500/20'}`}>
                      {wickets}
                    </span>
                  </div>
                </div>
              </div>
            )}

            {step === 'decision' && (
              <div className="text-center space-y-6">
                <span className="text-[10px] uppercase font-bold text-emerald-400 tracking-widest">Final Third Umpire verdict</span>
                
                <div className={`text-6xl md:text-8xl font-black tracking-widest py-4 px-12 rounded-2xl border-4 transform scale-105 shadow-2xl transition duration-500 ${decision === 'OUT' ? 'bg-red-950/90 border-red-500 text-red-500 shadow-red-950' : 'bg-emerald-950/90 border-emerald-500 text-emerald-400 shadow-emerald-950'}`}>
                  {decision}
                </div>
                
                <p className="text-slate-300 font-medium text-sm">
                  {decision === 'OUT' 
                    ? `Decision stays OUT! Batsman ${batsmanName} must return to the pavilion.`
                    : `Decision reversed! Batsman ${batsmanName} is NOT OUT.`
                  }
                </p>
              </div>
            )}
          </div>

          {/* TV Bottom score ticker / stats */}
          <div className="bg-slate-900 border-t border-slate-800 px-4 py-2.5 flex justify-between items-center text-xs">
            <div className="flex gap-4">
              <div><span className="text-slate-500 uppercase font-semibold">Batsman:</span> <span className="font-bold text-white">{batsmanName}</span></div>
              <div><span className="text-slate-500 uppercase font-semibold">Bowler:</span> <span className="font-bold text-white">{bowlerName}</span></div>
            </div>
            <div className="font-mono text-[10px] text-slate-500">
              FRAME ACCURATE DELAY: 0.04s
            </div>
          </div>

        </div>
      </div>

      {/* Action Footer Button */}
      <div className="flex justify-center border-t border-slate-800 pt-4">
        {step === 'decision' ? (
          <button
            onClick={() => onClose(decision)}
            className="bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold px-12 py-3 rounded-xl tracking-wider border border-emerald-400 transition transform hover:scale-105 active:scale-95 shadow-lg shadow-emerald-950 cursor-pointer"
          >
            ✓ ACCEPT AND RESUME MATCH
          </button>
        ) : (
          <div className="text-slate-500 text-xs font-semibold animate-pulse uppercase tracking-wider">
            🚨 Analyzing replays... please wait for the final decision.
          </div>
        )}
      </div>
    </div>
  );
}
