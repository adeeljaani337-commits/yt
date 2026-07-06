/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Team, Player, PlayerRole, BattingHand, BowlingStyle } from '../types';

interface CustomTeamEditorProps {
  teams: Team[];
  onUpdateTeam: (updatedTeam: Team) => void;
}

export default function CustomTeamEditor({ teams, onUpdateTeam }: CustomTeamEditorProps) {
  const [selectedTeam, setSelectedTeam] = useState<Team>(teams[0]);
  const [selectedPlayer, setSelectedPlayer] = useState<Player>(teams[0].players[0]);

  // Handle edit fields for Player
  const handlePlayerChange = (field: keyof Player, value: any) => {
    const updatedPlayer = { ...selectedPlayer, [field]: value };
    setSelectedPlayer(updatedPlayer);

    // Sync back to selectedTeam
    const updatedPlayers = selectedTeam.players.map(p => p.id === selectedPlayer.id ? updatedPlayer : p);
    const updatedTeam = { ...selectedTeam, players: updatedPlayers };
    setSelectedTeam(updatedTeam);
    onUpdateTeam(updatedTeam);
  };

  // Handle team kit colors changes
  const handleKitColorChange = (field: 'kitPrimaryColor' | 'kitSecondaryColor', color: string) => {
    const updatedTeam = { ...selectedTeam, [field]: color };
    setSelectedTeam(updatedTeam);
    onUpdateTeam(updatedTeam);
  };

  const roles: PlayerRole[] = ['Batsman', 'Bowler', 'AllRounder', 'WicketKeeper'];
  const hands: BattingHand[] = ['Right-Hand', 'Left-Hand'];
  const bowlStyles: BowlingStyle[] = ['Fast', 'Swing', 'Off-Spin', 'Leg-Spin'];

  const colorPalette = [
    '#005e3a', '#0f4c81', '#ecd32a', '#0a1d37', '#cd7f32', '#990000', 
    '#dd1111', '#10b981', '#3b82f6', '#f59e0b', '#1e293b', '#64748b'
  ];

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 text-slate-100 font-sans shadow-xl grid grid-cols-1 md:grid-cols-12 gap-6">
      
      {/* LEFT COLUMN: Team Selection & Kit Editor (Span 4) */}
      <div className="md:col-span-4 space-y-6">
        <div>
          <h3 className="text-sm font-black uppercase text-slate-400 tracking-wider">Select Team</h3>
          <div className="mt-3 flex flex-col gap-2">
            {teams.map(t => (
              <button
                key={t.id}
                onClick={() => {
                  setSelectedTeam(t);
                  setSelectedPlayer(t.players[0]);
                }}
                className={`flex items-center justify-between p-3 rounded-xl border transition text-left ${selectedTeam.id === t.id ? 'bg-emerald-950/40 border-emerald-500/50 text-white font-bold' : 'bg-slate-950 border-slate-850 text-slate-300 hover:bg-slate-850/30'}`}
              >
                <div className="flex items-center gap-2.5">
                  <span className="text-2xl">{t.flag}</span>
                  <span className="text-sm font-semibold">{t.name}</span>
                </div>
                <div className="flex gap-1">
                  <div className="w-3.5 h-3.5 rounded-full" style={{ backgroundColor: t.kitPrimaryColor }} />
                  <div className="w-3.5 h-3.5 rounded-full" style={{ backgroundColor: t.kitSecondaryColor }} />
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Kit Colors Picker */}
        <div className="bg-slate-950 p-4 rounded-xl border border-slate-850 space-y-4">
          <div className="border-b border-slate-800 pb-2">
            <span className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Kit Swatches Customizer</span>
          </div>
          
          <div className="space-y-3">
            <div>
              <label className="text-xs text-slate-400 font-semibold mb-1.5 block">Primary Color</label>
              <div className="flex flex-wrap gap-1.5">
                {colorPalette.map(color => (
                  <button
                    key={color}
                    onClick={() => handleKitColorChange('kitPrimaryColor', color)}
                    className="w-6 h-6 rounded-full border border-white/10 relative transition hover:scale-110 active:scale-95"
                    style={{ backgroundColor: color }}
                  >
                    {selectedTeam.kitPrimaryColor === color && (
                      <span className="absolute inset-0 flex items-center justify-center text-[10px]">✓</span>
                    )}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="text-xs text-slate-400 font-semibold mb-1.5 block">Secondary Accent Color</label>
              <div className="flex flex-wrap gap-1.5">
                {colorPalette.map(color => (
                  <button
                    key={color}
                    onClick={() => handleKitColorChange('kitSecondaryColor', color)}
                    className="w-6 h-6 rounded-full border border-white/10 relative transition hover:scale-110 active:scale-95"
                    style={{ backgroundColor: color }}
                  >
                    {selectedTeam.kitSecondaryColor === color && (
                      <span className="absolute inset-0 flex items-center justify-center text-[10px]">✓</span>
                    )}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* CENTER COLUMN: Squad list (Span 4) */}
      <div className="md:col-span-4 space-y-4">
        <h3 className="text-sm font-black uppercase text-slate-400 tracking-wider">Squad List (15 Players)</h3>
        <div className="space-y-1.5 max-h-[420px] overflow-y-auto pr-2">
          {selectedTeam.players.map(p => (
            <button
              key={p.id}
              onClick={() => setSelectedPlayer(p)}
              className={`w-full flex items-center justify-between p-2.5 rounded-lg border transition text-left ${selectedPlayer.id === p.id ? 'bg-emerald-600 text-white border-emerald-400 font-bold' : 'bg-slate-950 border-slate-850 text-slate-300 hover:bg-slate-850/30'}`}
            >
              <div className="flex items-center gap-2">
                <span className="text-base">{p.portrait}</span>
                <span className="text-xs font-semibold">{p.name}</span>
              </div>
              <span className="text-[10px] uppercase font-bold tracking-wider opacity-60">{p.role}</span>
            </button>
          ))}
        </div>
      </div>

      {/* RIGHT COLUMN: Player Profile Details Editor (Span 4) */}
      <div className="md:col-span-4 bg-slate-950 p-5 rounded-2xl border border-slate-800/80 space-y-4">
        <div className="text-center pb-4 border-b border-slate-800">
          <div className="text-3xl">{selectedPlayer.portrait}</div>
          <h4 className="text-lg font-black text-white mt-2">{selectedPlayer.name}</h4>
          <span className="text-xs font-semibold text-emerald-400 uppercase tracking-wider">{selectedPlayer.role}</span>
        </div>

        <div className="space-y-3.5 text-xs">
          {/* Player Name Input */}
          <div className="flex flex-col gap-1">
            <label className="text-[10px] text-slate-400 font-bold uppercase">Player Name</label>
            <input
              type="text"
              value={selectedPlayer.name}
              onChange={e => handlePlayerChange('name', e.target.value)}
              className="bg-slate-900 border border-slate-800 rounded-lg p-2 font-bold text-white focus:outline-none focus:border-emerald-500"
            />
          </div>

          {/* Role Choice */}
          <div className="flex flex-col gap-1">
            <label className="text-[10px] text-slate-400 font-bold uppercase">Role Position</label>
            <div className="grid grid-cols-2 gap-1.5">
              {roles.map(role => (
                <button
                  key={role}
                  onClick={() => handlePlayerChange('role', role)}
                  className={`py-1.5 rounded-md font-bold text-center border transition ${selectedPlayer.role === role ? 'bg-emerald-600 border-emerald-400 text-white' : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-slate-100'}`}
                >
                  {role}
                </button>
              ))}
            </div>
          </div>

          {/* Batting Hand & Bowling Style */}
          <div className="grid grid-cols-2 gap-3">
            <div className="flex flex-col gap-1">
              <label className="text-[10px] text-slate-400 font-bold uppercase">Batting Hand</label>
              <select
                value={selectedPlayer.battingHand}
                onChange={e => handlePlayerChange('battingHand', e.target.value)}
                className="bg-slate-900 border border-slate-800 rounded-lg p-2 font-bold text-white focus:outline-none"
              >
                {hands.map(h => <option key={h} value={h}>{h}</option>)}
              </select>
            </div>

            <div className="flex flex-col gap-1">
              <label className="text-[10px] text-slate-400 font-bold uppercase">Bowling Style</label>
              <select
                value={selectedPlayer.bowlingStyle}
                onChange={e => handlePlayerChange('bowlingStyle', e.target.value)}
                className="bg-slate-900 border border-slate-800 rounded-lg p-2 font-bold text-white focus:outline-none"
              >
                {bowlStyles.map(b => <option key={b} value={b}>{b}</option>)}
              </select>
            </div>
          </div>

          {/* Performance Rating sliders */}
          <div className="space-y-2.5 pt-2">
            <div className="flex flex-col gap-1">
              <div className="flex justify-between font-bold text-[10px] text-slate-400 uppercase">
                <span>Batting Rating</span>
                <span className="text-emerald-400 font-mono">{selectedPlayer.ratingBatting}/99</span>
              </div>
              <input
                type="range"
                min="50"
                max="99"
                value={selectedPlayer.ratingBatting}
                onChange={e => handlePlayerChange('ratingBatting', parseInt(e.target.value))}
                className="accent-emerald-500"
              />
            </div>

            <div className="flex flex-col gap-1">
              <div className="flex justify-between font-bold text-[10px] text-slate-400 uppercase">
                <span>Bowling Rating</span>
                <span className="text-emerald-400 font-mono">{selectedPlayer.ratingBowling}/99</span>
              </div>
              <input
                type="range"
                min="50"
                max="99"
                value={selectedPlayer.ratingBowling}
                onChange={e => handlePlayerChange('ratingBowling', parseInt(e.target.value))}
                className="accent-emerald-500"
              />
            </div>
          </div>
        </div>
      </div>

    </div>
  );
}
