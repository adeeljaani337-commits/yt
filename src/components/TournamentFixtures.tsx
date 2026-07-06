/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Team } from '../types';

interface TournamentFixturesProps {
  teams: Team[];
  onSelectMatch: (opponentId: string) => void;
  tournamentWon: boolean;
  onReset: () => void;
}

interface Standing {
  teamId: string;
  name: string;
  flag: string;
  played: number;
  won: number;
  lost: number;
  points: number;
  nrr: number;
}

export default function TournamentFixtures({ teams, onSelectMatch, tournamentWon, onReset }: TournamentFixturesProps) {
  const [standings, setStandings] = useState<Standing[]>([
    { teamId: 'PAK', name: 'Pakistan', flag: '🇵🇰', played: 1, won: 1, lost: 0, points: 2, nrr: 1.45 },
    { teamId: 'IND', name: 'India', flag: '🇮🇳', played: 1, won: 1, lost: 0, points: 2, nrr: 1.12 },
    { teamId: 'AUS', name: 'Australia', flag: '🇦🇺', played: 1, won: 0, lost: 1, points: 0, nrr: -0.85 },
    { teamId: 'ENG', name: 'England', flag: '🏴󠁧󠁢󠁥󠁮󠁧󠁿', played: 1, won: 0, lost: 1, points: 0, nrr: -1.20 }
  ]);

  const [activeTab, setActiveTab] = useState<'standings' | 'fixtures' | 'playoffs'>('standings');

  const fixtures = [
    { id: 1, teamA: 'Pakistan 🇵🇰', teamB: 'India 🇮🇳', status: 'Next Match (Play)', playOpponent: 'IND' },
    { id: 2, teamA: 'Australia 🇦🇺', teamB: 'England 🏴󠁧󠁢󠁥󠁮󠁧󠁿', status: 'Completed (AUS Won by 4 Wickets)', playOpponent: null },
    { id: 3, teamA: 'Pakistan 🇵🇰', teamB: 'Australia 🇦🇺', status: 'Upcoming Match (Locked)', playOpponent: 'AUS' },
    { id: 4, teamA: 'India 🇮🇳', teamB: 'England 🏴󠁧󠁢󠁥󠁮󠁧󠁿', status: 'Upcoming Match (Locked)', playOpponent: 'ENG' }
  ];

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 text-slate-100 font-sans shadow-xl">
      <div className="flex justify-between items-center border-b border-slate-800 pb-4 mb-6">
        <div>
          <span className="text-[10px] uppercase font-black text-amber-500 tracking-widest bg-amber-950/40 px-2 py-0.5 rounded border border-amber-600/20">ICC Trophy League</span>
          <h2 className="text-2xl font-black tracking-tight mt-1">WORLD CUP TOURNAMENT</h2>
        </div>
        <div className="flex bg-slate-950 p-1 rounded-xl border border-slate-800 gap-1 text-xs">
          {(['standings', 'fixtures', 'playoffs'] as const).map(tab => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-4 py-2 rounded-lg font-bold capitalize transition ${activeTab === tab ? 'bg-emerald-600 text-white' : 'text-slate-400 hover:text-slate-100'}`}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      {tournamentWon ? (
        <div className="text-center py-12 space-y-6 animate-fade-in bg-gradient-to-b from-amber-950/20 to-slate-950 rounded-xl border border-amber-500/30">
          <div className="text-7xl animate-bounce">🏆</div>
          <div className="space-y-2">
            <h3 className="text-3xl font-black text-amber-400">CONGRATULATIONS CHAMPIONS!</h3>
            <p className="text-slate-400 text-sm max-w-md mx-auto">You have led your country to clinical glory and won the ultimate ICC Champions Cup!</p>
          </div>
          <div className="flex justify-center gap-4">
            <button
              onClick={onReset}
              className="bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold px-6 py-2.5 rounded-xl text-xs tracking-wider border border-emerald-400 transition"
            >
              🎉 PLAY ANOTHER CUP
            </button>
          </div>
        </div>
      ) : (
        <>
          {activeTab === 'standings' && (
            <div className="space-y-4">
              <h3 className="text-sm font-black uppercase text-slate-400 tracking-wider">Group Stage Standings</h3>
              <div className="overflow-x-auto rounded-xl border border-slate-800">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="bg-slate-950 border-b border-slate-800 text-slate-400 font-bold">
                      <th className="p-4">Team</th>
                      <th className="p-4 text-center">Played</th>
                      <th className="p-4 text-center">Won</th>
                      <th className="p-4 text-center">Lost</th>
                      <th className="p-4 text-center">Points</th>
                      <th className="p-4 text-center">NRR</th>
                    </tr>
                  </thead>
                  <tbody>
                    {standings.map((item, idx) => (
                      <tr key={item.teamId} className="border-b border-slate-850 hover:bg-slate-850/30 transition">
                        <td className="p-4 font-black flex items-center gap-2.5">
                          <span className="text-xl">{item.flag}</span>
                          <span className="text-sm text-white">{item.name}</span>
                          {idx === 0 && <span className="text-[10px] text-emerald-400 bg-emerald-950 px-1.5 py-0.5 rounded font-bold">Top</span>}
                        </td>
                        <td className="p-4 text-center font-semibold text-slate-300">{item.played}</td>
                        <td className="p-4 text-center font-bold text-emerald-400">{item.won}</td>
                        <td className="p-4 text-center font-bold text-red-400">{item.lost}</td>
                        <td className="p-4 text-center font-extrabold text-white text-sm">{item.points}</td>
                        <td className="p-4 text-center font-mono text-slate-400">{item.nrr > 0 ? `+${item.nrr.toFixed(2)}` : item.nrr.toFixed(2)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeTab === 'fixtures' && (
            <div className="space-y-4">
              <h3 className="text-sm font-black uppercase text-slate-400 tracking-wider">Cup Schedule</h3>
              <div className="space-y-3">
                {fixtures.map(f => (
                  <div key={f.id} className="bg-slate-950 p-4 rounded-xl border border-slate-800 flex flex-wrap justify-between items-center gap-4 hover:border-slate-700 transition">
                    <div className="flex items-center gap-4">
                      <div className="text-sm font-black text-white">{f.teamA}</div>
                      <span className="text-slate-600 font-bold text-xs">VS</span>
                      <div className="text-sm font-black text-white">{f.teamB}</div>
                    </div>
                    <div className="flex items-center gap-4">
                      <span className={`text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-md ${f.playOpponent ? 'bg-amber-950 text-amber-400 border border-amber-600/20' : 'bg-slate-800 text-slate-400'}`}>
                        {f.status}
                      </span>
                      {f.playOpponent && (
                        <button
                          onClick={() => onSelectMatch(f.playOpponent!)}
                          className="bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold text-xs px-5 py-2 rounded-lg border border-emerald-400 transition"
                        >
                          ⚔️ Play Match
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'playoffs' && (
            <div className="space-y-6 text-center py-6">
              <div className="text-4xl">🏅</div>
              <h3 className="text-lg font-black text-slate-100">PLAYOFFS BRACKETS</h3>
              <p className="text-slate-400 text-xs max-w-sm mx-auto">Top 2 Teams from Group Stage advance directly to the Grand Finals at Gaddafi Stadium Lahore!</p>
              
              <div className="flex justify-center items-center gap-8 mt-6">
                <div className="bg-slate-950 border border-slate-800 px-4 py-2.5 rounded-xl w-36 text-xs">
                  <div className="font-bold text-slate-500 uppercase text-[9px]">Semi-Finalist 1</div>
                  <div className="font-black text-white mt-1">Pakistan 🇵🇰</div>
                </div>
                <div className="text-slate-600 font-bold text-sm">VS</div>
                <div className="bg-slate-950 border border-slate-800 px-4 py-2.5 rounded-xl w-36 text-xs">
                  <div className="font-bold text-slate-500 uppercase text-[9px]">Semi-Finalist 2</div>
                  <div className="font-black text-white mt-1">India 🇮🇳</div>
                </div>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
