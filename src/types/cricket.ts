export type DismissalType =
  | 'bowled'
  | 'caught'
  | 'lbw'
  | 'run_out'
  | 'stumped'
  | 'hit_wicket'
  | 'retired_hurt'
  | 'timed_out'
  | 'obstructing_the_field';

export interface Dismissal {
  type: DismissalType;
  bowlerId?: string;
  bowlerName?: string;
  fielderId?: string;
  fielderName?: string;
  outBatsmanId: string;
  outBatsmanName: string;
  description: string;
}

export interface Player {
  id: string;
  name: string;
  isCaptain?: boolean;
  isWicketKeeper?: boolean;
}

export interface Team {
  id: string;
  name: string;
  shortName: string;
  color?: string;
  players: Player[];
}

export type ExtraType = 'none' | 'wide' | 'no_ball' | 'bye' | 'leg_bye' | 'penalty';

export interface BallEvent {
  id: string;
  ballNumberOverall: number;
  inningsNumber: 1 | 2;
  overNumber: number; // 0-indexed: 0 means 1st over
  ballInOver: number; // 1-indexed legal ball count (1 to 6)
  strikerId: string;
  strikerName: string;
  nonStrikerId: string;
  nonStrikerName: string;
  bowlerId: string;
  bowlerName: string;
  batsmanRuns: number; // runs off the bat
  extraRuns: number; // extra runs awarded
  extraType: ExtraType;
  isLegalDelivery: boolean; // false for wide, false for no ball
  totalBallRuns: number; // batsmanRuns + extraRuns
  isWicket: boolean;
  wicketDetails?: Dismissal;
  isBoundaryFour: boolean;
  isBoundarySix: boolean;
  incomingBatsmanId?: string;
  isFreeHit: boolean;
  strikeChanged: boolean;
  timestamp: number;
  commentary: string;
}

export interface BatsmanInnings {
  playerId: string;
  name: string;
  runs: number;
  balls: number;
  fours: number;
  sixes: number;
  strikeRate: number;
  isNotOut: boolean;
  battingOrder: number;
  dismissal?: Dismissal;
}

export interface BowlerInnings {
  playerId: string;
  name: string;
  overs: number; // complete overs
  ballsThisOver: number; // partial balls in active over (0-5)
  displayOvers: string; // e.g. "3.4"
  maidens: number;
  runsConceded: number;
  wickets: number;
  wides: number;
  noBalls: number;
  economy: number;
}

export interface FallOfWicket {
  wicketNumber: number;
  teamRuns: number;
  overs: string;
  batsmanName: string;
  partnershipRuns: number;
}

export interface OverSummary {
  overNumber: number;
  bowlerName: string;
  runsConceded: number;
  wickets: number;
  balls: BallEvent[];
}

export interface Innings {
  inningsNumber: 1 | 2;
  battingTeamId: string;
  bowlingTeamId: string;
  battingTeamName: string;
  bowlingTeamName: string;
  totalRuns: number;
  totalWickets: number;
  legalBallsBowled: number; // e.g. 17 balls = 2 overs and 5 balls
  oversCompleted: number; // e.g. 2
  ballsInActiveOver: number; // e.g. 5
  displayOvers: string; // e.g. "2.5"
  extras: {
    wides: number;
    noBalls: number;
    byes: number;
    legByes: number;
    penalty: number;
    total: number;
  };
  batsmen: Record<string, BatsmanInnings>;
  currentStrikerId: string | null;
  currentNonStrikerId: string | null;
  bowlers: Record<string, BowlerInnings>;
  currentBowlerId: string | null;
  lastBowlerId: string | null; // Bowler who bowled previous over
  balls: BallEvent[];
  fallOfWickets: FallOfWicket[];
  isCompleted: boolean;
  completionReason?: string;
  currentPartnership: {
    runs: number;
    balls: number;
  };
  isNextBallFreeHit: boolean;
}

export interface MatchSettings {
  totalOvers: number;
  maxOversPerBowler: number;
  wideRuns: number;
  noBallRuns: number;
  freeHitOnNoBall: boolean;
  ballsPerOver: number;
}

export interface Toss {
  winnerTeamId: string;
  winnerTeamName: string;
  decision: 'bat' | 'bowl';
}

export interface MatchResult {
  winnerTeamId: string | null;
  winnerTeamName: string | null;
  margin: string;
  summary: string;
  isTie: boolean;
  manOfTheMatch?: {
    playerId: string;
    playerName: string;
    teamName: string;
    reason: string;
  };
}

export interface Match {
  id: string;
  title: string;
  venue: string;
  date: string;
  teamA: Team;
  teamB: Team;
  settings: MatchSettings;
  toss: Toss | null;
  currentInningsNumber: 1 | 2;
  innings1: Innings;
  innings2: Innings | null;
  targetRuns: number | null; // Innings 1 runs + 1
  status: 'setup' | 'toss' | 'openers_selection' | 'in_progress' | 'innings_break' | 'completed';
  result: MatchResult | null;
  createdAt: number;
  updatedAt: number;
}
