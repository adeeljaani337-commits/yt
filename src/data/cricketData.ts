/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Team, Player, Stadium, UserCareer } from '../types';

// Authentic but trademark-safe player lists
export const DEFAULT_TEAMS: Team[] = [
  {
    id: 'PAK',
    name: 'Pakistan',
    shortName: 'PAK',
    flag: '🇵🇰',
    kitPrimaryColor: '#005e3a',
    kitSecondaryColor: '#cfa23e',
    rating: 88,
    players: [
      { id: 'pak_1', name: 'Babar A.', role: 'Batsman', battingHand: 'Right-Hand', bowlingStyle: 'Off-Spin', ratingBatting: 96, ratingBowling: 40, fitness: 92, portrait: '🇵🇰🏏', strengths: ['Cover Drive', 'Flick Shot'], weaknesses: ['Short Ball'] },
      { id: 'pak_2', name: 'M. Rizwan', role: 'WicketKeeper', battingHand: 'Right-Hand', bowlingStyle: 'Off-Spin', ratingBatting: 91, ratingBowling: 30, fitness: 98, portrait: '🧤🇵🇰', strengths: ['Sweep', 'Pull Shot'], weaknesses: ['Outswingers'] },
      { id: 'pak_3', name: 'Fakhar Z.', role: 'Batsman', battingHand: 'Left-Hand', bowlingStyle: 'Off-Spin', ratingBatting: 87, ratingBowling: 35, fitness: 89, portrait: '🏏🇵🇰', strengths: ['Slog Sweep', 'Cut Shot'], weaknesses: ['Inswingers'] },
      { id: 'pak_4', name: 'Saim A.', role: 'Batsman', battingHand: 'Left-Hand', bowlingStyle: 'Off-Spin', ratingBatting: 83, ratingBowling: 55, fitness: 94, portrait: '🏏🇵🇰', strengths: ['No-Look Scoop', 'Lofted Drive'], weaknesses: ['Off-spin'] },
      { id: 'pak_5', name: 'Iftikhar A.', role: 'AllRounder', battingHand: 'Right-Hand', bowlingStyle: 'Off-Spin', ratingBatting: 85, ratingBowling: 78, fitness: 85, portrait: '🧔🇵🇰', strengths: ['Lofted Pull', 'Straight Drive'], weaknesses: ['Leg-spin'] },
      { id: 'pak_6', name: 'Shadab K.', role: 'AllRounder', battingHand: 'Right-Hand', bowlingStyle: 'Leg-Spin', ratingBatting: 82, ratingBowling: 86, fitness: 95, portrait: '🕶️🇵🇰', strengths: ['Sweep', 'Cut Shot'], weaknesses: ['Bouncers'] },
      { id: 'pak_7', name: 'Imad W.', role: 'AllRounder', battingHand: 'Left-Hand', bowlingStyle: 'Off-Spin', ratingBatting: 80, ratingBowling: 84, fitness: 88, portrait: '🏏🇵🇰', strengths: ['Late Cut', 'Straight Drive'], weaknesses: ['Short Pitch'] },
      { id: 'pak_8', name: 'Shaheen A.', role: 'Bowler', battingHand: 'Left-Hand', bowlingStyle: 'Swing', ratingBatting: 68, ratingBowling: 95, fitness: 90, portrait: '🦅🇵🇰', strengths: ['Inswinging Yorker', 'Slower Ball'], weaknesses: ['Off-spin'] },
      { id: 'pak_9', name: 'Naseem S.', role: 'Bowler', battingHand: 'Right-Hand', bowlingStyle: 'Fast', ratingBatting: 62, ratingBowling: 92, fitness: 91, portrait: '🔥🇵🇰', strengths: ['Outswinging Seam', 'Bouncer'], weaknesses: ['Leg-spin'] },
      { id: 'pak_10', name: 'Haris R.', role: 'Bowler', battingHand: 'Right-Hand', bowlingStyle: 'Fast', ratingBatting: 55, ratingBowling: 89, fitness: 93, portrait: '🚀🇵🇰', strengths: ['Express Pace Yorker', 'Slower Cutter'], weaknesses: ['Inswingers'] },
      { id: 'pak_11', name: 'Abrar A.', role: 'Bowler', battingHand: 'Right-Hand', bowlingStyle: 'Leg-Spin', ratingBatting: 45, ratingBowling: 88, fitness: 82, portrait: '🔮🇵🇰', strengths: ['Googly', 'Carrom Ball'], weaknesses: ['Pace'] },
      { id: 'pak_12', name: 'Agha S.', role: 'AllRounder', battingHand: 'Right-Hand', bowlingStyle: 'Off-Spin', ratingBatting: 81, ratingBowling: 75, fitness: 90, portrait: '🇵🇰🏏', strengths: ['Sweep', 'Cover Drive'], weaknesses: ['Outswingers'] },
      { id: 'pak_13', name: 'M. Amir', role: 'Bowler', battingHand: 'Left-Hand', bowlingStyle: 'Swing', ratingBatting: 60, ratingBowling: 88, fitness: 87, portrait: '🇵🇰🏏', strengths: ['Late Swing', 'Yorker'], weaknesses: ['Bouncers'] },
      { id: 'pak_14', name: 'Abbas A.', role: 'Bowler', battingHand: 'Right-Hand', bowlingStyle: 'Swing', ratingBatting: 50, ratingBowling: 80, fitness: 88, portrait: '🇵🇰🏏', strengths: ['Slower Ball', 'Off Cutter'], weaknesses: ['Yorkers'] },
      { id: 'pak_15', name: 'Usman K.', role: 'Batsman', battingHand: 'Right-Hand', bowlingStyle: 'Off-Spin', ratingBatting: 84, ratingBowling: 20, fitness: 90, portrait: '🇵🇰🏏', strengths: ['Pull Shot', 'Slog Sweep'], weaknesses: ['Moving ball'] }
    ]
  },
  {
    id: 'IND',
    name: 'India',
    shortName: 'IND',
    flag: '🇮🇳',
    kitPrimaryColor: '#0f4c81',
    kitSecondaryColor: '#ff9933',
    rating: 94,
    players: [
      { id: 'ind_1', name: 'Virat K.', role: 'Batsman', battingHand: 'Right-Hand', bowlingStyle: 'Swing', ratingBatting: 98, ratingBowling: 45, fitness: 99, portrait: '👑🇮🇳', strengths: ['Cover Drive', 'Flick Shot'], weaknesses: ['Away Swing'] },
      { id: 'ind_2', name: 'Rohit S.', role: 'Batsman', battingHand: 'Right-Hand', bowlingStyle: 'Off-Spin', ratingBatting: 95, ratingBowling: 40, fitness: 85, portrait: '🏏🇮🇳', strengths: ['Pull Shot', 'Lofted Sixes'], weaknesses: ['Left-arm Inswing'] },
      { id: 'ind_3', name: 'Yashasvi J.', role: 'Batsman', battingHand: 'Left-Hand', bowlingStyle: 'Off-Spin', ratingBatting: 88, ratingBowling: 30, fitness: 94, portrait: '🇮🇳🏏', strengths: ['Cover Drive', 'Pull Shot'], weaknesses: ['Off-spin'] },
      { id: 'ind_4', name: 'Suryakumar Y.', role: 'Batsman', battingHand: 'Right-Hand', bowlingStyle: 'Off-Spin', ratingBatting: 92, ratingBowling: 25, fitness: 92, portrait: '🎯🇮🇳', strengths: ['360 Scoop', 'Sweep Shot'], weaknesses: ['Slower Yorker'] },
      { id: 'ind_5', name: 'Rishabh P.', role: 'WicketKeeper', battingHand: 'Left-Hand', bowlingStyle: 'Off-Spin', ratingBatting: 89, ratingBowling: 20, fitness: 88, portrait: '🧤🇮🇳', strengths: ['One-Hand Six', 'Reverse Sweep'], weaknesses: ['Outswingers'] },
      { id: 'ind_6', name: 'Hardik P.', role: 'AllRounder', battingHand: 'Right-Hand', bowlingStyle: 'Fast', ratingBatting: 88, ratingBowling: 85, fitness: 90, portrait: '⚡🇮🇳', strengths: ['Power Lofted Drive', 'Bouncer'], weaknesses: ['Off-spin'] },
      { id: 'ind_7', name: 'Ravindra J.', role: 'AllRounder', battingHand: 'Left-Hand', bowlingStyle: 'Off-Spin', ratingBatting: 84, ratingBowling: 89, fitness: 97, portrait: '⚔️🇮🇳', strengths: ['Square Cut', 'Straight Six'], weaknesses: ['Bounce'] },
      { id: 'ind_8', name: 'Axar P.', role: 'AllRounder', battingHand: 'Left-Hand', bowlingStyle: 'Off-Spin', ratingBatting: 81, ratingBowling: 86, fitness: 93, portrait: '🇮🇳🏏', strengths: ['Defensive block', 'Slog'], weaknesses: ['Bouncers'] },
      { id: 'ind_9', name: 'Jasprit B.', role: 'Bowler', battingHand: 'Right-Hand', bowlingStyle: 'Fast', ratingBatting: 50, ratingBowling: 98, fitness: 94, portrait: '🎯🇮🇳', strengths: ['Lethal Yorker', 'Slower Offcutter'], weaknesses: ['Spin'] },
      { id: 'ind_10', name: 'Kuldeep Y.', role: 'Bowler', battingHand: 'Left-Hand', bowlingStyle: 'Leg-Spin', ratingBatting: 52, ratingBowling: 91, fitness: 86, portrait: '🔮🇮🇳', strengths: ['Wrong-un', 'Flipper'], weaknesses: ['Express Pace'] },
      { id: 'ind_11', name: 'Arshdeep S.', role: 'Bowler', battingHand: 'Left-Hand', bowlingStyle: 'Swing', ratingBatting: 45, ratingBowling: 87, fitness: 91, portrait: '🇮🇳🏏', strengths: ['Inswinging Yorker', 'Slower ball'], weaknesses: ['Spin'] },
      { id: 'ind_12', name: 'Shubman G.', role: 'Batsman', battingHand: 'Right-Hand', bowlingStyle: 'Off-Spin', ratingBatting: 89, ratingBowling: 20, fitness: 93, portrait: '🇮🇳🏏', strengths: ['Flick', 'Cover Drive'], weaknesses: ['Offcutter'] },
      { id: 'ind_13', name: 'Sanju S.', role: 'WicketKeeper', battingHand: 'Right-Hand', bowlingStyle: 'Off-Spin', ratingBatting: 85, ratingBowling: 15, fitness: 90, portrait: '🇮🇳🏏', strengths: ['Lofted Straight', 'Pull'], weaknesses: ['Away Swing'] },
      { id: 'ind_14', name: 'Siraj M.', role: 'Bowler', battingHand: 'Right-Hand', bowlingStyle: 'Fast', ratingBatting: 40, ratingBowling: 86, fitness: 90, portrait: '🇮🇳🏏', strengths: ['Outswinging Seam', 'Wobble Seam'], weaknesses: ['Short pitch'] },
      { id: 'ind_15', name: 'Rinku S.', role: 'Batsman', battingHand: 'Left-Hand', bowlingStyle: 'Off-Spin', ratingBatting: 86, ratingBowling: 30, fitness: 93, portrait: '🇮🇳🏏', strengths: ['Finishing Power', 'Slog Sweep'], weaknesses: ['Bouncers'] }
    ]
  },
  {
    id: 'AUS',
    name: 'Australia',
    shortName: 'AUS',
    flag: '🇦🇺',
    kitPrimaryColor: '#ecd32a',
    kitSecondaryColor: '#1d4834',
    rating: 92,
    players: [
      { id: 'aus_1', name: 'Travis H.', role: 'Batsman', battingHand: 'Left-Hand', bowlingStyle: 'Off-Spin', ratingBatting: 93, ratingBowling: 68, fitness: 92, portrait: '🦘🇦🇺', strengths: ['Lofted Cut', 'Pull Shot'], weaknesses: ['Slow Spin'] },
      { id: 'aus_2', name: 'Mitchell M.', role: 'AllRounder', battingHand: 'Right-Hand', bowlingStyle: 'Fast', ratingBatting: 88, ratingBowling: 82, fitness: 90, portrait: '🏏🇦🇺', strengths: ['Power Drives', 'Bouncer'], weaknesses: ['Inswingers'] },
      { id: 'aus_3', name: 'Steve S.', role: 'Batsman', battingHand: 'Right-Hand', bowlingStyle: 'Leg-Spin', ratingBatting: 94, ratingBowling: 55, fitness: 95, portrait: '🇦🇺🏏', strengths: ['Whip Shot', 'Late Cut'], weaknesses: ['Left-arm Spin'] },
      { id: 'aus_4', name: 'Glenn M.', role: 'AllRounder', battingHand: 'Right-Hand', bowlingStyle: 'Off-Spin', ratingBatting: 91, ratingBowling: 80, fitness: 93, portrait: '⚡🇦🇺', strengths: ['Reverse Sweep', 'Switch Hit'], weaknesses: ['Leg-spin Yorker'] },
      { id: 'aus_5', name: 'Marcus S.', role: 'AllRounder', battingHand: 'Right-Hand', bowlingStyle: 'Fast', ratingBatting: 85, ratingBowling: 81, fitness: 94, portrait: '🇦🇺🏏', strengths: ['Straight Drive', 'Bouncer'], weaknesses: ['Slow Spin'] },
      { id: 'aus_6', name: 'Josh I.', role: 'WicketKeeper', battingHand: 'Right-Hand', bowlingStyle: 'Off-Spin', ratingBatting: 82, ratingBowling: 10, fitness: 92, portrait: '🧤🇦🇺', strengths: ['Sweep', 'Reverse Sweep'], weaknesses: ['Express Pace'] },
      { id: 'aus_7', name: 'Tim D.', role: 'Batsman', battingHand: 'Right-Hand', bowlingStyle: 'Off-Spin', ratingBatting: 84, ratingBowling: 20, fitness: 91, portrait: '🇦🇺🏏', strengths: ['Lofted Long On', 'Flick'], weaknesses: ['Leg-spin'] },
      { id: 'aus_8', name: 'Pat C.', role: 'Bowler', battingHand: 'Right-Hand', bowlingStyle: 'Fast', ratingBatting: 78, ratingBowling: 94, fitness: 96, portrait: '🏆🇦🇺', strengths: ['Consistent Seam', 'Bouncer'], weaknesses: ['Wrong-un'] },
      { id: 'aus_9', name: 'Mitchell S.', role: 'Bowler', battingHand: 'Left-Hand', bowlingStyle: 'Swing', ratingBatting: 65, ratingBowling: 93, fitness: 94, portrait: '🚀🇦🇺', strengths: ['Late Inswinging Yorker', 'Bouncer'], weaknesses: ['Spin'] },
      { id: 'aus_10', name: 'Adam Z.', role: 'Bowler', battingHand: 'Right-Hand', bowlingStyle: 'Leg-Spin', ratingBatting: 40, ratingBowling: 91, fitness: 90, portrait: '🔮🇦🇺', strengths: ['Leg Break', 'Slider'], weaknesses: ['Pace'] },
      { id: 'aus_11', name: 'Josh H.', role: 'Bowler', battingHand: 'Right-Hand', bowlingStyle: 'Swing', ratingBatting: 42, ratingBowling: 92, fitness: 95, portrait: '🇦🇺🏏', strengths: ['Perfect Length', 'Seam Movement'], weaknesses: ['Spin'] },
      { id: 'aus_12', name: 'Cameron G.', role: 'AllRounder', battingHand: 'Right-Hand', bowlingStyle: 'Fast', ratingBatting: 84, ratingBowling: 80, fitness: 94, portrait: '🇦🇺🏏', strengths: ['Cover Drive', 'Bouncer'], weaknesses: ['Inswinging Yorker'] },
      { id: 'aus_13', name: 'Matthew W.', role: 'WicketKeeper', battingHand: 'Left-Hand', bowlingStyle: 'Off-Spin', ratingBatting: 80, ratingBowling: 10, fitness: 89, portrait: '🇦🇺🏏', strengths: ['Lap Scoop', 'Pull'], weaknesses: ['Slow cutters'] },
      { id: 'aus_14', name: 'Nathan E.', role: 'Bowler', battingHand: 'Right-Hand', bowlingStyle: 'Fast', ratingBatting: 45, ratingBowling: 82, fitness: 90, portrait: '🇦🇺🏏', strengths: ['Back of length', 'Slow Yorker'], weaknesses: ['Drive'] },
      { id: 'aus_15', name: 'Ashton A.', role: 'AllRounder', battingHand: 'Left-Hand', bowlingStyle: 'Off-Spin', ratingBatting: 75, ratingBowling: 81, fitness: 91, portrait: '🇦🇺🏏', strengths: ['Straight Drive', 'Arm Ball'], weaknesses: ['Short Pitch'] }
    ]
  },
  {
    id: 'ENG',
    name: 'England',
    shortName: 'ENG',
    flag: '🏴󠁧󠁢󠁥󠁮󠁧󠁿',
    kitPrimaryColor: '#0a1d37',
    kitSecondaryColor: '#e62427',
    rating: 90,
    players: [
      { id: 'eng_1', name: 'Jos B.', role: 'WicketKeeper', battingHand: 'Right-Hand', bowlingStyle: 'Off-Spin', ratingBatting: 94, ratingBowling: 15, fitness: 94, portrait: '🦁🏴󠁧󠁢󠁥󠁮󠁧󠁿', strengths: ['Reverse Scoop', 'Lofted Cover Drive'], weaknesses: ['Moving Seam'] },
      { id: 'eng_2', name: 'Phil S.', role: 'Batsman', battingHand: 'Right-Hand', bowlingStyle: 'Off-Spin', ratingBatting: 88, ratingBowling: 20, fitness: 93, portrait: '🏴󠁧󠁢󠁥󠁮󠁧󠁿🏏', strengths: ['Square Cut', 'Pull Shot'], weaknesses: ['Away Swing'] },
      { id: 'eng_3', name: 'Harry B.', role: 'Batsman', battingHand: 'Right-Hand', bowlingStyle: 'Off-Spin', ratingBatting: 90, ratingBowling: 30, fitness: 91, portrait: '🏴󠁧󠁢󠁥󠁮󠁧󠁿🏏', strengths: ['Slog Sweep', 'Straight Drive'], weaknesses: ['Inswinging Yorker'] },
      { id: 'eng_4', name: 'Liam L.', role: 'AllRounder', battingHand: 'Right-Hand', bowlingStyle: 'Leg-Spin', ratingBatting: 86, ratingBowling: 78, fitness: 92, portrait: '💣🏴󠁧󠁢󠁥󠁮󠁧󠁿', strengths: ['100m Sixes', 'Leg-break'], weaknesses: ['Googly'] },
      { id: 'eng_5', name: 'Moeen A.', role: 'AllRounder', battingHand: 'Left-Hand', bowlingStyle: 'Off-Spin', ratingBatting: 82, ratingBowling: 81, fitness: 88, portrait: '🧔🏴󠁧󠁢󠁥󠁮󠁧󠁿', strengths: ['Slog Sweep', 'Lofted Drive'], weaknesses: ['Bouncers'] },
      { id: 'eng_6', name: 'Sam C.', role: 'AllRounder', battingHand: 'Left-Hand', bowlingStyle: 'Swing', ratingBatting: 80, ratingBowling: 84, fitness: 95, portrait: '🏴󠁧󠁢󠁥󠁮󠁧󠁿🏏', strengths: ['Cutter', 'Back-foot Pull'], weaknesses: ['Yorker'] },
      { id: 'eng_7', name: 'Will J.', role: 'AllRounder', battingHand: 'Right-Hand', bowlingStyle: 'Off-Spin', ratingBatting: 83, ratingBowling: 70, fitness: 93, portrait: '🏴󠁧󠁢󠁥󠁮󠁧󠁿🏏', strengths: ['Lofted Cover Drive', 'Flick'], weaknesses: ['Leg-spin'] },
      { id: 'eng_8', name: 'Adil R.', role: 'Bowler', battingHand: 'Right-Hand', bowlingStyle: 'Leg-Spin', ratingBatting: 50, ratingBowling: 90, fitness: 86, portrait: '🔮🏴󠁧󠁢󠁥󠁮󠁧󠁿', strengths: ['Wrong-un', 'Flipper'], weaknesses: ['Fast Pace'] },
      { id: 'eng_9', name: 'Jofra A.', role: 'Bowler', battingHand: 'Right-Hand', bowlingStyle: 'Fast', ratingBatting: 60, ratingBowling: 92, fitness: 85, portrait: '⚡🏴󠁧󠁢󠁥󠁮󠁧󠁿', strengths: ['150km Bouncer', 'Slower Yorker'], weaknesses: ['Spin'] },
      { id: 'eng_10', name: 'Mark W.', role: 'Bowler', battingHand: 'Right-Hand', bowlingStyle: 'Fast', ratingBatting: 45, ratingBowling: 89, fitness: 88, portrait: '🚀🏴󠁧󠁢󠁥󠁮󠁧󠁿', strengths: ['Pure Pace', 'Skidding Yorker'], weaknesses: ['Swing'] },
      { id: 'eng_11', name: 'Reece T.', role: 'Bowler', battingHand: 'Right-Hand', bowlingStyle: 'Swing', ratingBatting: 40, ratingBowling: 85, fitness: 84, portrait: '🏴󠁧󠁢󠁥󠁮󠁧󠁿🏏', strengths: ['Angle Across', 'Inswing'], weaknesses: ['Yorker'] },
      { id: 'eng_12', name: 'Jonny B.', role: 'Batsman', battingHand: 'Right-Hand', bowlingStyle: 'Off-Spin', ratingBatting: 87, ratingBowling: 10, fitness: 89, portrait: '🏴󠁧󠁢󠁥󠁮󠁧󠁿🏏', strengths: ['Pull', 'Square Cut'], weaknesses: ['Outswinging Yorker'] },
      { id: 'eng_13', name: 'Ben D.', role: 'Batsman', battingHand: 'Left-Hand', bowlingStyle: 'Off-Spin', ratingBatting: 84, ratingBowling: 10, fitness: 90, portrait: '🏴󠁧󠁢󠁥󠁮󠁧󠁿🏏', strengths: ['Sweep', 'Reverse Sweep'], weaknesses: ['Left Arm Fast'] },
      { id: 'eng_14', name: 'Chris W.', role: 'AllRounder', battingHand: 'Right-Hand', bowlingStyle: 'Swing', ratingBatting: 77, ratingBowling: 83, fitness: 91, portrait: '🏴󠁧󠁢󠁥󠁮󠁧󠁿🏏', strengths: ['Outswing', 'Straight Drive'], weaknesses: ['Short Pitch'] },
      { id: 'eng_15', name: 'Tom H.', role: 'Bowler', battingHand: 'Right-Hand', bowlingStyle: 'Leg-Spin', ratingBatting: 42, ratingBowling: 80, fitness: 92, portrait: '🏴󠁧󠁢󠁥󠁮󠁧󠁿🏏', strengths: ['Spin', 'Flipper'], weaknesses: ['Cover drive'] }
    ]
  }
];

export const STADIUMS: Stadium[] = [
  {
    id: 'lahore',
    name: 'Gaddafi Fortress Arena',
    location: 'Lahore, Pakistan',
    pitchType: 'flat',
    swingBonus: 0.3,
    spinBonus: 0.6,
    bounceBonus: 0.4,
    capacity: '27,000',
    image: '🏟️🇵🇰',
    unlockCost: 0,
    isUnlocked: true
  },
  {
    id: 'karachi',
    name: 'National Sea Breeze Oval',
    location: 'Karachi, Pakistan',
    pitchType: 'dusty',
    swingBonus: 0.4,
    spinBonus: 0.8,
    bounceBonus: 0.3,
    capacity: '34,000',
    image: '🏟️🇵🇰🌊',
    unlockCost: 500,
    isUnlocked: true
  },
  {
    id: 'lords',
    name: 'The Cathedral of Cricket',
    location: 'London, England',
    pitchType: 'green',
    swingBonus: 0.9,
    spinBonus: 0.3,
    bounceBonus: 0.6,
    capacity: '31,100',
    image: '🏟️🏴󠁧󠁢󠁥󠁮󠁧󠁿',
    unlockCost: 1500,
    isUnlocked: false
  },
  {
    id: 'melbourne',
    name: 'Colosseum Coliseum (MCG)',
    location: 'Melbourne, Australia',
    pitchType: 'bouncy',
    swingBonus: 0.5,
    spinBonus: 0.4,
    bounceBonus: 0.9,
    capacity: '100,024',
    image: '🏟️🇦🇺',
    unlockCost: 3000,
    isUnlocked: false
  },
  {
    id: 'dubai',
    name: 'Desert Ring of Fire',
    location: 'Dubai, UAE',
    pitchType: 'flat',
    swingBonus: 0.2,
    spinBonus: 0.7,
    bounceBonus: 0.5,
    capacity: '25,000',
    image: '🏟️🇦🇪🔥',
    unlockCost: 1000,
    isUnlocked: false
  }
];

export const INITIAL_CAREER: UserCareer = {
  playerName: 'Adeel Khan',
  role: 'Batsman',
  coins: 500,
  level: 1,
  experience: 0,
  stats: {
    matches: 0,
    runs: 0,
    wickets: 0,
    highestScore: 0,
    fifties: 0,
    hundreds: 0,
    trophies: 0
  },
  skills: {
    power: 70,
    timing: 72,
    control: 68,
    fitness: 80
  },
  unlockedStadiums: ['lahore', 'karachi'],
  unlockedKits: ['PAK', 'IND', 'AUS', 'ENG'],
  achievements: []
};

export const ACHIEVEMENTS = [
  { id: 'first_match', name: 'First Milestone', desc: 'Complete your first ever match', coins: 100 },
  { id: 'six_sixes', name: 'Six Machine', desc: 'Hit a massive six of 100m+ distance', coins: 250 },
  { id: 'century', name: 'Centurion Pride', desc: 'Score a century (100 runs) in any match', coins: 500 },
  { id: 'hat_trick', name: 'Hattrick Hero', desc: 'Take 3 wickets in 3 consecutive balls', coins: 500 },
  { id: 'world_cup', name: 'Champion of World', desc: 'Win the World Cup tournament mode', coins: 1000 },
  { id: 'max_skills', name: 'Ultimate Athlete', desc: 'Upgrade any skill to level 100', coins: 300 }
];
