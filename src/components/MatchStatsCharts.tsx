/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useRef } from 'react';
import { BallRecord } from '../types';

interface MatchStatsChartsProps {
  ballsHistory: BallRecord[];
  oversLimit: number;
}

export default function MatchStatsCharts({ ballsHistory, oversLimit }: MatchStatsChartsProps) {
  const wagonWheelRef = useRef<HTMLCanvasElement>(null);
  const pitchMapRef = useRef<HTMLCanvasElement>(null);
  const manhattanRef = useRef<HTMLCanvasElement>(null);
  const wormRef = useRef<HTMLCanvasElement>(null);

  // 1. Draw Wagon Wheel
  useEffect(() => {
    const canvas = wagonWheelRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const width = canvas.width;
    const height = canvas.height;
    const cx = width / 2;
    const cy = height / 2;
    const r = Math.min(width, height) / 2 - 15;

    ctx.clearRect(0, 0, width, height);

    // Draw field boundary circles
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.stroke();

    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.arc(cx, cy, r * 0.45, 0, Math.PI * 2); // 30 yard circle
    ctx.stroke();
    ctx.setLineDash([]);

    // Draw pitch in middle
    ctx.fillStyle = '#65a30d';
    ctx.fillRect(cx - 6, cy - 20, 12, 40);

    // Draw direction labels
    ctx.fillStyle = '#94a3b8';
    ctx.font = 'bold 9px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('OFF SIDE', cx + r * 0.7, cy - r * 0.7);
    ctx.fillText('LEG SIDE', cx - r * 0.7, cy + r * 0.7);
    ctx.fillText('Wicketkeeper', cx, cy + r + 10);
    ctx.fillText('Straight', cx, cy - r - 5);

    // Draw shots
    ballsHistory.forEach(ball => {
      if (ball.runs === 0 || ball.shotAngle === undefined) return;
      
      const angleRad = (ball.shotAngle * Math.PI) / 180;
      const distance = ball.runs === 6 ? r : ball.runs === 4 ? r * 0.8 : r * 0.5;

      const tx = cx + Math.sin(angleRad) * distance;
      const ty = cy - Math.cos(angleRad) * distance; // inverted Y for canvas

      // Vector Line
      let color = '#94a3b8'; // default
      if (ball.runs === 6) color = '#f59e0b'; // Gold
      else if (ball.runs === 4) color = '#3b82f6'; // Blue
      else if (ball.runs >= 1) color = '#10b981'; // Green

      ctx.strokeStyle = color;
      ctx.lineWidth = ball.runs >= 4 ? 2 : 1;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(tx, ty);
      ctx.stroke();

      // End circle dot
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.arc(tx, ty, 3, 0, Math.PI * 2);
      ctx.fill();
    });

  }, [ballsHistory]);

  // 2. Draw Pitch Map (Bowling length distribution)
  useEffect(() => {
    const canvas = pitchMapRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const w = canvas.width;
    const h = canvas.height;

    ctx.clearRect(0, 0, w, h);

    // Draw clay pitch body
    ctx.fillStyle = '#eab308'; // dusty clay pitch
    ctx.fillRect(15, 10, w - 30, h - 20);

    // Draw crease lines
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(15, h * 0.15); ctx.lineTo(w - 15, h * 0.15); // bowling crease
    ctx.moveTo(15, h * 0.85); ctx.lineTo(w - 15, h * 0.85); // batting crease
    ctx.stroke();

    // Draw length zones
    ctx.fillStyle = 'rgba(239, 68, 68, 0.1)'; // Short length (red)
    ctx.fillRect(15, h * 0.15, w - 30, h * 0.25);
    
    ctx.fillStyle = 'rgba(16, 185, 129, 0.1)'; // Good length (green)
    ctx.fillRect(15, h * 0.4, w - 30, h * 0.25);

    ctx.fillStyle = 'rgba(59, 130, 246, 0.1)'; // Full pitch (blue)
    ctx.fillRect(15, h * 0.65, w - 30, h * 0.2);

    // Zone names text
    ctx.fillStyle = '#64748b';
    ctx.font = '8px sans-serif';
    ctx.fillText('SHORT ZONE', 20, h * 0.3);
    ctx.fillText('GOOD LENGTH', 20, h * 0.55);
    ctx.fillText('FULL PITCH', 20, h * 0.75);

    // Stumps top views
    ctx.fillStyle = '#ffffff';
    for (let i = -1; i <= 1; i++) {
      ctx.beginPath();
      ctx.arc(w/2 + i * 8, h * 0.11, 2, 0, Math.PI * 2);
      ctx.arc(w/2 + i * 8, h * 0.89, 2, 0, Math.PI * 2);
      ctx.fill();
    }

    // Map delivery dots
    ballsHistory.forEach(ball => {
      if (ball.pitchX === undefined || ball.pitchY === undefined) return;

      const px = w / 2 + ball.pitchX * 30;
      const py = h * 0.15 + ball.pitchY * (h * 0.7);

      let dotColor = '#10b981'; // Good length green
      if (ball.pitchY < 0.4) dotColor = '#ef4444'; // Short red
      else if (ball.pitchY > 0.75) dotColor = '#3b82f6'; // Full blue

      ctx.fillStyle = dotColor;
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(px, py, 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    });

  }, [ballsHistory]);

  // 3. Draw Manhattan Graph (Runs per over)
  useEffect(() => {
    const canvas = manhattanRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const w = canvas.width;
    const h = canvas.height;

    ctx.clearRect(0, 0, w, h);

    // Aggregate runs per over
    const runsPerOver = new Array(oversLimit).fill(0);
    const wicketsPerOver = new Array(oversLimit).fill(0);

    ballsHistory.forEach(ball => {
      if (ball.overNum < oversLimit) {
        runsPerOver[ball.overNum] += ball.runs + ball.extras;
        if (ball.isWicket) {
          wicketsPerOver[ball.overNum]++;
        }
      }
    });

    // Draw axes
    ctx.strokeStyle = '#475569';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(25, 10);
    ctx.lineTo(25, h - 20);
    ctx.lineTo(w - 10, h - 20);
    ctx.stroke();

    const maxRuns = Math.max(12, ...runsPerOver);
    const barWidth = (w - 45) / oversLimit;

    // Draw bars
    for (let i = 0; i < oversLimit; i++) {
      const barHeight = (runsPerOver[i] / maxRuns) * (h - 40);
      const bx = 30 + i * barWidth;
      const by = h - 20 - barHeight;

      // Draw run bar
      ctx.fillStyle = '#10b981'; // Green
      ctx.fillRect(bx, by, barWidth - 4, barHeight);

      // Draw wicket dots on top of bar
      if (wicketsPerOver[i] > 0) {
        ctx.fillStyle = '#ef4444';
        for (let j = 0; j < wicketsPerOver[i]; j++) {
          ctx.beginPath();
          ctx.arc(bx + barWidth / 2 - 2, by - 5 - j * 8, 3, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // X-Axis labels (Over numbers)
      ctx.fillStyle = '#94a3b8';
      ctx.font = '8px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(`Ov ${i+1}`, bx + barWidth/2 - 2, h - 8);
    }

  }, [ballsHistory, oversLimit]);

  // 4. Draw Worm Graph (Cumulative score)
  useEffect(() => {
    const canvas = wormRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const w = canvas.width;
    const h = canvas.height;

    ctx.clearRect(0, 0, w, h);

    // Calculate cumulative runs ball-by-ball
    const cumulativeRuns: number[] = [0];
    let runningTotal = 0;

    ballsHistory.forEach(ball => {
      runningTotal += ball.runs + ball.extras;
      cumulativeRuns.push(runningTotal);
    });

    // Draw axes
    ctx.strokeStyle = '#475569';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(25, 10);
    ctx.lineTo(25, h - 20);
    ctx.lineTo(w - 10, h - 20);
    ctx.stroke();

    const maxCumRuns = Math.max(20, runningTotal);
    const totalPoints = cumulativeRuns.length;
    const dx = (w - 40) / Math.max(12, totalPoints);

    // Plot line
    ctx.strokeStyle = '#f59e0b'; // Gold
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(25, h - 20);

    for (let i = 0; i < totalPoints; i++) {
      const rx = 25 + i * dx;
      const ry = h - 20 - (cumulativeRuns[i] / maxCumRuns) * (h - 40);
      ctx.lineTo(rx, ry);
    }
    ctx.stroke();

    // Draw small circles at wickets
    let ballIndex = 0;
    ballsHistory.forEach(ball => {
      ballIndex++;
      if (ball.isWicket) {
        const rx = 25 + ballIndex * dx;
        const ry = h - 20 - (cumulativeRuns[ballIndex] / maxCumRuns) * (h - 40);

        ctx.fillStyle = '#ef4444';
        ctx.beginPath();
        ctx.arc(rx, ry, 4, 0, Math.PI * 2);
        ctx.fill();
      }
    });

    // Label Y-Axis Max
    ctx.fillStyle = '#94a3b8';
    ctx.font = '8px sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText(`${runningTotal} R`, w - 10, 15);

  }, [ballsHistory]);

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 p-4">
      {/* Wagon Wheel */}
      <div className="bg-slate-900 border border-slate-800 p-4 rounded-xl flex flex-col items-center">
        <h3 className="text-xs font-black uppercase text-slate-300 mb-3 tracking-wider flex items-center gap-1">
          <span>🏏</span> WAGON WHEEL (SHOTS)
        </h3>
        <canvas ref={wagonWheelRef} width="180" height="180" className="bg-slate-950/40 rounded-lg border border-slate-850" />
      </div>

      {/* Pitch Map */}
      <div className="bg-slate-900 border border-slate-800 p-4 rounded-xl flex flex-col items-center">
        <h3 className="text-xs font-black uppercase text-slate-300 mb-3 tracking-wider flex items-center gap-1">
          <span>🎯</span> PITCH MAP (BOUNCE)
        </h3>
        <canvas ref={pitchMapRef} width="180" height="180" className="bg-slate-950/40 rounded-lg border border-slate-850" />
      </div>

      {/* Manhattan Graph */}
      <div className="bg-slate-900 border border-slate-800 p-4 rounded-xl flex flex-col items-center">
        <h3 className="text-xs font-black uppercase text-slate-300 mb-3 tracking-wider flex items-center gap-1">
          <span>📊</span> MANHATTAN (RUNS/OVER)
        </h3>
        <canvas ref={manhattanRef} width="180" height="180" className="bg-slate-950/40 rounded-lg border border-slate-850" />
      </div>

      {/* Worm Graph */}
      <div className="bg-slate-900 border border-slate-800 p-4 rounded-xl flex flex-col items-center">
        <h3 className="text-xs font-black uppercase text-slate-300 mb-3 tracking-wider flex items-center gap-1">
          <span>📈</span> WORM GRAPH (CUMULATIVE)
        </h3>
        <canvas ref={wormRef} width="180" height="180" className="bg-slate-950/40 rounded-lg border border-slate-850" />
      </div>
    </div>
  );
}
