import {
  Match,
  Innings,
  Team,
  Player,
  BallEvent,
  ExtraType,
  Dismissal,
  MatchSettings,
  MatchResult,
} from '../types/cricket';

export const DEFAULT_SETTINGS: MatchSettings = {
  totalOvers: 20,
  maxOversPerBowler: 4,
  wideRuns: 1,
  noBallRuns: 1,
  freeHitOnNoBall: true,
  ballsPerOver: 6,
};

export const PRESET_TEAMS: { teamA: Team; teamB: Team }[] = [
  {
    teamA: {
      id: 'team_india',
      name: 'India',
      shortName: 'IND',
      players: [
        { id: 'ind_1', name: 'Rohit Sharma (C)', isCaptain: true },
        { id: 'ind_2', name: 'Yashasvi Jaiswal' },
        { id: 'ind_3', name: 'Virat Kohli' },
        { id: 'ind_4', name: 'Suryakumar Yadav' },
        { id: 'ind_5', name: 'Rishabh Pant (WK)', isWicketKeeper: true },
        { id: 'ind_6', name: 'Hardik Pandya' },
        { id: 'ind_7', name: 'Ravindra Jadeja' },
        { id: 'ind_8', name: 'Axar Patel' },
        { id: 'ind_9', name: 'Kuldeep Yadav' },
        { id: 'ind_10', name: 'Jasprit Bumrah' },
        { id: 'ind_11', name: 'Arshdeep Singh' },
      ],
    },
    teamB: {
      id: 'team_aus',
      name: 'Australia',
      shortName: 'AUS',
      players: [
        { id: 'aus_1', name: 'Travis Head' },
        { id: 'aus_2', name: 'David Warner' },
        { id: 'aus_3', name: 'Mitchell Marsh (C)', isCaptain: true },
        { id: 'aus_4', name: 'Glenn Maxwell' },
        { id: 'aus_5', name: 'Marcus Stoinis' },
        { id: 'aus_6', name: 'Tim David' },
        { id: 'aus_7', name: 'Matthew Wade (WK)', isWicketKeeper: true },
        { id: 'aus_8', name: 'Pat Cummins' },
        { id: 'aus_9', name: 'Mitchell Starc' },
        { id: 'aus_10', name: 'Adam Zampa' },
        { id: 'aus_11', name: 'Josh Hazlewood' },
      ],
    },
  },
  {
    teamA: {
      id: 'team_red_lions',
      name: 'Royal Strikers',
      shortName: 'RS',
      players: [
        { id: 'rs_1', name: 'Alex Hunter (C)', isCaptain: true },
        { id: 'rs_2', name: 'Liam Davies' },
        { id: 'rs_3', name: 'Sam Thorne' },
        { id: 'rs_4', name: 'Ben Walker (WK)', isWicketKeeper: true },
        { id: 'rs_5', name: 'Harry Brooks' },
        { id: 'rs_6', name: 'Oliver Stone' },
        { id: 'rs_7', name: 'Jack Miller' },
        { id: 'rs_8', name: 'Ethan Clark' },
        { id: 'rs_9', name: 'Noah Wright' },
        { id: 'rs_10', name: 'Lucas Scott' },
        { id: 'rs_11', name: 'Mason Evans' },
      ],
    },
    teamB: {
      id: 'team_blue_hawks',
      name: 'Blue Hawks',
      shortName: 'BH',
      players: [
        { id: 'bh_1', name: 'Aaron Finch' },
        { id: 'bh_2', name: 'Daniel Bell' },
        { id: 'bh_3', name: 'Chris Morris (C)', isCaptain: true },
        { id: 'bh_4', name: 'Jordan Cox (WK)', isWicketKeeper: true },
        { id: 'bh_5', name: 'George Linde' },
        { id: 'bh_6', name: 'Tom Curran' },
        { id: 'bh_7', name: 'Reece Topley' },
        { id: 'bh_8', name: 'Mark Wood' },
        { id: 'bh_9', name: 'Adil Rashid' },
        { id: 'bh_10', name: 'Craig Overton' },
        { id: 'bh_11', name: 'Richard Gleeson' },
      ],
    },
  },
];

export function createEmptyInnings(
  inningsNumber: 1 | 2,
  battingTeam: Team,
  bowlingTeam: Team
): Innings {
  return {
    inningsNumber,
    battingTeamId: battingTeam.id,
    bowlingTeamId: bowlingTeam.id,
    battingTeamName: battingTeam.name,
    bowlingTeamName: bowlingTeam.name,
    totalRuns: 0,
    totalWickets: 0,
    legalBallsBowled: 0,
    oversCompleted: 0,
    ballsInActiveOver: 0,
    displayOvers: '0.0',
    extras: {
      wides: 0,
      noBalls: 0,
      byes: 0,
      legByes: 0,
      penalty: 0,
      total: 0,
    },
    batsmen: {},
    currentStrikerId: null,
    currentNonStrikerId: null,
    bowlers: {},
    currentBowlerId: null,
    lastBowlerId: null,
    balls: [],
    fallOfWickets: [],
    isCompleted: false,
    currentPartnership: {
      runs: 0,
      balls: 0,
    },
    isNextBallFreeHit: false,
  };
}

export function formatOvers(legalBalls: number, ballsPerOver: number = 6): string {
  const overs = Math.floor(legalBalls / ballsPerOver);
  const remainingBalls = legalBalls % ballsPerOver;
  return `${overs}.${remainingBalls}`;
}

export function calculateRunRate(runs: number, legalBalls: number, ballsPerOver: number = 6): number {
  if (legalBalls === 0) return 0;
  const overs = legalBalls / ballsPerOver;
  return Number((runs / overs).toFixed(2));
}

export function calculateEconomy(runsConceded: number, legalBalls: number, ballsPerOver: number = 6): number {
  if (legalBalls === 0) return 0;
  const overs = legalBalls / ballsPerOver;
  return Number((runsConceded / overs).toFixed(2));
}

export function calculateStrikeRate(runs: number, ballsFaced: number): number {
  if (ballsFaced === 0) return 0;
  return Number(((runs / ballsFaced) * 100).toFixed(1));
}

export function initializeInningsWithOpeners(
  innings: Innings,
  battingTeam: Team,
  bowlingTeam: Team,
  strikerId: string,
  nonStrikerId: string,
  openingBowlerId: string
): Innings {
  let striker = battingTeam.players.find((p) => p.id === strikerId);
  if (!striker && battingTeam.players.length > 0) {
    striker = battingTeam.players[0];
  }

  let nonStriker = battingTeam.players.find((p) => p.id === nonStrikerId);
  if ((!nonStriker || nonStriker.id === striker?.id) && battingTeam.players.length > 1) {
    nonStriker =
      battingTeam.players.find((p) => p.id !== striker?.id) || battingTeam.players[1];
  } else if (!nonStriker && battingTeam.players.length > 0) {
    nonStriker = battingTeam.players[0];
  }

  let bowler = bowlingTeam.players.find((p) => p.id === openingBowlerId);
  if (!bowler && bowlingTeam.players.length > 0) {
    bowler =
      bowlingTeam.players[bowlingTeam.players.length - 1] || bowlingTeam.players[0];
  }

  const effectiveStrikerId = striker?.id || strikerId;
  const effectiveNonStrikerId = nonStriker?.id || nonStrikerId;
  const effectiveBowlerId = bowler?.id || openingBowlerId;

  const batsmen = { ...innings.batsmen };
  if (striker) {
    batsmen[effectiveStrikerId] = {
      playerId: striker.id,
      name: striker.name,
      runs: 0,
      balls: 0,
      fours: 0,
      sixes: 0,
      strikeRate: 0,
      isNotOut: true,
      battingOrder: 1,
    };
  }
  if (nonStriker && effectiveNonStrikerId !== effectiveStrikerId) {
    batsmen[effectiveNonStrikerId] = {
      playerId: nonStriker.id,
      name: nonStriker.name,
      runs: 0,
      balls: 0,
      fours: 0,
      sixes: 0,
      strikeRate: 0,
      isNotOut: true,
      battingOrder: 2,
    };
  }

  const bowlers = { ...innings.bowlers };
  if (bowler) {
    bowlers[effectiveBowlerId] = {
      playerId: bowler.id,
      name: bowler.name,
      overs: 0,
      ballsThisOver: 0,
      displayOvers: '0.0',
      maidens: 0,
      runsConceded: 0,
      wickets: 0,
      wides: 0,
      noBalls: 0,
      economy: 0,
    };
  }

  return {
    ...innings,
    batsmen,
    bowlers,
    currentStrikerId: effectiveStrikerId,
    currentNonStrikerId: effectiveNonStrikerId,
    currentBowlerId: effectiveBowlerId,
  };
}

export interface BallInput {
  batsmanRuns: number; // 0, 1, 2, 3, 4, 6
  extraType: ExtraType;
  extraRuns: number;
  isWicket: boolean;
  wicketDetails?: Dismissal;
  newBatsmanId?: string; // If wicket fell and batsman was replaced
  nextBowlerId?: string; // If over ended and user specified bowler right away
}

export function recordBallDelivery(
  currentInnings: Innings,
  battingTeam: Team,
  bowlingTeam: Team,
  settings: MatchSettings,
  input: BallInput
): {
  updatedInnings: Innings;
  overJustCompleted: boolean;
  needsNewBowler: boolean;
  needsNewBatsman: boolean;
} {
  const {
    currentStrikerId,
    currentNonStrikerId,
    currentBowlerId,
    legalBallsBowled,
    isNextBallFreeHit,
  } = currentInnings;

  if (!currentStrikerId || !currentNonStrikerId || !currentBowlerId) {
    throw new Error('Striker, Non-striker and Bowler must be set before scoring.');
  }

  let striker = currentInnings.batsmen[currentStrikerId];
  if (!striker) {
    const pl =
      battingTeam.players.find((p) => p.id === currentStrikerId) ||
      battingTeam.players[0];
    striker = {
      playerId: pl?.id || currentStrikerId,
      name: pl?.name || 'Striker',
      runs: 0,
      balls: 0,
      fours: 0,
      sixes: 0,
      strikeRate: 0,
      isNotOut: true,
      battingOrder: Object.keys(currentInnings.batsmen).length + 1,
    };
  }

  let nonStriker = currentInnings.batsmen[currentNonStrikerId];
  if (!nonStriker) {
    const pl =
      battingTeam.players.find((p) => p.id === currentNonStrikerId) ||
      battingTeam.players.find((p) => p.id !== striker.playerId) ||
      battingTeam.players[1] ||
      battingTeam.players[0];
    nonStriker = {
      playerId: pl?.id || currentNonStrikerId,
      name: pl?.name || 'Non-Striker',
      runs: 0,
      balls: 0,
      fours: 0,
      sixes: 0,
      strikeRate: 0,
      isNotOut: true,
      battingOrder: Object.keys(currentInnings.batsmen).length + 2,
    };
  }

  let bowler = currentInnings.bowlers[currentBowlerId];
  if (!bowler) {
    const pl =
      bowlingTeam.players.find((p) => p.id === currentBowlerId) ||
      bowlingTeam.players[0];
    bowler = {
      playerId: pl?.id || currentBowlerId,
      name: pl?.name || 'Bowler',
      overs: 0,
      ballsThisOver: 0,
      displayOvers: '0.0',
      maidens: 0,
      runsConceded: 0,
      wickets: 0,
      wides: 0,
      noBalls: 0,
      economy: 0,
    };
  }

  const isWide = input.extraType === 'wide';
  const isNoBall = input.extraType === 'no_ball';
  const isLegalDelivery = !isWide && !isNoBall;

  // Calculate runs accurately according to cricket laws:
  // - On a Wide, batter does NOT receive bat runs; all runs (penalty + runs run) are wide extras.
  // - On a No-Ball, bat runs go to batter; only the no-ball penalty/extra goes to extras.noBalls.
  const baseExtraRuns = isWide
    ? Math.max(settings.wideRuns, input.extraRuns)
    : isNoBall
    ? Math.max(settings.noBallRuns, input.extraRuns)
    : input.extraRuns;

  const effectiveBatsmanRuns = isWide ? 0 : input.batsmanRuns;
  const effectiveExtraRuns = isWide ? baseExtraRuns + input.batsmanRuns : baseExtraRuns;
  const totalBallRuns = effectiveBatsmanRuns + effectiveExtraRuns;

  const isBoundaryFour = !isWide && effectiveBatsmanRuns === 4;
  const isBoundarySix = !isWide && effectiveBatsmanRuns === 6;

  // Commentary string
  let commentary = '';
  if (input.isWicket) {
    commentary = `WICKET! ${input.wicketDetails?.description || 'Batsman is out'}`;
  } else if (isBoundarySix) {
    commentary = `SIX! Smashed high into the stands by ${striker.name}!`;
  } else if (isBoundaryFour) {
    commentary = `FOUR! Beautifully struck boundary by ${striker.name}!`;
  } else if (isWide) {
    const extraRunTaken = Math.max(0, totalBallRuns - settings.wideRuns);
    commentary =
      extraRunTaken > 0
        ? `Wide + ${extraRunTaken} run${extraRunTaken > 1 ? 's' : ''} from ${bowler.name} (+${totalBallRuns} extras)`
        : `Wide delivery from ${bowler.name} (+${totalBallRuns} extra)`;
  } else if (isNoBall) {
    commentary = `No ball called! (+${totalBallRuns} run${totalBallRuns > 1 ? 's' : ''})${settings.freeHitOnNoBall ? ' - Free Hit next!' : ''}`;
  } else if (input.extraType === 'bye') {
    commentary = `${effectiveExtraRuns} bye${effectiveExtraRuns > 1 ? 's' : ''} taken.`;
  } else if (input.extraType === 'leg_bye') {
    commentary = `${effectiveExtraRuns} leg bye${effectiveExtraRuns > 1 ? 's' : ''} taken.`;
  } else if (effectiveBatsmanRuns === 0 && effectiveExtraRuns === 0) {
    commentary = `Dot ball. Good tight delivery from ${bowler.name} to ${striker.name}.`;
  } else {
    commentary = `${effectiveBatsmanRuns} run${effectiveBatsmanRuns > 1 ? 's' : ''} taken by ${striker.name}.`;
  }

  // Create ball event
  const newBallIndexOverall = currentInnings.balls.length + 1;
  const currentOverIndex = Math.floor(legalBallsBowled / settings.ballsPerOver);
  const ballInThisOver = (legalBallsBowled % settings.ballsPerOver) + (isLegalDelivery ? 1 : 0);

  const ballEvent: BallEvent = {
    id: `ball_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
    ballNumberOverall: newBallIndexOverall,
    inningsNumber: currentInnings.inningsNumber,
    overNumber: currentOverIndex,
    ballInOver: ballInThisOver,
    strikerId: striker.playerId,
    strikerName: striker.name,
    nonStrikerId: nonStriker.playerId,
    nonStrikerName: nonStriker.name,
    bowlerId: bowler.playerId,
    bowlerName: bowler.name,
    batsmanRuns: effectiveBatsmanRuns,
    extraRuns: effectiveExtraRuns,
    extraType: input.extraType,
    isLegalDelivery,
    totalBallRuns,
    isWicket: input.isWicket,
    wicketDetails: input.wicketDetails,
    isBoundaryFour,
    isBoundarySix,
    incomingBatsmanId: input.newBatsmanId,
    isFreeHit: isNextBallFreeHit,
    strikeChanged: false,
    timestamp: Date.now(),
    commentary,
  };

  // Update batsmen stats
  const updatedBatsmen = { ...currentInnings.batsmen };
  const updatedStriker = { ...striker };

  // Legal delivery or no-ball counts as ball faced by batsman (wide doesn't)
  if (!isWide) {
    updatedStriker.balls += 1;
  }
  updatedStriker.runs += effectiveBatsmanRuns;
  if (isBoundaryFour) updatedStriker.fours += 1;
  if (isBoundarySix) updatedStriker.sixes += 1;
  updatedStriker.strikeRate = calculateStrikeRate(updatedStriker.runs, updatedStriker.balls);

  if (input.isWicket && input.wicketDetails) {
    if (input.wicketDetails.outBatsmanId === updatedStriker.playerId) {
      updatedStriker.isNotOut = false;
      updatedStriker.dismissal = input.wicketDetails;
    } else if (input.wicketDetails.outBatsmanId === nonStriker.playerId) {
      const updatedNonStriker = { ...nonStriker };
      updatedNonStriker.isNotOut = false;
      updatedNonStriker.dismissal = input.wicketDetails;
      updatedBatsmen[nonStriker.playerId] = updatedNonStriker;
    } else if (updatedBatsmen[input.wicketDetails.outBatsmanId]) {
      updatedBatsmen[input.wicketDetails.outBatsmanId] = {
        ...updatedBatsmen[input.wicketDetails.outBatsmanId],
        isNotOut: false,
        dismissal: input.wicketDetails,
      };
    } else {
      updatedStriker.isNotOut = false;
      updatedStriker.dismissal = input.wicketDetails;
    }
  }
  updatedBatsmen[striker.playerId] = updatedStriker;

  // Update bowler stats
  const updatedBowlers = { ...currentInnings.bowlers };
  const updatedBowler = { ...bowler };

  let bowlerConceded = totalBallRuns;
  // Byes and leg-byes are NOT charged to the bowler's runs conceded
  if (input.extraType === 'bye' || input.extraType === 'leg_bye') {
    bowlerConceded = effectiveBatsmanRuns;
  }
  updatedBowler.runsConceded += bowlerConceded;

  if (isWide) updatedBowler.wides += 1;
  if (isNoBall) updatedBowler.noBalls += 1;

  // Bowler gets credit for wicket except run out, timed out, obstructing field, retired hurt
  if (
    input.isWicket &&
    input.wicketDetails &&
    !['run_out', 'timed_out', 'obstructing_the_field', 'retired_hurt'].includes(
      input.wicketDetails.type
    )
  ) {
    updatedBowler.wickets += 1;
  }

  // Legal delivery count
  const newLegalBalls = legalBallsBowled + (isLegalDelivery ? 1 : 0);
  const bowlerLegalBalls =
    updatedBowler.overs * settings.ballsPerOver +
    updatedBowler.ballsThisOver +
    (isLegalDelivery ? 1 : 0);
  updatedBowler.overs = Math.floor(bowlerLegalBalls / settings.ballsPerOver);
  updatedBowler.ballsThisOver = bowlerLegalBalls % settings.ballsPerOver;
  updatedBowler.displayOvers = `${updatedBowler.overs}.${updatedBowler.ballsThisOver}`;
  updatedBowler.economy = calculateEconomy(
    updatedBowler.runsConceded,
    bowlerLegalBalls,
    settings.ballsPerOver
  );

  updatedBowlers[bowler.playerId] = updatedBowler;

  // Update extras
  const extras = { ...currentInnings.extras };
  if (isWide) {
    extras.wides += effectiveExtraRuns;
    extras.total += effectiveExtraRuns;
  } else if (isNoBall) {
    extras.noBalls += effectiveExtraRuns;
    extras.total += effectiveExtraRuns;
  } else if (input.extraType === 'bye') {
    extras.byes += effectiveExtraRuns;
    extras.total += effectiveExtraRuns;
  } else if (input.extraType === 'leg_bye') {
    extras.legByes += effectiveExtraRuns;
    extras.total += effectiveExtraRuns;
  } else if (input.extraType === 'penalty') {
    extras.penalty += effectiveExtraRuns;
    extras.total += effectiveExtraRuns;
  }

  // Partnership & Wicket list
  let fallOfWickets = [...currentInnings.fallOfWickets];
  let currentPartnership = {
    runs: currentInnings.currentPartnership.runs + totalBallRuns,
    balls: currentInnings.currentPartnership.balls + (isLegalDelivery ? 1 : 0),
  };

  const totalRuns = currentInnings.totalRuns + totalBallRuns;
  const totalWickets = currentInnings.totalWickets + (input.isWicket ? 1 : 0);

  if (input.isWicket && input.wicketDetails) {
    const validOutName =
      input.wicketDetails.outBatsmanName && input.wicketDetails.outBatsmanName !== 'Batsman'
        ? input.wicketDetails.outBatsmanName
        : (input.wicketDetails.outBatsmanId === nonStriker.playerId ? nonStriker.name : striker.name);

    fallOfWickets.push({
      wicketNumber: totalWickets,
      teamRuns: totalRuns,
      overs: formatOvers(newLegalBalls, settings.ballsPerOver),
      batsmanName: validOutName,
      partnershipRuns: currentPartnership.runs,
    });
    // Reset partnership
    currentPartnership = { runs: 0, balls: 0 };
  }

  // Check Over completion
  const overJustCompleted = isLegalDelivery && newLegalBalls % settings.ballsPerOver === 0;

  // Determine Strike Rotation:
  // Odd runs ACTUALLY RUN by batters (1, 3, 5) swap strike.
  // Wide penalty (settings.wideRuns) and No-Ball penalty (settings.noBallRuns) do NOT swap strike!
  let runningRuns = 0;
  if (isWide) {
    runningRuns = Math.max(0, totalBallRuns - settings.wideRuns);
  } else if (isNoBall) {
    runningRuns = effectiveBatsmanRuns + Math.max(0, effectiveExtraRuns - settings.noBallRuns);
  } else if (input.extraType === 'bye' || input.extraType === 'leg_bye') {
    runningRuns = effectiveBatsmanRuns + effectiveExtraRuns;
  } else {
    runningRuns = effectiveBatsmanRuns;
  }
  const shouldSwapStrikeFromRuns = runningRuns % 2 === 1;

  let nextStrikerId = currentStrikerId;
  let nextNonStrikerId = currentNonStrikerId;

  if (shouldSwapStrikeFromRuns) {
    const temp = nextStrikerId;
    nextStrikerId = nextNonStrikerId;
    nextNonStrikerId = temp;
    ballEvent.strikeChanged = true;
  }

  // At the end of over, batsmen switch ends
  if (overJustCompleted) {
    const temp = nextStrikerId;
    nextStrikerId = nextNonStrikerId;
    nextNonStrikerId = temp;
  }

  // If a wicket fell, replace the dismissed batsman with newBatsmanId if provided
  let needsNewBatsman = false;
  if (input.isWicket && input.wicketDetails) {
    const outId = input.wicketDetails.outBatsmanId;
    if (input.newBatsmanId) {
      const newPlayer = battingTeam.players.find((p) => p.id === input.newBatsmanId);
      if (newPlayer) {
        updatedBatsmen[input.newBatsmanId] = {
          playerId: newPlayer.id,
          name: newPlayer.name,
          runs: 0,
          balls: 0,
          fours: 0,
          sixes: 0,
          strikeRate: 0,
          isNotOut: true,
          battingOrder: Object.keys(updatedBatsmen).length + 1,
        };
      }
      if (outId === nextStrikerId) {
        nextStrikerId = input.newBatsmanId;
      } else if (outId === nextNonStrikerId) {
        nextNonStrikerId = input.newBatsmanId;
      } else if (outId === striker.playerId) {
        if (overJustCompleted) nextNonStrikerId = input.newBatsmanId;
        else nextStrikerId = input.newBatsmanId;
      } else {
        if (overJustCompleted) nextStrikerId = input.newBatsmanId;
        else nextNonStrikerId = input.newBatsmanId;
      }
    } else {
      needsNewBatsman = true;
      if (outId === nextStrikerId) {
        nextStrikerId = null as unknown as string;
      } else if (outId === nextNonStrikerId) {
        nextNonStrikerId = null as unknown as string;
      } else if (outId === striker.playerId) {
        if (overJustCompleted) nextNonStrikerId = null as unknown as string;
        else nextStrikerId = null as unknown as string;
      } else {
        if (overJustCompleted) nextStrikerId = null as unknown as string;
        else nextNonStrikerId = null as unknown as string;
      }
    }
  }

  // Free hit next ball logic:
  // Usually if current ball is No Ball and freeHitOnNoBall is enabled
  const causesFreeHitNext = isNoBall && settings.freeHitOnNoBall;

  // Bowler change at over completion
  const needsNewBowler = overJustCompleted;
  let lastBowlerId: string | null = currentInnings.lastBowlerId;
  let nextBowlerId: string | null = currentBowlerId;

  if (overJustCompleted) {
    lastBowlerId = currentBowlerId;
    nextBowlerId = input.nextBowlerId || null;
  }

  // Check if all out: 10 wickets or all players - 1
  const maxWickets = Math.max(1, battingTeam.players.length - 1);
  const isAllOut = totalWickets >= maxWickets;
  const isMaxOversReached = newLegalBalls >= settings.totalOvers * settings.ballsPerOver;
  const isCompleted = isAllOut || isMaxOversReached;
  const completionReason = isAllOut
    ? 'All out'
    : isMaxOversReached
    ? 'Overs completed'
    : undefined;

  const updatedInnings: Innings = {
    ...currentInnings,
    totalRuns,
    totalWickets,
    legalBallsBowled: newLegalBalls,
    oversCompleted: Math.floor(newLegalBalls / settings.ballsPerOver),
    ballsInActiveOver: newLegalBalls % settings.ballsPerOver,
    displayOvers: formatOvers(newLegalBalls, settings.ballsPerOver),
    extras,
    batsmen: updatedBatsmen,
    currentStrikerId: nextStrikerId,
    currentNonStrikerId: nextNonStrikerId,
    bowlers: updatedBowlers,
    currentBowlerId: nextBowlerId,
    lastBowlerId,
    balls: [...currentInnings.balls, ballEvent],
    fallOfWickets,
    isCompleted,
    completionReason,
    currentPartnership,
    isNextBallFreeHit: causesFreeHitNext,
  };

  return {
    updatedInnings,
    overJustCompleted,
    needsNewBowler,
    needsNewBatsman,
  };
}

function ensureBatsmanEntry(
  innings: Innings,
  battingTeam: Team,
  playerId: string,
  fallbackName?: string
): Innings {
  if (!playerId || innings.batsmen[playerId]) return innings;
  const pl = battingTeam.players.find((p) => p.id === playerId);
  return {
    ...innings,
    batsmen: {
      ...innings.batsmen,
      [playerId]: {
        playerId,
        name: pl?.name || fallbackName || 'Batter',
        runs: 0,
        balls: 0,
        fours: 0,
        sixes: 0,
        strikeRate: 0,
        isNotOut: true,
        battingOrder: Object.keys(innings.batsmen).length + 1,
      },
    },
  };
}

function ensureBowlerEntry(
  innings: Innings,
  bowlingTeam: Team,
  playerId: string,
  fallbackName?: string
): Innings {
  if (!playerId || innings.bowlers[playerId]) return innings;
  const pl = bowlingTeam.players.find((p) => p.id === playerId);
  return {
    ...innings,
    bowlers: {
      ...innings.bowlers,
      [playerId]: {
        playerId,
        name: pl?.name || fallbackName || 'Bowler',
        overs: 0,
        ballsThisOver: 0,
        displayOvers: '0.0',
        maidens: 0,
        runsConceded: 0,
        wickets: 0,
        wides: 0,
        noBalls: 0,
        economy: 0,
      },
    },
  };
}

export function undoLastBall(
  innings: Innings,
  battingTeam: Team,
  bowlingTeam: Team,
  settings: MatchSettings,
  initialStrikerId: string,
  initialNonStrikerId: string,
  initialBowlerId: string
): Innings {
  if (innings.balls.length === 0) return innings;

  const deletedBall = innings.balls[innings.balls.length - 1];
  const remainingBalls = innings.balls.slice(0, -1);

  let rebuilt = createEmptyInnings(innings.inningsNumber, battingTeam, bowlingTeam);
  rebuilt = initializeInningsWithOpeners(
    rebuilt,
    battingTeam,
    bowlingTeam,
    initialStrikerId,
    initialNonStrikerId,
    initialBowlerId
  );

  for (let i = 0; i < remainingBalls.length; i++) {
    const b = remainingBalls[i];
    const nextBall = remainingBalls[i + 1];

    // Restore exact striker, non-striker, and bowler who participated in ball `b`.
    // This handles over transitions, manual bowler changes, manual batsman changes, and manual strike swaps!
    rebuilt = ensureBatsmanEntry(rebuilt, battingTeam, b.strikerId, b.strikerName);
    rebuilt = ensureBatsmanEntry(rebuilt, battingTeam, b.nonStrikerId, b.nonStrikerName);
    rebuilt = ensureBowlerEntry(rebuilt, bowlingTeam, b.bowlerId, b.bowlerName);
    rebuilt = {
      ...rebuilt,
      currentStrikerId: b.strikerId,
      currentNonStrikerId: b.nonStrikerId,
      currentBowlerId: b.bowlerId,
    };

    // Infer incomingBatsmanId for legacy balls that didn't store it explicitly
    let inferredNewBatsmanId = b.incomingBatsmanId;
    if (b.isWicket && !inferredNewBatsmanId && nextBall) {
      const priorIds = new Set([b.strikerId, b.nonStrikerId]);
      if (!priorIds.has(nextBall.strikerId)) {
        inferredNewBatsmanId = nextBall.strikerId;
      } else if (!priorIds.has(nextBall.nonStrikerId)) {
        inferredNewBatsmanId = nextBall.nonStrikerId;
      }
    }

    const input: BallInput = {
      batsmanRuns: b.batsmanRuns,
      extraType: b.extraType,
      extraRuns: b.extraRuns,
      isWicket: b.isWicket,
      wicketDetails: b.wicketDetails,
      newBatsmanId: inferredNewBatsmanId,
    };
    const res = recordBallDelivery(rebuilt, battingTeam, bowlingTeam, settings, input);
    rebuilt = res.updatedInnings;
  }

  // Restore exact crease state (striker, non-striker, bowler) from right before the deleted ball was bowled
  if (deletedBall) {
    rebuilt = ensureBatsmanEntry(rebuilt, battingTeam, deletedBall.strikerId, deletedBall.strikerName);
    rebuilt = ensureBatsmanEntry(
      rebuilt,
      battingTeam,
      deletedBall.nonStrikerId,
      deletedBall.nonStrikerName
    );
    rebuilt = ensureBowlerEntry(rebuilt, bowlingTeam, deletedBall.bowlerId, deletedBall.bowlerName);
    rebuilt = {
      ...rebuilt,
      currentStrikerId: deletedBall.strikerId,
      currentNonStrikerId: deletedBall.nonStrikerId,
      currentBowlerId: deletedBall.bowlerId,
    };
  }

  return rebuilt;
}

export function checkMatchStatus(match: Match): {
  isMatchCompleted: boolean;
  result: MatchResult | null;
} {
  if (!match.innings2) {
    return { isMatchCompleted: false, result: null };
  }

  const inn1 = match.innings1;
  const inn2 = match.innings2;
  const target = (match.targetRuns ?? inn1.totalRuns + 1);

  const battingTeam2 =
    match.teamA.id === inn2.battingTeamId ? match.teamA : match.teamB;
  const defendingTeam =
    match.teamA.id === inn1.battingTeamId ? match.teamA : match.teamB;
  const maxWickets = Math.max(1, battingTeam2.players.length - 1);

  // 1. Chasing team scored more or equal to target -> Won!
  if (inn2.totalRuns >= target) {
    const wicketsRemaining = maxWickets - inn2.totalWickets;
    const ballsRemaining =
      match.settings.totalOvers * match.settings.ballsPerOver - inn2.legalBallsBowled;
    const summary = `${battingTeam2.name} won by ${wicketsRemaining} wicket${wicketsRemaining > 1 ? 's' : ''}${ballsRemaining > 0 ? ` (with ${ballsRemaining} ball${ballsRemaining > 1 ? 's' : ''} left)` : ''}`;
    return {
      isMatchCompleted: true,
      result: {
        winnerTeamId: battingTeam2.id,
        winnerTeamName: battingTeam2.name,
        margin: `${wicketsRemaining} wicket${wicketsRemaining > 1 ? 's' : ''}`,
        summary,
        isTie: false,
        manOfTheMatch: determineManOfTheMatch(match, battingTeam2.id),
      },
    };
  }

  // 2. 2nd Innings is completed (all out or overs done)
  if (inn2.isCompleted) {
    if (inn2.totalRuns === inn1.totalRuns) {
      // Tie
      return {
        isMatchCompleted: true,
        result: {
          winnerTeamId: null,
          winnerTeamName: null,
          margin: 'Scores Level',
          summary: `Match Tied! Both teams scored ${inn1.totalRuns} runs.`,
          isTie: true,
          manOfTheMatch: determineManOfTheMatch(match, null),
        },
      };
    } else if (inn2.totalRuns < inn1.totalRuns) {
      // Defending team won
      const runsMargin = inn1.totalRuns - inn2.totalRuns;
      const summary = `${defendingTeam.name} won by ${runsMargin} run${runsMargin > 1 ? 's' : ''}`;
      return {
        isMatchCompleted: true,
        result: {
          winnerTeamId: defendingTeam.id,
          winnerTeamName: defendingTeam.name,
          margin: `${runsMargin} run${runsMargin > 1 ? 's' : ''}`,
          summary,
          isTie: false,
          manOfTheMatch: determineManOfTheMatch(match, defendingTeam.id),
        },
      };
    }
  }

  return { isMatchCompleted: false, result: null };
}

export function determineManOfTheMatch(
  match: Match,
  preferredWinnerId: string | null
): MatchResult['manOfTheMatch'] {
  interface PlayerPerformance {
    playerId: string;
    playerName: string;
    teamName: string;
    teamId: string;
    score: number;
    reason: string;
  }

  const performances: PlayerPerformance[] = [];

  const evaluateInnings = (inn: Innings, teamBatting: Team, teamBowling: Team) => {
    // Batsmen
    Object.values(inn.batsmen).forEach((b) => {
      const pts = b.runs * 1 + b.fours * 1 + b.sixes * 2;
      performances.push({
        playerId: b.playerId,
        playerName: b.name,
        teamName: teamBatting.name,
        teamId: teamBatting.id,
        score: pts,
        reason: `${b.runs} runs (${b.balls}b, ${b.fours}x4, ${b.sixes}x6)`,
      });
    });
    // Bowlers
    Object.values(inn.bowlers).forEach((bowler) => {
      const pts = bowler.wickets * 25 + (bowler.economy <= 6 ? 10 : 0);
      performances.push({
        playerId: bowler.playerId,
        playerName: bowler.name,
        teamName: teamBowling.name,
        teamId: teamBowling.id,
        score: pts,
        reason: `${bowler.wickets} wickets for ${bowler.runsConceded} (${bowler.displayOvers} ov)`,
      });
    });
  };

  const team1 = match.teamA.id === match.innings1.battingTeamId ? match.teamA : match.teamB;
  const team2 = match.teamA.id === match.innings1.bowlingTeamId ? match.teamA : match.teamB;
  evaluateInnings(match.innings1, team1, team2);

  if (match.innings2) {
    const t2Batting = match.teamA.id === match.innings2.battingTeamId ? match.teamA : match.teamB;
    const t2Bowling = match.teamA.id === match.innings2.bowlingTeamId ? match.teamA : match.teamB;
    evaluateInnings(match.innings2, t2Batting, t2Bowling);
  }

  if (performances.length === 0) return undefined;

  // Filter or boost preferred winner team
  const sorted = [...performances].sort((a, b) => {
    const aBoost = preferredWinnerId && a.teamId === preferredWinnerId ? 10 : 0;
    const bBoost = preferredWinnerId && b.teamId === preferredWinnerId ? 10 : 0;
    return b.score + bBoost - (a.score + aBoost);
  });

  const best = sorted[0];
  return {
    playerId: best.playerId,
    playerName: best.playerName,
    teamName: best.teamName,
    reason: best.reason,
  };
}

export function sanitizeMatchPlayerNames(match: Match): Match {
  const sanitizeInnings = (inn: Innings | null) => {
    if (!inn) return null;
    const battingTeam = match.teamA.id === inn.battingTeamId ? match.teamA : match.teamB;
    const bowlingTeam = match.teamA.id === inn.bowlingTeamId ? match.teamA : match.teamB;

    const updatedBatsmen = { ...inn.batsmen };
    const usedIds = new Set<string>();

    Object.values(updatedBatsmen).forEach((b) => {
      if (b.name !== 'Striker' && b.name !== 'Non-Striker' && b.name !== 'Batsman') {
        usedIds.add(b.playerId);
      }
    });

    Object.keys(updatedBatsmen).forEach((bId) => {
      const b = updatedBatsmen[bId];
      if (b.name === 'Striker' || b.name === 'Non-Striker' || b.name === 'Batsman') {
        const matchedPlayer = battingTeam.players.find((p) => p.id === b.playerId);
        if (matchedPlayer && matchedPlayer.name !== 'Striker' && matchedPlayer.name !== 'Non-Striker') {
          updatedBatsmen[bId] = { ...b, name: matchedPlayer.name };
          usedIds.add(matchedPlayer.id);
        } else {
          const availablePlayer = battingTeam.players.find((p) => !usedIds.has(p.id));
          if (availablePlayer) {
            updatedBatsmen[bId] = {
              ...b,
              name: availablePlayer.name,
              playerId: availablePlayer.id,
            };
            usedIds.add(availablePlayer.id);
            if (inn.currentStrikerId === bId) inn.currentStrikerId = availablePlayer.id;
            if (inn.currentNonStrikerId === bId) inn.currentNonStrikerId = availablePlayer.id;
          }
        }
      }
    });

    const updatedBowlers = { ...inn.bowlers };
    Object.keys(updatedBowlers).forEach((bId) => {
      const b = updatedBowlers[bId];
      if (b.name === 'Bowler') {
        const matched = bowlingTeam.players.find((p) => p.id === b.playerId) || bowlingTeam.players[0];
        if (matched) {
          updatedBowlers[bId] = { ...b, name: matched.name, playerId: matched.id };
        }
      }
    });

    const updatedFow = inn.fallOfWickets.map((fow) => {
      if (fow.batsmanName === 'Batsman' || fow.batsmanName === 'Striker') {
        const dismissed = Object.values(updatedBatsmen).find(
          (b) => !b.isNotOut && b.name !== 'Batsman' && b.name !== 'Striker'
        );
        return {
          ...fow,
          batsmanName: dismissed?.name || battingTeam.players[0]?.name || 'Batter',
        };
      }
      return fow;
    });

    return {
      ...inn,
      batsmen: updatedBatsmen,
      bowlers: updatedBowlers,
      fallOfWickets: updatedFow,
    };
  };

  const inn1 = sanitizeInnings(match.innings1);
  const inn2 = sanitizeInnings(match.innings2);

  return {
    ...match,
    innings1: inn1 || match.innings1,
    innings2: inn2,
  };
}

function buildDismissalDescription(dismissal: Dismissal): string {
  const bowlerName = dismissal.bowlerName || 'Bowler';
  const fielderName = dismissal.fielderName;
  switch (dismissal.type) {
    case 'bowled':
      return `b ${bowlerName}`;
    case 'caught':
      return `c ${fielderName || 'sub'} b ${bowlerName}`;
    case 'lbw':
      return `lbw b ${bowlerName}`;
    case 'run_out':
      return `run out (${fielderName || 'direct hit'})`;
    case 'stumped':
      return `st ${fielderName || 'wk'} b ${bowlerName}`;
    case 'hit_wicket':
      return `hit wicket b ${bowlerName}`;
    case 'retired_hurt':
      return 'retired hurt';
    default:
      return dismissal.description;
  }
}

export function applyMatchRosterUpdates(
  match: Match,
  updatedTitle: string,
  updatedTeamA: Team,
  updatedTeamB: Team
): Match {
  const oldPlayerNameById = new Map<string, string>();
  [...match.teamA.players, ...match.teamB.players].forEach((p) => {
    oldPlayerNameById.set(p.id, p.name);
  });

  const newPlayerNameById = new Map<string, string>();
  [...updatedTeamA.players, ...updatedTeamB.players].forEach((p) => {
    newPlayerNameById.set(p.id, p.name);
  });

  const renamedOldToNew = new Map<string, string>();
  oldPlayerNameById.forEach((oldName, id) => {
    const newName = newPlayerNameById.get(id);
    if (newName && newName !== oldName) {
      renamedOldToNew.set(oldName, newName);
    }
  });

  const syncDismissal = (d?: Dismissal): Dismissal | undefined => {
    if (!d) return undefined;
    const outBatsmanName = newPlayerNameById.get(d.outBatsmanId) || d.outBatsmanName;
    const bowlerName = d.bowlerId ? newPlayerNameById.get(d.bowlerId) || d.bowlerName : d.bowlerName;
    const fielderName = d.fielderId
      ? newPlayerNameById.get(d.fielderId) || d.fielderName
      : d.fielderName;
    const updated: Dismissal = {
      ...d,
      outBatsmanName,
      bowlerName,
      fielderName,
    };
    updated.description = buildDismissalDescription(updated);
    return updated;
  };

  const syncInnings = (inn: Innings | null): Innings | null => {
    if (!inn) return null;
    const batTeam = updatedTeamA.id === inn.battingTeamId ? updatedTeamA : updatedTeamB;
    const bowlTeam = updatedTeamA.id === inn.bowlingTeamId ? updatedTeamA : updatedTeamB;

    const updatedBatsmen: Innings['batsmen'] = {};
    Object.entries(inn.batsmen).forEach(([id, b]) => {
      const resolvedName = newPlayerNameById.get(b.playerId) || b.name;
      updatedBatsmen[id] = {
        ...b,
        name: resolvedName,
        dismissal: syncDismissal(b.dismissal),
      };
    });

    const updatedBowlers: Innings['bowlers'] = {};
    Object.entries(inn.bowlers).forEach(([id, b]) => {
      const resolvedName = newPlayerNameById.get(b.playerId) || b.name;
      updatedBowlers[id] = {
        ...b,
        name: resolvedName,
      };
    });

    const updatedBalls = inn.balls.map((ball) => {
      const newStrikerName = newPlayerNameById.get(ball.strikerId) || ball.strikerName;
      const newNonStrikerName = newPlayerNameById.get(ball.nonStrikerId) || ball.nonStrikerName;
      const newBowlerName = newPlayerNameById.get(ball.bowlerId) || ball.bowlerName;
      const newWicketDetails = syncDismissal(ball.wicketDetails);
      let newCommentary = ball.commentary;
      if (ball.strikerName !== newStrikerName) {
        newCommentary = newCommentary.split(ball.strikerName).join(newStrikerName);
      }
      if (ball.bowlerName !== newBowlerName) {
        newCommentary = newCommentary.split(ball.bowlerName).join(newBowlerName);
      }
      if (ball.isWicket && newWicketDetails) {
        newCommentary = `WICKET! ${newWicketDetails.description}`;
      }
      return {
        ...ball,
        strikerName: newStrikerName,
        nonStrikerName: newNonStrikerName,
        bowlerName: newBowlerName,
        wicketDetails: newWicketDetails,
        commentary: newCommentary,
      };
    });

    const updatedFow = inn.fallOfWickets.map((fow) => {
      const mapped = renamedOldToNew.get(fow.batsmanName);
      return mapped ? { ...fow, batsmanName: mapped } : fow;
    });

    return {
      ...inn,
      battingTeamName: batTeam.name,
      bowlingTeamName: bowlTeam.name,
      batsmen: updatedBatsmen,
      bowlers: updatedBowlers,
      balls: updatedBalls,
      fallOfWickets: updatedFow,
    };
  };

  const syncedInnings1 = syncInnings(match.innings1) || match.innings1;
  const syncedInnings2 = syncInnings(match.innings2);

  const syncedToss = match.toss
    ? {
        ...match.toss,
        winnerTeamName:
          match.toss.winnerTeamId === updatedTeamA.id
            ? updatedTeamA.name
            : match.toss.winnerTeamId === updatedTeamB.id
            ? updatedTeamB.name
            : match.toss.winnerTeamName,
      }
    : null;

  let syncedResult = match.result;
  if (syncedResult) {
    const winnerName =
      syncedResult.winnerTeamId === updatedTeamA.id
        ? updatedTeamA.name
        : syncedResult.winnerTeamId === updatedTeamB.id
        ? updatedTeamB.name
        : syncedResult.winnerTeamName;
    const motm = syncedResult.manOfTheMatch
      ? {
          ...syncedResult.manOfTheMatch,
          playerName:
            newPlayerNameById.get(syncedResult.manOfTheMatch.playerId) ||
            syncedResult.manOfTheMatch.playerName,
          teamName:
            syncedResult.manOfTheMatch.teamName === match.teamA.name
              ? updatedTeamA.name
              : syncedResult.manOfTheMatch.teamName === match.teamB.name
              ? updatedTeamB.name
              : syncedResult.manOfTheMatch.teamName,
        }
      : undefined;
    syncedResult = {
      ...syncedResult,
      winnerTeamName: winnerName,
      manOfTheMatch: motm,
    };
  }

  return {
    ...match,
    title: updatedTitle.trim() || `${updatedTeamA.name} vs ${updatedTeamB.name}`,
    teamA: updatedTeamA,
    teamB: updatedTeamB,
    toss: syncedToss,
    innings1: syncedInnings1,
    innings2: syncedInnings2,
    result: syncedResult,
    updatedAt: Date.now(),
  };
}

export function addPlayerToMatchTeam(
  match: Match,
  teamId: string,
  playerName: string
): { updatedMatch: Match; newPlayer: Player } {
  const trimmed = playerName.trim();
  const isTeamA = match.teamA.id === teamId;
  const prefix = isTeamA ? 'ta' : 'tb';
  const newPlayer: Player = {
    id: `${prefix}_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
    name: trimmed,
  };

  const updatedTeamA = isTeamA
    ? { ...match.teamA, players: [...match.teamA.players, newPlayer] }
    : match.teamA;
  const updatedTeamB = !isTeamA
    ? { ...match.teamB, players: [...match.teamB.players, newPlayer] }
    : match.teamB;

  const updatedMatch: Match = {
    ...match,
    teamA: updatedTeamA,
    teamB: updatedTeamB,
    updatedAt: Date.now(),
  };

  return { updatedMatch, newPlayer };
}
