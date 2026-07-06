/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type PlayerRole = 'Batsman' | 'Bowler' | 'AllRounder' | 'WicketKeeper';
export type BattingHand = 'Right-Hand' | 'Left-Hand';
export type BowlingStyle = 'Fast' | 'Swing' | 'Off-Spin' | 'Leg-Spin';

export interface PlayerStats {
  matches: number;
  runs: number;
  average: number;
  strikeRate: number;
  wickets: number;
  economy: number;
  bestBowling: string;
}

export interface Player {
  id: string;
  name: string;
  role: PlayerRole;
  battingHand: BattingHand;
  bowlingStyle: BowlingStyle;
  ratingBatting: number; // 50 - 99
  ratingBowling: number; // 50 - 99
  fitness: number; // 0 - 100
  portrait: string; // Base64 or Emoji or Icon name
  strengths: string[];
  weaknesses: string[];
}

export interface Team {
  id: string;
  name: string;
  shortName: string;
  flag: string; // Emoji flag or code
  kitPrimaryColor: string; // CSS color
  kitSecondaryColor: string; // CSS color
  rating: number; // Overall rating
  players: Player[];
  isCustom?: boolean;
}

export type ExtraType = 'wide' | 'noball' | 'bye' | 'legbye' | null;
export type DismissalType = 'bowled' | 'caught' | 'lbw' | 'runout' | 'stumped' | 'hitwicket' | null;

export interface BallRecord {
  ballNum: number; // e.g. 1 to 6
  overNum: number; // e.g. 0, 1, 2...
  batsmanId: string;
  bowlerId: string;
  runs: number; // runs off bat
  extras: number; // extras runs
  extraType: ExtraType;
  isWicket: boolean;
  wicketType: DismissalType;
  dismissedPlayerId?: string;
  shotAngle?: number; // 0 to 360 degrees for Wagon Wheel
  shotDistance?: number; // meters
  pitchX?: number; // relative to pitch grid for pitch map (-1 to 1)
  pitchY?: number; // relative to pitch length (0 to 1)
  isBoundary?: boolean;
}

export interface Partnership {
  batsman1Id: string;
  batsman2Id: string;
  runs: number;
  balls: number;
}

export interface CommentaryLine {
  id: string;
  urdu: string;
  english: string;
  audioKey?: string;
}

export interface Innings {
  battingTeamId: string;
  bowlingTeamId: string;
  runs: number;
  wickets: number;
  overs: number; // total legal overs bowled
  ballsThisOver: number; // current over balls (0-5)
  target?: number;
  ballsHistory: BallRecord[];
  batsmanScores: {
    [playerId: string]: {
      runs: number;
      balls: number;
      fours: number;
      sixes: number;
      out: boolean;
      dismissalText?: string;
    }
  };
  bowlerStats: {
    [playerId: string]: {
      overs: number;
      balls: number;
      maidens: number;
      runs: number;
      wickets: number;
    }
  };
}

export type WeatherType = 'sunny' | 'overcast' | 'rainy';
export type TimeOfDay = 'day' | 'evening' | 'night';

export interface Stadium {
  id: string;
  name: string;
  location: string;
  pitchType: 'flat' | 'dusty' | 'green' | 'bouncy';
  swingBonus: number; // 0 to 1
  spinBonus: number; // 0 to 1
  bounceBonus: number; // 0 to 1
  capacity: string;
  image: string;
  unlockCost: number;
  isUnlocked: boolean;
}

export interface MatchState {
  matchId: string;
  gameMode: 'Quick' | 'T20WorldCup' | 'ODI' | 'Test' | 'Practice';
  stadiumId: string;
  weather: WeatherType;
  timeOfDay: TimeOfDay;
  oversLimit: number;
  
  team1: Team;
  team2: Team;
  tossWinnerId: string;
  tossDecision: 'bat' | 'bowl';
  
  innings: Innings[]; // [0] = first innings, [1] = second innings
  currentInningsIndex: number; // 0 or 1
  
  strikerId: string;
  nonStrikerId: string;
  currentBowlerId: string;
  
  isFreeHit: boolean;
  isRainInterrupted: boolean;
  dlsTargetReduction?: number;
  isOver: boolean; // Is the current over finished?
  isMatchFinished: boolean;
  winnerId: string | null;
  isSuperOver: boolean;
}

export interface UserCareer {
  playerName: string;
  role: PlayerRole;
  coins: number;
  level: number;
  experience: number;
  stats: {
    matches: number;
    runs: number;
    wickets: number;
    highestScore: number;
    fifties: number;
    hundreds: number;
    trophies: number;
  };
  skills: {
    power: number; // 50-100
    timing: number; // 50-100
    control: number; // 50-100
    fitness: number; // 50-100
  };
  unlockedStadiums: string[];
  unlockedKits: string[];
  achievements: string[];
}

export interface DRSReview {
  reviewBy: 'batting' | 'bowling';
  decision: 'OUT' | 'NOT OUT' | 'UMPIRE CALL';
  ultraEdgeSpike: boolean;
  pitching: 'inline' | 'outside-off' | 'outside-leg';
  impact: 'inline' | 'outside' | 'no-impact';
  wickets: 'hitting' | 'missing' | 'clipping';
  step: 'intro' | 'ultraedge' | 'balltrack' | 'decision';
}
