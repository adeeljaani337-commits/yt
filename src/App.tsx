/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { DEFAULT_TEAMS, STADIUMS, INITIAL_CAREER } from './data/cricketData';
import { Team, Player, MatchState, Innings, UserCareer, BallRecord, CommentaryLine } from './types';
import { getCommentary, speakCommentary } from './utils/commentaryEngine';
import { TRANSLATIONS } from './utils/translations';

// Components
import Cricket3DView from './components/Cricket3DView';
import MatchScoreboard from './components/MatchScoreboard';
import MatchStatsCharts from './components/MatchStatsCharts';
import DrsReviewSystem from './components/DrsReviewSystem';
import TournamentFixtures from './components/TournamentFixtures';
import CareerUpgrade from './components/CareerUpgrade';
import CustomTeamEditor from './components/CustomTeamEditor';

export default function App() {
  // Localization & Audio
  const [lang, setLang] = useState<'en' | 'ur'>('ur'); // Default to Urdu for authentic touch!
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);
  
  // Game screens: 'menu' | 'setup' | 'toss' | 'gameplay' | 'tournament' | 'career' | 'customizer' | 'match-over'
  const [screen, setScreen] = useState<'menu' | 'setup' | 'toss' | 'gameplay' | 'tournament' | 'career' | 'customizer' | 'match-over'>('menu');
  
  // Custom Squads State
  const [teams, setTeams] = useState<Team[]>(() => {
    const saved = localStorage.getItem('cricket_custom_teams');
    return saved ? JSON.parse(saved) : DEFAULT_TEAMS;
  });

  // User Career progress state
  const [career, setCareer] = useState<UserCareer>(() => {
    const saved = localStorage.getItem('cricket_user_career');
    return saved ? JSON.parse(saved) : INITIAL_CAREER;
  });

  // Match Configuration states
  const [playerTeam, setPlayerTeam] = useState<Team>(teams[0]); // PAK
  const [oppTeam, setOppTeam] = useState<Team>(teams[1]); // IND
  const [selectedStadiumId, setSelectedStadiumId] = useState<string>('lahore');
  const [matchOversLimit, setMatchOversLimit] = useState<number>(2); // 2, 5, or 10 overs
  const [weatherCondition, setWeatherCondition] = useState<'sunny' | 'overcast' | 'rainy'>('sunny');
  const [timeOfPlay, setTimeOfPlay] = useState<'day' | 'evening' | 'night'>('night');
  const [isTournamentMatch, setIsTournamentMatch] = useState<boolean>(false);

  // Active Coin Toss Simulation states
  const [coinFlipping, setCoinFlipping] = useState<boolean>(false);
  const [tossResult, setTossResult] = useState<{ winner: string; decision: 'bat' | 'bowl' } | null>(null);

  // Active Match Live States
  const [isBatting, setIsBatting] = useState<boolean>(true);
  const [striker, setStriker] = useState<Player>(playerTeam.players[0]);
  const [nonStriker, setNonStriker] = useState<Player>(playerTeam.players[1]);
  const [currentBowler, setCurrentBowler] = useState<Player>(oppTeam.players[8]); // Default to first bowler (Shaheen/Bumrah)
  const [currentInningsIndex, setCurrentInningsIndex] = useState<number>(0);
  const [matchInnings, setMatchInnings] = useState<Innings[]>([]);
  const [matchHistory, setMatchHistory] = useState<BallRecord[]>([]);
  
  // Fall of Wicket (Batsman walking back to pavilion) state
  const [dismissedBatsman, setDismissedBatsman] = useState<Player | null>(null);
  const [isWalkingToPavilion, setIsWalkingToPavilion] = useState<boolean>(false);

  // DRS (Decision Review System) simulation trigger state
  const [drsReview, setDrsReview] = useState<{ batsman: Player; bowler: Player; isLbw: boolean } | null>(null);

  // Real-time Urdu/English Commentary Lines log
  const [commentaryLines, setCommentaryLines] = useState<CommentaryLine[]>([]);

  // Tournament progress metrics
  const [tournamentWon, setTournamentWon] = useState<boolean>(false);

  // Helpers
  const t = (key: string) => TRANSLATIONS[lang]?.[key] || TRANSLATIONS['en']?.[key] || key;

  // Local Storage synchronization
  useEffect(() => {
    localStorage.setItem('cricket_custom_teams', JSON.stringify(teams));
  }, [teams]);

  useEffect(() => {
    localStorage.setItem('cricket_user_career', JSON.stringify(career));
  }, [career]);

  // Play ambient audio or commentary voice
  const speak = (urduText: string, englishText: string) => {
    if (!soundEnabled) return;
    if (lang === 'ur') {
      speakCommentary(urduText, true); // Speak Urdu voice if browser supports
    } else {
      speakCommentary(englishText, false); // Speak English voice
    }
  };

  // 1. Interactive Coin Toss trigger
  const handleTossCoin = (playerChoice: 'heads' | 'tails') => {
    setCoinFlipping(true);
    speak("Sikka hawa me uchala gaya hai!", "The coin is in the air!");
    
    setTimeout(() => {
      const isHeads = Math.random() > 0.5;
      const coinSide = isHeads ? 'heads' : 'tails';
      const userWins = playerChoice === coinSide;
      
      const tossWinner = userWins ? playerTeam : oppTeam;
      const decision = Math.random() > 0.5 ? 'bat' : 'bowl';
      
      setTossResult({ winner: tossWinner.name, decision });
      setCoinFlipping(false);

      const decisionUr = decision === 'bat' ? 'batting' : 'bowling';
      speak(
        `${tossWinner.name} ne toss jeet kar pehle ${decisionUr} karne ka faisla kiya!`,
        `${tossWinner.name} won the toss and decided to ${decision} first!`
      );
    }, 2000);
  };

  // Setup match parameters post toss
  const startMatchGameplay = () => {
    if (!tossResult) return;

    // Determine initial role
    const playerWinsToss = tossResult.winner === playerTeam.name;
    let playerBatsFirst = true;

    if (playerWinsToss) {
      playerBatsFirst = tossResult.decision === 'bat';
    } else {
      playerBatsFirst = tossResult.decision === 'bowl';
    }

    setIsBatting(playerBatsFirst);
    setCurrentInningsIndex(0);

    const batTeam = playerBatsFirst ? playerTeam : oppTeam;
    const bowlTeam = playerBatsFirst ? oppTeam : playerTeam;

    // Set active batsmen and bowler
    setStriker(batTeam.players[0]);
    setNonStriker(batTeam.players[1]);
    setCurrentBowler(bowlTeam.players[8]); // first bowler in squad

    // Initialize first innings
    const initialInnings: Innings = {
      battingTeamId: batTeam.id,
      bowlingTeamId: bowlTeam.id,
      runs: 0,
      wickets: 0,
      overs: 0,
      ballsThisOver: 0,
      ballsHistory: [],
      batsmanScores: {
        [batTeam.players[0].id]: { runs: 0, balls: 0, fours: 0, sixes: 0, out: false },
        [batTeam.players[1].id]: { runs: 0, balls: 0, fours: 0, sixes: 0, out: false }
      },
      bowlerStats: {
        [bowlTeam.players[8].id]: { overs: 0, balls: 0, maidens: 0, runs: 0, wickets: 0 }
      }
    };

    setMatchInnings([initialInnings]);
    setMatchHistory([]);
    setCommentaryLines([]);
    setScreen('gameplay');

    speak(
      "Maidaan saj chuka hai, donon umpire maidaan me dakhil ho chuke hain, match shuru hone ko hai!",
      "The field is set, umpires are on the ground, and we are ready for the match to begin!"
    );
  };

  // 2. Play Shot / Ball Bowl Handler (Physics Output listener)
  const handleBallBowled = (pitchX: number, pitchY: number, spinSwing: number) => {
    // Basic logs on pitch spot
    const comm = getCommentary('dot', { bowlerName: currentBowler.name });
    addCommentaryLog(comm.urdu, comm.english);
  };

  const handleShotPlayed = (
    timing: 'perfect' | 'good' | 'early' | 'late' | 'miss',
    angle: number,
    runs: number,
    dismissal: string | null
  ) => {
    let inningsList = [...matchInnings];
    let curInnings = { ...inningsList[currentInningsIndex] };

    // 1. Update batsman score
    const activeStrikerId = striker.id;
    const batsmanScore = curInnings.batsmanScores[activeStrikerId] || { runs: 0, balls: 0, fours: 0, sixes: 0, out: false };
    
    batsmanScore.runs += runs;
    batsmanScore.balls += 1;
    if (runs === 4) batsmanScore.fours += 1;
    if (runs === 6) batsmanScore.sixes += 1;
    curInnings.batsmanScores[activeStrikerId] = batsmanScore;

    // 2. Update Bowler stats
    const activeBowlerId = currentBowler.id;
    const bowlerSpell = curInnings.bowlerStats[activeBowlerId] || { overs: 0, balls: 0, maidens: 0, runs: 0, wickets: 0 };
    bowlerSpell.runs += runs;
    bowlerSpell.balls += 1;
    if (bowlerSpell.balls === 6) {
      bowlerSpell.overs += 1;
      bowlerSpell.balls = 0;
    }
    curInnings.bowlerStats[activeBowlerId] = bowlerSpell;

    // 3. Increment Innings totals
    curInnings.runs += runs;
    curInnings.ballsThisOver += 1;

    // Check if over completed
    let isOverEnd = false;
    if (curInnings.ballsThisOver === 6) {
      curInnings.overs += 1;
      curInnings.ballsThisOver = 0;
      isOverEnd = true;
    }

    // 4. Save ball record
    const newBallRecord: BallRecord = {
      ballNum: curInnings.ballsThisOver === 0 ? 6 : curInnings.ballsThisOver,
      overNum: isOverEnd ? curInnings.overs - 1 : curInnings.overs,
      batsmanId: activeStrikerId,
      bowlerId: activeBowlerId,
      runs: runs,
      extras: 0,
      extraType: null,
      isWicket: dismissal !== null,
      wicketType: dismissal as any,
      shotAngle: angle,
      isBoundary: runs === 4 || runs === 6
    };
    curInnings.ballsHistory.push(newBallRecord);
    setMatchHistory(prev => [...prev, newBallRecord]);

    inningsList[currentInningsIndex] = curInnings;
    setMatchInnings(inningsList);

    // 5. Strike Rotation logic (Odd runs swap ends)
    if (runs === 1 || runs === 3) {
      swapBatsmen();
    }

    // Swap ends at end of completed over
    if (isOverEnd) {
      swapBatsmen();
      rotateBowler();
    }

    // Generate Commentary response
    let commEvent = 'dot';
    if (runs === 1) commEvent = 'single';
    else if (runs === 2) commEvent = 'two';
    else if (runs === 4) commEvent = 'four';
    else if (runs === 6) commEvent = 'six';

    const comm = getCommentary(commEvent, { batsmanName: striker.name, bowlerName: currentBowler.name, runs });
    addCommentaryLog(comm.urdu, comm.english);
    speak(comm.urdu, comm.english);

    // Check innings target chasing completion
    checkInningsCompletion(curInnings, inningsList);
  };

  const handleWicketFall = (type: string) => {
    let inningsList = [...matchInnings];
    let curInnings = { ...inningsList[currentInningsIndex] };

    // Update batsman out state
    const activeStrikerId = striker.id;
    const batsmanScore = curInnings.batsmanScores[activeStrikerId] || { runs: 0, balls: 0, fours: 0, sixes: 0, out: false };
    batsmanScore.out = true;
    batsmanScore.dismissalText = `b ${currentBowler.name}`;
    curInnings.batsmanScores[activeStrikerId] = batsmanScore;

    // Update bowler wickets
    const activeBowlerId = currentBowler.id;
    const bowlerSpell = curInnings.bowlerStats[activeBowlerId] || { overs: 0, balls: 0, maidens: 0, runs: 0, wickets: 0 };
    bowlerSpell.wickets += 1;
    curInnings.bowlerStats[activeBowlerId] = bowlerSpell;

    // Increment wickets
    curInnings.wickets += 1;
    curInnings.ballsThisOver += 1;

    // Check if over finished
    let isOverEnd = false;
    if (curInnings.ballsThisOver === 6) {
      curInnings.overs += 1;
      curInnings.ballsThisOver = 0;
      isOverEnd = true;
    }

    // Save ball record
    const newBallRecord: BallRecord = {
      ballNum: curInnings.ballsThisOver === 0 ? 6 : curInnings.ballsThisOver,
      overNum: isOverEnd ? curInnings.overs - 1 : curInnings.overs,
      batsmanId: activeStrikerId,
      bowlerId: activeBowlerId,
      runs: 0,
      extras: 0,
      extraType: null,
      isWicket: true,
      wicketType: type as any,
      dismissedPlayerId: activeStrikerId
    };
    curInnings.ballsHistory.push(newBallRecord);
    setMatchHistory(prev => [...prev, newBallRecord]);

    inningsList[currentInningsIndex] = curInnings;
    setMatchInnings(inningsList);

    // Check end of over
    if (isOverEnd) {
      swapBatsmen();
      rotateBowler();
    }

    // Wicket Commentary
    const comm = getCommentary(type, { batsmanName: striker.name, bowlerName: currentBowler.name });
    addCommentaryLog(comm.urdu, comm.english);
    speak(comm.urdu, comm.english);

    // Check for DRS LBW review randomly to heighten tension
    if (type === 'lbw' && Math.random() > 0.4) {
      // Trigger DRS System review!
      setTimeout(() => {
        setDrsReview({ batsman: striker, bowler: currentBowler, isLbw: true });
      }, 1500);
    } else {
      // Direct Dismissal walking animation
      triggerDismissalWalk();
    }
  };

  // Transition for walking back to dressing room
  const triggerDismissalWalk = () => {
    setDismissedBatsman(striker);
    setIsWalkingToPavilion(true);
    speak(
      `${striker.name} out hokar pavilion ki taraf lout rahe hain.`,
      `${striker.name} is walking back to the pavilion after a tough dismissal.`
    );
  };

  // Next Batsman selection after wicket fall
  const selectNextBatsman = (player: Player) => {
    let inningsList = [...matchInnings];
    let curInnings = { ...inningsList[currentInningsIndex] };

    // Register score placeholder
    curInnings.batsmanScores[player.id] = { runs: 0, balls: 0, fours: 0, sixes: 0, out: false };

    inningsList[currentInningsIndex] = curInnings;
    setMatchInnings(inningsList);

    setStriker(player);
    setIsWalkingToPavilion(false);
    setDismissedBatsman(null);

    speak(
      `Naye bulay baaz ${player.name} crease par dakhil ho rahe hain, guard lekar ready!`,
      `New batsman ${player.name} enters the ground, taking guard to resume play!`
    );
  };

  // Rotate bowler at the end of an over
  const rotateBowler = () => {
    const bowlTeam = isBatting ? oppTeam : playerTeam;
    // Find next bowler (IDs 8 to 11 are general bowlers)
    const bowlersList = bowlTeam.players.filter(p => p.role === 'Bowler' || p.role === 'AllRounder');
    const currentIndex = bowlersList.findIndex(p => p.id === currentBowler.id);
    const nextIndex = (currentIndex + 1) % bowlersList.length;
    setCurrentBowler(bowlersList[nextIndex]);
  };

  const swapBatsmen = () => {
    setStriker(prevStriker => {
      const currentNonStriker = nonStriker;
      setNonStriker(prevStriker);
      return currentNonStriker;
    });
  };

  // Log commentaries
  const addCommentaryLog = (urdu: string, english: string) => {
    const line: CommentaryLine = {
      id: Math.random().toString(),
      urdu,
      english
    };
    setCommentaryLines(prev => [line, ...prev]);
  };

  // 3. Innings completion checking logic
  const checkInningsCompletion = (curInnings: Innings, inningsList: Innings[]) => {
    const isOverLimitReached = curInnings.overs >= matchOversLimit;
    const isAllOut = curInnings.wickets >= 10;
    
    // In second innings, check if batting team chased target
    const targetScore = inningsList[0]?.runs + 1;
    const isChased = currentInningsIndex === 1 && curInnings.runs >= targetScore;
    const isSecondInningsOver = currentInningsIndex === 1 && (isOverLimitReached || isAllOut);

    if (isChased) {
      // Batting team wins in second innings chasing target!
      finishMatch(curInnings.battingTeamId);
    } else if (isSecondInningsOver) {
      // Bowling team wins! Chasing failed.
      finishMatch(curInnings.bowlingTeamId);
    } else if (currentInningsIndex === 0 && (isOverLimitReached || isAllOut)) {
      // First innings finished, start second innings!
      startSecondInnings(curInnings.runs);
    }
  };

  const startSecondInnings = (firstInningsRuns: number) => {
    const batTeam = isBatting ? oppTeam : playerTeam;
    const bowlTeam = isBatting ? playerTeam : oppTeam;

    setIsBatting(!isBatting);
    setCurrentInningsIndex(1);

    // Set new strikers and bowlers
    setStriker(batTeam.players[0]);
    setNonStriker(batTeam.players[1]);
    setCurrentBowler(bowlTeam.players[8]);

    const targetVal = firstInningsRuns + 1;

    const secondInnings: Innings = {
      battingTeamId: batTeam.id,
      bowlingTeamId: bowlTeam.id,
      runs: 0,
      wickets: 0,
      overs: 0,
      ballsThisOver: 0,
      target: targetVal,
      ballsHistory: [],
      batsmanScores: {
        [batTeam.players[0].id]: { runs: 0, balls: 0, fours: 0, sixes: 0, out: false },
        [batTeam.players[1].id]: { runs: 0, balls: 0, fours: 0, sixes: 0, out: false }
      },
      bowlerStats: {
        [bowlTeam.players[8].id]: { overs: 0, balls: 0, maidens: 0, runs: 0, wickets: 0 }
      }
    };

    setMatchInnings(prev => [prev[0], secondInnings]);

    speak(
      `Pehli innings ka ikhtetaam! Target mila hai ${targetVal} runs ka!`,
      `End of the first innings! The target is ${targetVal} runs to chase!`
    );
  };

  // Match finished: award rewards & progress
  const finishMatch = (winnerId: string) => {
    const userWins = winnerId === playerTeam.id;
    const prizeCoins = userWins ? 400 : 100;
    
    // Update Career stats
    setCareer(prev => {
      const stats = { ...prev.stats };
      stats.matches += 1;
      if (userWins) stats.matchesWon = (stats.matchesWon || 0) + 1;
      
      // Accumulate career runs & wickets
      const myInningsIdx = playerTeam.id === matchInnings[0].battingTeamId ? 0 : 1;
      const myInnings = matchInnings[myInningsIdx];
      
      let matchRuns = 0;
      if (myInnings) {
        Object.values(myInnings.batsmanScores).forEach((score: any) => {
          matchRuns += score.runs;
        });
      }
      stats.runs += matchRuns;
      if (matchRuns > stats.highestScore) stats.highestScore = matchRuns;
      
      // achievements unlocking
      const achievements = [...prev.achievements];
      if (!achievements.includes('first_match')) achievements.push('first_match');
      if (userWins && isTournamentMatch && !achievements.includes('world_cup')) {
        achievements.push('world_cup');
        setTournamentWon(true);
      }

      return {
        ...prev,
        coins: prev.coins + prizeCoins,
        level: prev.level + (userWins ? 1 : 0),
        stats,
        achievements
      };
    });

    setScreen('match-over');
    
    if (userWins) {
      speak("Pakistan jeet gaya! Mubarak ho dunya-e-cricket ke naye champions!", "Victory for the champions! Exceptional team effort!");
    } else {
      speak("Koshish achhi thi par is baar shikast ka samna karna pada.", "A brave effort, but defeated this time. Better luck next game!");
    }
  };

  // Interactive upgrade spending
  const handleUpgradeSkill = (skillName: 'power' | 'timing' | 'control' | 'fitness') => {
    const currentVal = career.skills[skillName];
    const cost = (currentVal - 50) * 10 + 100;

    if (career.coins >= cost && currentVal < 100) {
      setCareer(prev => ({
        ...prev,
        coins: prev.coins - cost,
        skills: {
          ...prev.skills,
          [skillName]: currentVal + 5
        }
      }));
      speak("Kamaal ka training session! Skill upgrade ho gayi!", "Skill successfully upgraded! Your player stats are rising!");
    }
  };

  const handleSaveProfileName = (newName: string) => {
    setCareer(prev => ({ ...prev, playerName: newName }));
  };

  const handleUpdateTeam = (updatedTeam: Team) => {
    setTeams(prev => prev.map(t => t.id === updatedTeam.id ? updatedTeam : t));
    if (playerTeam.id === updatedTeam.id) setPlayerTeam(updatedTeam);
    if (oppTeam.id === updatedTeam.id) setOppTeam(updatedTeam);
  };

  // Reset World Cup tournament states
  const handleResetTournament = () => {
    setTournamentWon(false);
    setScreen('menu');
  };

  return (
    <div className="stadium-bg min-h-screen flex flex-col justify-between text-slate-100 p-4 md:p-6 select-none">
      
      {/* 1. HEADER BRAND & UTILITIES */}
      <header className="flex flex-wrap justify-between items-center gap-4 border-b border-white/10 pb-4 mb-6">
        <div className="flex items-center gap-3">
          <span className="text-3xl animate-bounce">🏏</span>
          <div>
            <h1 className="font-display font-black text-2xl tracking-tighter bg-gradient-to-r from-emerald-400 via-yellow-400 to-teal-400 bg-clip-text text-transparent">
              {t('title')}
            </h1>
            <p className="text-[10px] uppercase font-bold tracking-widest text-slate-400">{t('subtitle')}</p>
          </div>
        </div>

        {/* Action controls */}
        <div className="flex flex-wrap items-center gap-3">
          {/* Sound enable/disable */}
          <button
            onClick={() => setSoundEnabled(!soundEnabled)}
            className="p-2 bg-slate-900 border border-slate-800 rounded-lg text-sm hover:bg-slate-800 transition"
            title="Toggle Sound Effects"
          >
            {soundEnabled ? '🔊 Sound On' : '🔇 Muted'}
          </button>

          {/* Localization language selector */}
          <button
            onClick={() => {
              setLang(prev => prev === 'en' ? 'ur' : 'en');
              speak("Zubaan tabdeel ho chuki hai!", "Language toggled!");
            }}
            className="px-3.5 py-1.5 bg-emerald-700 hover:bg-emerald-600 text-white font-black rounded-lg text-xs tracking-wider transition border border-emerald-400 cursor-pointer shadow-md shadow-emerald-950"
          >
            {t('languageToggle')}
          </button>
          
          {/* Career Coins mini indicator */}
          <div className="bg-slate-950/80 border border-slate-800 px-3 py-1.5 rounded-lg flex items-center gap-1.5 text-xs">
            <span className="text-amber-400">🪙</span>
            <span className="font-bold text-slate-300">{career.coins}</span>
          </div>
        </div>
      </header>

      {/* 2. CORE GAME SCREENS ROUTING */}
      <main className="flex-1">
        <AnimatePresence mode="wait">
          
          {/* SCREEN: MAIN MENU */}
          {screen === 'menu' && (
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              className="max-w-4xl mx-auto py-10 grid grid-cols-1 md:grid-cols-2 gap-8 items-center"
            >
              {/* Left visual banner */}
              <div className="space-y-6">
                <span className="bg-emerald-600/20 text-emerald-400 border border-emerald-500/20 px-3 py-1 rounded text-xs font-bold tracking-wider uppercase">
                  ⭐ Real 3D Gameplay Engine
                </span>
                <h2 className="text-4xl md:text-5xl font-display font-black text-white leading-tight">
                  {lang === 'ur' ? 'سب سے شاندار کرکٹ گیم کا تجربہ کریں' : 'Experience AAA 3D Mobile/Web Cricket Gameplay'}
                </h2>
                <p className="text-slate-400 text-sm leading-relaxed">
                  Join Babar A., Shaheen A. and top players. Customise squads, upgrade career attributes, request DRS, and listen to authentic Pakistani television radio-broadcast style commentary.
                </p>
                <div className="flex gap-3 text-xs font-bold">
                  <div className="bg-slate-900 border border-slate-800 px-3 py-2 rounded-xl">✓ 15-Player Squads</div>
                  <div className="bg-slate-900 border border-slate-800 px-3 py-2 rounded-xl">✓ DRS System</div>
                  <div className="bg-slate-900 border border-slate-800 px-3 py-2 rounded-xl">✓ Urdu Sound Engine</div>
                </div>
              </div>

              {/* Right Game Mode Selection Buttons */}
              <div className="bg-slate-900/60 backdrop-blur border border-slate-800 p-6 rounded-2xl space-y-4 shadow-2xl">
                <h3 className="text-xs uppercase font-black tracking-widest text-slate-400 mb-2">Game Modes</h3>
                
                <button
                  onClick={() => {
                    setIsTournamentMatch(false);
                    setScreen('setup');
                  }}
                  className="w-full flex items-center justify-between p-4 bg-gradient-to-r from-emerald-600 to-teal-700 hover:from-emerald-500 hover:to-teal-600 text-white rounded-xl border border-emerald-400 transition transform hover:-translate-y-0.5 active:translate-y-0 cursor-pointer shadow-lg shadow-emerald-950/50"
                >
                  <div className="flex items-center gap-3">
                    <span className="text-2xl">⚔️</span>
                    <div className="text-left">
                      <div className="font-extrabold text-sm uppercase">{t('quickMatch')}</div>
                      <div className="text-[10px] text-emerald-200">PAK vs IND or custom configurations</div>
                    </div>
                  </div>
                  <span className="text-xs font-bold">PLAY ➔</span>
                </button>

                <button
                  onClick={() => {
                    setIsTournamentMatch(true);
                    setScreen('tournament');
                  }}
                  className="w-full flex items-center justify-between p-4 bg-slate-950 border border-slate-800 hover:border-slate-700 hover:bg-slate-900/40 text-slate-100 rounded-xl transition"
                >
                  <div className="flex items-center gap-3">
                    <span className="text-2xl">🏆</span>
                    <div className="text-left">
                      <div className="font-extrabold text-sm uppercase">{t('tournamentMode')}</div>
                      <div className="text-[10px] text-slate-400">T20 Champions Trophy campaign</div>
                    </div>
                  </div>
                  <span className="text-xs font-bold">ENTER ➔</span>
                </button>

                <button
                  onClick={() => setScreen('career')}
                  className="w-full flex items-center justify-between p-4 bg-slate-950 border border-slate-800 hover:border-slate-700 hover:bg-slate-900/40 text-slate-100 rounded-xl transition"
                >
                  <div className="flex items-center gap-3">
                    <span className="text-2xl">🏅</span>
                    <div className="text-left">
                      <div className="font-extrabold text-sm uppercase">{t('careerUpgrade')}</div>
                      <div className="text-[10px] text-slate-400">Upgrade custom player stats & profiles</div>
                    </div>
                  </div>
                  <span className="text-xs font-bold">MANAGE ➔</span>
                </button>

                <button
                  onClick={() => setScreen('customizer')}
                  className="w-full flex items-center justify-between p-4 bg-slate-950 border border-slate-800 hover:border-slate-700 hover:bg-slate-900/40 text-slate-100 rounded-xl transition"
                >
                  <div className="flex items-center gap-3">
                    <span className="text-2xl">🎨</span>
                    <div className="text-left">
                      <div className="font-extrabold text-sm uppercase">{t('squadEditor')}</div>
                      <div className="text-[10px] text-slate-400">Customize player names and kit primary styles</div>
                    </div>
                  </div>
                  <span className="text-xs font-bold">EDIT ➔</span>
                </button>
              </div>
            </motion.div>
          )}

          {/* SCREEN: SETUP MATCH (Quick Match selection) */}
          {screen === 'setup' && (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="max-w-4xl mx-auto bg-slate-900 border border-slate-800 p-6 rounded-2xl shadow-2xl space-y-6"
            >
              <h2 className="text-2xl font-black text-center border-b border-slate-800 pb-3">{t('quickMatch')} Config</h2>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Team A Choice */}
                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">{t('selectYourTeam')}</label>
                  <div className="flex flex-col gap-2">
                    {teams.map(team => (
                      <button
                        key={team.id}
                        onClick={() => setPlayerTeam(team)}
                        className={`flex items-center gap-3 p-3.5 rounded-xl border transition ${playerTeam.id === team.id ? 'bg-emerald-950/40 border-emerald-500/50 font-bold' : 'bg-slate-950 border-slate-850 hover:bg-slate-900'}`}
                      >
                        <span className="text-3xl">{team.flag}</span>
                        <span className="text-sm">{team.name}</span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Team B Opponent Choice */}
                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">{t('selectOpponent')}</label>
                  <div className="flex flex-col gap-2">
                    {teams.filter(t => t.id !== playerTeam.id).map(team => (
                      <button
                        key={team.id}
                        onClick={() => setOppTeam(team)}
                        className={`flex items-center gap-3 p-3.5 rounded-xl border transition ${oppTeam.id === team.id ? 'bg-emerald-950/40 border-emerald-500/50 font-bold' : 'bg-slate-950 border-slate-850 hover:bg-slate-900'}`}
                      >
                        <span className="text-3xl">{team.flag}</span>
                        <span className="text-sm">{team.name}</span>
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Match Length / Stadium / Weather details */}
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4 bg-slate-950 p-4 rounded-xl border border-slate-850 text-xs">
                {/* Overs */}
                <div className="flex flex-col gap-1.5">
                  <span className="font-bold text-slate-500 uppercase">{t('oversLimit')}</span>
                  <div className="flex gap-2">
                    {[2, 5, 10].map(o => (
                      <button
                        key={o}
                        onClick={() => setMatchOversLimit(o)}
                        className={`px-3 py-1.5 rounded-md font-bold ${matchOversLimit === o ? 'bg-emerald-600 text-white' : 'bg-slate-900 text-slate-400'}`}
                      >
                        {o} Overs
                      </button>
                    ))}
                  </div>
                </div>

                {/* Stadium selection */}
                <div className="flex flex-col gap-1.5">
                  <span className="font-bold text-slate-500 uppercase">{t('selectStadium')}</span>
                  <select
                    value={selectedStadiumId}
                    onChange={(e) => setSelectedStadiumId(e.target.value)}
                    className="bg-slate-900 border border-slate-800 p-2 rounded-lg font-bold text-white focus:outline-none"
                  >
                    {STADIUMS.map(s => (
                      <option key={s.id} value={s.id}>{s.name} ({s.location})</option>
                    ))}
                  </select>
                </div>

                {/* Weather select */}
                <div className="flex flex-col gap-1.5">
                  <span className="font-bold text-slate-500 uppercase">{t('weather')}</span>
                  <select
                    value={weatherCondition}
                    onChange={(e) => setWeatherCondition(e.target.value as any)}
                    className="bg-slate-900 border border-slate-800 p-2 rounded-lg font-bold text-white focus:outline-none"
                  >
                    <option value="sunny">Sunny Sunshine ☀️</option>
                    <option value="overcast">Overcast Swing ☁️</option>
                    <option value="rainy">Light Rain 🌧️</option>
                  </select>
                </div>

                {/* Time of play */}
                <div className="flex flex-col gap-1.5">
                  <span className="font-bold text-slate-500 uppercase">{t('timeOfDay')}</span>
                  <select
                    value={timeOfPlay}
                    onChange={(e) => setTimeOfPlay(e.target.value as any)}
                    className="bg-slate-900 border border-slate-800 p-2 rounded-lg font-bold text-white focus:outline-none"
                  >
                    <option value="day">Bright Day Match</option>
                    <option value="evening">Golden Sunset Evening</option>
                    <option value="night">Floodlit Night Match 🏟️</option>
                  </select>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex justify-between items-center gap-4 border-t border-slate-800 pt-4">
                <button
                  onClick={() => setScreen('menu')}
                  className="bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs px-6 py-2.5 rounded-xl border border-slate-700 transition"
                >
                  ◀ Cancel
                </button>
                <button
                  onClick={() => {
                    setTossResult(null);
                    setScreen('toss');
                  }}
                  className="bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold text-xs px-8 py-2.5 rounded-xl tracking-wider border border-emerald-400 transition transform hover:scale-105"
                >
                  ⚔️ Proceed to Toss
                </button>
              </div>
            </motion.div>
          )}

          {/* SCREEN: COIN TOSS REVELRY */}
          {screen === 'toss' && (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="max-w-xl mx-auto bg-slate-900 border border-slate-800 p-6 rounded-2xl shadow-2xl text-center space-y-6"
            >
              <div>
                <span className="text-[10px] uppercase font-bold tracking-widest text-emerald-400">Match Preliminaries</span>
                <h2 className="text-2xl font-black text-white mt-1 uppercase">Coin Toss Ceremony</h2>
              </div>

              <div className="bg-slate-950 p-6 rounded-2xl border border-slate-850 flex flex-col items-center space-y-6">
                {/* Visual coin spinner */}
                <div className={`w-28 h-28 bg-amber-500 rounded-full border-4 border-amber-300 flex items-center justify-center text-4xl font-extrabold text-amber-950 shadow-lg shadow-amber-950/50 ${coinFlipping ? 'animate-spin' : ''}`}>
                  🪙
                </div>

                {tossResult ? (
                  <div className="space-y-3">
                    <h3 className="text-xl font-black text-amber-400 uppercase tracking-wide">Toss Winner</h3>
                    <p className="text-slate-100 font-bold text-sm">
                      {tossResult.winner} {t('winsTheToss')} <span className="text-emerald-400 font-black uppercase text-base">{tossResult.decision}</span> first!
                    </p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    <p className="text-slate-400 text-xs">Choose Heads or Tails to trigger coin flip:</p>
                    <div className="flex gap-4">
                      <button
                        onClick={() => handleTossCoin('heads')}
                        disabled={coinFlipping}
                        className="bg-emerald-600 hover:bg-emerald-500 text-white font-black text-xs px-8 py-2.5 rounded-lg transition"
                      >
                        Heads
                      </button>
                      <button
                        onClick={() => handleTossCoin('tails')}
                        disabled={coinFlipping}
                        className="bg-emerald-600 hover:bg-emerald-500 text-white font-black text-xs px-8 py-2.5 rounded-lg transition"
                      >
                        Tails
                      </button>
                    </div>
                  </div>
                )}
              </div>

              <div className="flex justify-between items-center border-t border-slate-800 pt-4">
                <button
                  onClick={() => setScreen('setup')}
                  className="bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs px-5 py-2 rounded-lg transition"
                >
                  ◀ Adjust Config
                </button>
                {tossResult && (
                  <button
                    onClick={startMatchGameplay}
                    className="bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold text-xs px-8 py-2.5 rounded-lg border border-emerald-400 transition transform hover:scale-105"
                  >
                    🏏 {t('letsPlay')}
                  </button>
                )}
              </div>
            </motion.div>
          )}

          {/* SCREEN: GAMEPLAY ACTIVE FIELD (3D Arena) */}
          {screen === 'gameplay' && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="space-y-6 max-w-7xl mx-auto"
            >
              {/* Top Score Broadcast banner */}
              {matchInnings[currentInningsIndex] && (
                <MatchScoreboard
                  battingTeam={isBatting ? playerTeam : oppTeam}
                  bowlingTeam={isBatting ? oppTeam : playerTeam}
                  innings={matchInnings[currentInningsIndex]}
                  striker={striker}
                  nonStriker={nonStriker}
                  currentBowler={currentBowler}
                  target={matchInnings[currentInningsIndex].target}
                  oversLimit={matchOversLimit}
                  currentInningsIndex={currentInningsIndex}
                />
              )}

              {/* Core 3D Stadium Canvas */}
              <Cricket3DView
                battingTeam={isBatting ? playerTeam : oppTeam}
                bowlingTeam={isBatting ? oppTeam : playerTeam}
                striker={striker}
                nonStriker={nonStriker}
                bowler={currentBowler}
                isPlayerBatting={isBatting}
                weather={weatherCondition}
                timeOfDay={timeOfPlay}
                onBallBowled={handleBallBowled}
                onShotPlayed={handleShotPlayed}
                onRunsScored={(runs) => {}}
                onWicketFall={handleWicketFall}
                currentOverBallsCount={matchInnings[currentInningsIndex]?.ballsThisOver || 0}
              />

              {/* Bottom panels: Live Commentary Radio & Graphs */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Live Urdu Commentary Stream */}
                <div className="lg:col-span-1 bg-slate-900 border border-slate-800 rounded-xl p-4 h-[280px] flex flex-col justify-between">
                  <div className="border-b border-slate-800 pb-2 mb-3">
                    <h3 className="text-xs font-black text-amber-400 uppercase tracking-wider flex items-center gap-1.5">
                      <span className="h-2 w-2 rounded-full bg-red-600 animate-pulse" />
                      📻 {t('commentaryTitle')}
                    </h3>
                    <p className="text-[10px] text-slate-500 font-bold uppercase">{t('commentarySub')}</p>
                  </div>

                  <div className="flex-1 overflow-y-auto pr-2 space-y-4 max-h-[180px]">
                    {commentaryLines.map((line) => (
                      <div key={line.id} className="border-l-2 border-emerald-500 pl-3 space-y-1">
                        <p className="text-sm font-black text-slate-100 tracking-wide font-display" dir="rtl">
                          {line.urdu}
                        </p>
                        <p className="text-[10px] text-slate-400 italic">
                          {line.english}
                        </p>
                      </div>
                    ))}
                    {commentaryLines.length === 0 && (
                      <p className="text-slate-500 text-xs italic text-center py-10">Waiting for first delivery...</p>
                    )}
                  </div>
                </div>

                {/* Performance Analytics Widget */}
                <div className="lg:col-span-2 bg-slate-900 border border-slate-800 rounded-xl p-4 overflow-hidden">
                  <div className="border-b border-slate-800 pb-2 mb-3">
                    <h3 className="text-xs font-black text-teal-400 uppercase tracking-wider">📊 Broadcast Statistical Analytics</h3>
                    <p className="text-[10px] text-slate-500 font-bold uppercase">Wagon wheel, pitch maps, and accumulators</p>
                  </div>
                  
                  <MatchStatsCharts ballsHistory={matchHistory} oversLimit={matchOversLimit} />
                </div>
              </div>
            </motion.div>
          )}

          {/* SCREEN: WORLD CUP TOURNAMENT COMPONENT */}
          {screen === 'tournament' && (
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              className="max-w-4xl mx-auto"
            >
              <TournamentFixtures
                teams={teams}
                onSelectMatch={(oppId) => {
                  const opponent = teams.find(t => t.id === oppId) || teams[1];
                  setOppTeam(opponent);
                  setTossResult(null);
                  setScreen('toss');
                }}
                tournamentWon={tournamentWon}
                onReset={handleResetTournament}
              />
              <button
                onClick={() => setScreen('menu')}
                className="mt-4 bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs px-6 py-2.5 rounded-xl border border-slate-700 transition"
              >
                ◀ {t('backToMenu')}
              </button>
            </motion.div>
          )}

          {/* SCREEN: CAREER PROGRESS & SKILL UPGRADES */}
          {screen === 'career' && (
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              className="max-w-5xl mx-auto"
            >
              <CareerUpgrade
                career={career}
                onUpgradeSkill={handleUpgradeSkill}
                onSaveProfileName={handleSaveProfileName}
              />
              <button
                onClick={() => setScreen('menu')}
                className="mt-4 bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs px-6 py-2.5 rounded-xl border border-slate-700 transition"
              >
                ◀ {t('backToMenu')}
              </button>
            </motion.div>
          )}

          {/* SCREEN: CUSTOMIZER SQUAD AND KIT EDITOR */}
          {screen === 'customizer' && (
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              className="max-w-5xl mx-auto"
            >
              <CustomTeamEditor
                teams={teams}
                onUpdateTeam={handleUpdateTeam}
              />
              <button
                onClick={() => setScreen('menu')}
                className="mt-4 bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs px-6 py-2.5 rounded-xl border border-slate-700 transition"
              >
                ◀ {t('backToMenu')}
              </button>
            </motion.div>
          )}

          {/* SCREEN: MATCH RESULT & TROPHY WIN PANEL */}
          {screen === 'match-over' && (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="max-w-2xl mx-auto bg-slate-900 border-2 border-slate-800 p-6 rounded-2xl shadow-2xl text-center space-y-6"
            >
              <div className="space-y-2">
                <span className="text-5xl">🏆</span>
                <h2 className="text-3xl font-display font-black text-amber-400 uppercase tracking-tight">{t('wellPlayed')}</h2>
                <p className="text-slate-400 text-xs">The presentation ceremony has commenced at Gaddafi Stadium Lahore!</p>
              </div>

              {/* Scorecard Summary Box */}
              <div className="bg-slate-950 border border-slate-850 p-6 rounded-2xl text-center space-y-4">
                <div className="flex justify-around items-center">
                  <div>
                    <span className="text-4xl">{playerTeam.flag}</span>
                    <h4 className="text-xs font-bold text-slate-400 mt-1 uppercase">{playerTeam.name}</h4>
                    <span className="text-xl font-black text-white">{matchInnings[0]?.runs}/{matchInnings[0]?.wickets}</span>
                  </div>
                  <span className="text-slate-600 font-bold text-xs uppercase">Concluded</span>
                  <div>
                    <span className="text-4xl">{oppTeam.flag}</span>
                    <h4 className="text-xs font-bold text-slate-400 mt-1 uppercase">{oppTeam.name}</h4>
                    <span className="text-xl font-black text-white">{matchInnings[1]?.runs}/{matchInnings[1]?.wickets}</span>
                  </div>
                </div>

                <div className="border-t border-slate-850 pt-4 text-xs font-semibold text-emerald-400 flex justify-between items-center px-4">
                  <span>Match completed successfully</span>
                  <span className="text-amber-400 font-black">🪙 +{career.level * 100} Coins Awarded!</span>
                </div>
              </div>

              {/* Action */}
              <div className="flex justify-center">
                <button
                  onClick={() => setScreen('menu')}
                  className="bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold text-xs px-8 py-2.5 rounded-lg border border-emerald-400 transition transform hover:scale-105"
                >
                  ✓ COMPLETE & RETURN MENU
                </button>
              </div>
            </motion.div>
          )}

        </AnimatePresence>
      </main>

      {/* 3. DISMISSAL WALK OVERLAY (BATS MAN RETURNING TO PAVILION) */}
      <AnimatePresence>
        {isWalkingToPavilion && dismissedBatsman && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/95 z-40 flex flex-col justify-center items-center p-6"
          >
            <div className="max-w-md w-full bg-slate-900 border border-slate-800 rounded-2xl p-6 text-center space-y-6 shadow-2xl relative overflow-hidden">
              <div className="absolute -top-12 -left-12 w-28 h-28 bg-red-600/10 rounded-full blur-2xl" />
              <div className="absolute -bottom-12 -right-12 w-28 h-28 bg-emerald-600/10 rounded-full blur-2xl" />

              <span className="text-4xl">🚶🏏</span>
              <div className="space-y-1">
                <span className="text-[10px] uppercase font-bold text-red-500 tracking-widest">Batsman Dismissed</span>
                <h3 className="text-xl font-black text-white uppercase">{dismissedBatsman.name}</h3>
                <p className="text-slate-400 text-xs italic">Walking back to the pavilion dressings...</p>
              </div>

              {/* Squad list selection for new batsman */}
              <div className="space-y-3 pt-3">
                <label className="text-[10px] font-black uppercase text-slate-400 tracking-wider block text-left">
                  Select Next Batsman to enter Crease:
                </label>
                
                <div className="grid grid-cols-1 gap-2 max-h-[180px] overflow-y-auto pr-1">
                  {(isBatting ? playerTeam : oppTeam).players
                    .filter(p => p.id !== striker.id && p.id !== nonStriker.id && !matchInnings[currentInningsIndex]?.batsmanScores[p.id]?.out)
                    .slice(0, 6)
                    .map(player => (
                      <button
                        key={player.id}
                        onClick={() => selectNextBatsman(player)}
                        className="w-full flex justify-between items-center bg-slate-950 hover:bg-slate-850 p-2.5 rounded-lg border border-slate-850 text-left transition"
                      >
                        <span className="text-xs font-bold text-white">{player.name}</span>
                        <span className="text-[10px] uppercase font-bold text-slate-500">{player.role}</span>
                      </button>
                    ))}
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 4. DRS REVIEW FULL SCREEN REPLAY */}
      {drsReview && (
        <DrsReviewSystem
          onClose={(decision) => {
            if (decision === 'OUT') {
              triggerDismissalWalk();
            }
            setDrsReview(null);
          }}
          batsmanName={drsReview.batsman.name}
          bowlerName={drsReview.bowler.name}
          isLbw={drsReview.isLbw}
        />
      )}

    </div>
  );
}
