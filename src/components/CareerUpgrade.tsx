/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { UserCareer } from '../types';
import { ACHIEVEMENTS } from '../data/cricketData';

interface CareerUpgradeProps {
  career: UserCareer;
  onUpgradeSkill: (skillName: 'power' | 'timing' | 'control' | 'fitness') => void;
  onSaveProfileName: (newName: string) => void;
}

export default function CareerUpgrade({ career, onUpgradeSkill, onSaveProfileName }: CareerUpgradeProps) {
  const [editingName, setEditingName] = React.useState(false);
  const [nameVal, setNameVal] = React.useState(career.playerName);

  const handleSaveName = () => {
    onSaveProfileName(nameVal);
    setEditingName(false);
  };

  const getUpgradeCost = (currentVal: number) => {
    return (currentVal - 50) * 10 + 100; // Scaled cost
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 text-slate-100 font-sans shadow-xl grid grid-cols-1 lg:grid-cols-3 gap-8">
      
      {/* Column 1: Player Card and Profile Details */}
      <div className="lg:col-span-1 bg-slate-950 rounded-xl p-5 border border-slate-800/80 flex flex-col items-center justify-between space-y-6">
        <div className="text-center w-full">
          <div className="w-24 h-24 bg-gradient-to-tr from-emerald-600 to-amber-500 rounded-full flex items-center justify-center text-4xl shadow-lg border border-white/10 mx-auto">
            🇵🇰🏏
          </div>
          
          <div className="mt-4">
            {editingName ? (
              <div className="flex gap-2 justify-center">
                <input
                  type="text"
                  value={nameVal}
                  onChange={e => setNameVal(e.target.value)}
                  className="bg-slate-900 text-white border border-slate-700 px-2 py-1 rounded text-sm w-36 font-bold"
                />
                <button
                  onClick={handleSaveName}
                  className="bg-emerald-600 hover:bg-emerald-500 text-white px-2.5 py-1 rounded text-xs font-bold"
                >
                  Save
                </button>
              </div>
            ) : (
              <div className="flex items-center justify-center gap-2">
                <h3 className="text-xl font-black text-white">{career.playerName}</h3>
                <button
                  onClick={() => setEditingName(true)}
                  className="text-xs text-slate-400 hover:text-white"
                >
                  ✏️
                </button>
              </div>
            )}
            <p className="text-xs text-emerald-400 font-semibold uppercase mt-0.5 tracking-wider">LEVEL {career.level} {career.role}</p>
          </div>
        </div>

        {/* Career Stats Grid */}
        <div className="w-full bg-slate-900/60 p-4 rounded-xl border border-slate-850 space-y-3">
          <div className="text-center border-b border-slate-800 pb-2">
            <span className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Career Stats</span>
          </div>
          <div className="grid grid-cols-2 gap-3 text-center">
            <div className="bg-slate-950 p-2 rounded-lg border border-slate-850">
              <div className="text-xs text-slate-500 font-bold">Matches</div>
              <div className="text-lg font-black text-white mt-0.5">{career.stats.matches}</div>
            </div>
            <div className="bg-slate-950 p-2 rounded-lg border border-slate-850">
              <div className="text-xs text-slate-500 font-bold">Runs</div>
              <div className="text-lg font-black text-white mt-0.5">{career.stats.runs}</div>
            </div>
            <div className="bg-slate-950 p-2 rounded-lg border border-slate-850">
              <div className="text-xs text-slate-500 font-bold">Wickets</div>
              <div className="text-lg font-black text-white mt-0.5">{career.stats.wickets}</div>
            </div>
            <div className="bg-slate-950 p-2 rounded-lg border border-slate-850">
              <div className="text-xs text-slate-500 font-bold">Highest Score</div>
              <div className="text-lg font-black text-white mt-0.5">{career.stats.highestScore}</div>
            </div>
          </div>
        </div>

        {/* Wallet Balance */}
        <div className="w-full bg-amber-950/20 border border-amber-500/20 p-3 rounded-lg flex justify-between items-center text-xs">
          <span className="text-slate-400 font-bold uppercase tracking-wider">Coins Balance:</span>
          <span className="text-amber-400 font-black text-sm flex items-center gap-1">🪙 {career.coins}</span>
        </div>
      </div>

      {/* Column 2: Interactive Skill Upgrades */}
      <div className="lg:col-span-1 space-y-6">
        <h3 className="text-sm font-black uppercase text-slate-400 tracking-wider">Upgrade Player Skills</h3>
        
        <div className="space-y-4">
          {(['power', 'timing', 'control', 'fitness'] as const).map(skill => {
            const val = career.skills[skill];
            const cost = getUpgradeCost(val);
            const isAffordable = career.coins >= cost;

            return (
              <div key={skill} className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-2.5 hover:border-slate-700 transition">
                <div className="flex justify-between items-center">
                  <span className="font-black text-white capitalize text-sm">{skill}</span>
                  <span className="text-xs font-mono font-bold text-emerald-400 bg-emerald-950/50 border border-emerald-500/20 px-2 py-0.5 rounded">{val}/100</span>
                </div>
                
                {/* Visual Progress bar */}
                <div className="w-full bg-slate-900 rounded-full h-2.5 overflow-hidden border border-slate-800">
                  <div
                    className="bg-gradient-to-r from-emerald-500 to-teal-400 h-full rounded-full transition-all duration-300"
                    style={{ width: `${val}%` }}
                  />
                </div>

                {/* Buy Button */}
                <div className="flex justify-between items-center pt-1.5">
                  <span className="text-[10px] text-slate-500 font-bold">Cost to upgrade +5:</span>
                  <button
                    onClick={() => onUpgradeSkill(skill)}
                    disabled={!isAffordable || val >= 100}
                    className={`flex items-center gap-1.5 font-extrabold text-xs px-4 py-1.5 rounded-lg border transition ${isAffordable && val < 100 ? 'bg-amber-600 hover:bg-amber-500 text-white border-amber-400 cursor-pointer shadow shadow-amber-950' : 'bg-slate-800 text-slate-500 border-slate-700 cursor-not-allowed'}`}
                  >
                    🪙 {cost} Upgrade
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Column 3: Achievements List */}
      <div className="lg:col-span-1 space-y-4">
        <h3 className="text-sm font-black uppercase text-slate-400 tracking-wider">Achievements & Trophy Cabinet</h3>
        
        <div className="space-y-3 max-h-[380px] overflow-y-auto pr-2">
          {ACHIEVEMENTS.map(ach => {
            const isUnlocked = career.achievements.includes(ach.id);

            return (
              <div key={ach.id} className={`p-3.5 rounded-xl border transition ${isUnlocked ? 'bg-emerald-950/20 border-emerald-500/30' : 'bg-slate-950 border-slate-850/80 opacity-60'}`}>
                <div className="flex justify-between items-start">
                  <div>
                    <h4 className="font-black text-sm text-white">{ach.name}</h4>
                    <p className="text-slate-400 text-xs mt-0.5 leading-relaxed">{ach.desc}</p>
                  </div>
                  <span className="text-base">{isUnlocked ? '✅' : '🔒'}</span>
                </div>
                {isUnlocked && (
                  <div className="text-[10px] text-amber-400 font-bold mt-2 flex items-center gap-1">
                    <span>🪙</span> Claimed +{ach.coins} coins
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

    </div>
  );
}
