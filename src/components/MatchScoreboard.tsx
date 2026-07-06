/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Team, Player, Innings } from '../types';

interface MatchScoreboardProps {
  battingTeam: Team;
  bowlingTeam: Team;
  innings: Innings;
  striker: Player;
  nonStriker: Player;
  currentBowler: Player;
  target?: number;
  oversLimit: number;
  currentInningsIndex: number;
}

export default function MatchScoreboard({
  battingTeam,
  bowlingTeam,
  innings,
  striker,
  nonStriker,
  currentBowler,
  target,
  oversLimit,
  currentInningsIndex
}: MatchScoreboardProps) {
  
  // Calculate current run rate
  const totalBalls = innings.overs * 6 + innings.ballsThisOver;
  const crr = totalBalls > 0 ? ((innings.runs / totalBalls) * 6).toFixed(2) : '0.00';
  
  // Calculate required run rate
  let rrr = '0.00';
  let runsNeeded = 0;
  let ballsRemaining = 0;
  if (currentInningsIndex === 1 && target) {
    runsNeeded = target - innings.runs;
    ballsRemaining = (oversLimit * 6) - totalBalls;
    if (ballsRemaining > 0) {
      rrr = ((runsNeeded / ballsRemaining) * 6).toFixed(2);
    }
  }

  // Helper for ball history styling
  const getBallBadgeColor = (ball: any) => {
    if (ball.isWicket) return 'bg-red-600 text-white font-extrabold border-red-400';
    if (ball.runs === 6) return 'bg-amber-600 text-white font-black animate-pulse border-amber-400';
    if (ball.runs === 4) return 'bg-blue-600 text-white font-bold border-blue-400';
    if (ball.runs === 0) return 'bg-slate-800 text-slate-400 border-slate-700';
    return 'bg-slate-700 text-white border-slate-600';
  };

  // Get active scores
  const strikerScore = innings.batsmanScores[striker.id] || { runs: 0, balls: 0, fours: 0, sixes: 0 };
  const nonStrikerScore = innings.batsmanScores[nonStriker.id] || { runs: 0, balls: 0, fours: 0, sixes: 0 };
  const bowlerStats = innings.bowlerStats[currentBowler.id] || { overs: 0, balls: 0, maidens: 0, runs: 0, wickets: 0 };

  return (
    <div className="w-full bg-slate-900 border-2 border-slate-800 rounded-2xl overflow-hidden shadow-2xl flex flex-col font-sans">
      
      {/* 1. TV Broadcast Banner Top */}
      <div className="bg-gradient-to-r from-emerald-950 via-slate-900 to-amber-950 px-6 py-4 flex flex-wrap justify-between items-center border-b border-slate-800 gap-4">
        {/* Main Score display */}
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <span className="text-3xl">{battingTeam.flag}</span>
            <span className="font-black text-xl tracking-wide text-white uppercase">{battingTeam.shortName}</span>
          </div>
          <div className="text-4xl font-black text-white tracking-tighter flex items-baseline gap-1">
            {innings.runs}<span className="text-red-500 text-2xl font-bold">/{innings.wickets}</span>
          </div>
          <div className="bg-slate-800 text-slate-300 font-mono font-bold px-3 py-1 rounded-lg border border-slate-700 text-sm">
            Overs {innings.overs}.{innings.ballsThisOver} / {oversLimit}
          </div>
        </div>

        {/* Live math metrics ticker */}
        <div className="flex items-center gap-4 text-xs font-bold text-slate-300">
          <div className="bg-slate-800/80 px-3 py-1.5 rounded-md border border-slate-700">
            CRR: <span className="text-emerald-400 font-mono">{crr}</span>
          </div>
          {currentInningsIndex === 1 && target && (
            <>
              <div className="bg-slate-800/80 px-3 py-1.5 rounded-md border border-slate-700 text-amber-300">
                Target: <span className="font-mono">{target}</span>
              </div>
              <div className="bg-amber-950/80 text-amber-300 px-3 py-1.5 rounded-md border border-amber-600/30">
                Need <span className="font-mono text-white text-sm">{runsNeeded}</span> runs off <span className="font-mono text-white text-sm">{ballsRemaining}</span> balls (RRR: {rrr})
              </div>
            </>
          )}
        </div>
      </div>

      {/* 2. Mini Scoreboards for Batsmen & Bowler */}
      <div className="p-4 grid grid-cols-1 md:grid-cols-3 gap-4 bg-slate-950 border-b border-slate-800">
        
        {/* Striker Bat */}
        <div className="bg-slate-900/60 p-3 rounded-xl border border-slate-800/80 flex justify-between items-center">
          <div>
            <div className="flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-emerald-500 animate-ping" />
              <span className="font-black text-white text-sm">{striker.name}*</span>
            </div>
            <span className="text-[10px] text-slate-500 font-bold uppercase">{striker.role}</span>
          </div>
          <div className="text-right">
            <div className="font-black text-lg text-white">
              {strikerScore.runs}<span className="text-slate-400 text-xs font-normal">({strikerScore.balls})</span>
            </div>
            <div className="text-[10px] text-slate-400">
              4s: {strikerScore.fours} | 6s: {strikerScore.sixes}
            </div>
          </div>
        </div>

        {/* Non-Striker Bat */}
        <div className="bg-slate-900/40 p-3 rounded-xl border border-slate-850 flex justify-between items-center">
          <div>
            <span className="font-black text-slate-300 text-sm">{nonStriker.name}</span>
            <div className="text-[10px] text-slate-500 font-bold uppercase">{nonStriker.role}</div>
          </div>
          <div className="text-right">
            <div className="font-bold text-base text-slate-300">
              {nonStrikerScore.runs}<span className="text-slate-400 text-xs font-normal">({nonStrikerScore.balls})</span>
            </div>
            <div className="text-[10px] text-slate-400">
              4s: {nonStrikerScore.fours} | 6s: {nonStrikerScore.sixes}
            </div>
          </div>
        </div>

        {/* Active Bowler */}
        <div className="bg-slate-900/60 p-3 rounded-xl border border-slate-800/80 flex justify-between items-center">
          <div>
            <div className="flex items-center gap-1.5">
              <span className="text-xs">🔴</span>
              <span className="font-black text-white text-sm">{currentBowler.name}</span>
            </div>
            <span className="text-[10px] text-slate-500 font-bold uppercase">{currentBowler.bowlingStyle}</span>
          </div>
          <div className="text-right">
            <div className="font-black text-sm text-amber-400">
              {bowlerStats.wickets}-{bowlerStats.runs} 
              <span className="text-slate-400 font-normal text-xs ml-1">
                ({bowlerStats.overs}.{bowlerStats.balls})
              </span>
            </div>
            <div className="text-[10px] text-slate-400">
              Econ: {bowlerStats.overs > 0 ? ((bowlerStats.runs / (bowlerStats.overs + bowlerStats.balls/6))).toFixed(2) : '0.00'}
            </div>
          </div>
        </div>

      </div>

      {/* 3. This Over Ball by Ball Ticker */}
      <div className="bg-slate-900 px-6 py-3 flex justify-between items-center flex-wrap gap-3">
        <span className="text-slate-400 text-xs font-bold uppercase tracking-wider">This Over:</span>
        <div className="flex gap-2">
          {innings.ballsHistory
            .filter(ball => ball.overNum === innings.overs) // filter for current over balls
            .map((ball, idx) => (
              <div
                key={idx}
                className={`h-8 w-8 rounded-full border flex items-center justify-center text-xs font-bold shadow-md transform hover:scale-105 transition duration-150 ${getBallBadgeColor(ball)}`}
              >
                {ball.isWicket ? 'W' : ball.runs + (ball.extraType ? 1 : 0)}
              </div>
            ))}
          {innings.ballsHistory.filter(ball => ball.overNum === innings.overs).length === 0 && (
            <span className="text-slate-500 font-medium text-xs italic">Waiting for first delivery...</span>
          )}
        </div>
      </div>

    </div>
  );
}
