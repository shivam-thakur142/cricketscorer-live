import { Match } from '../types/cricket';
import { PRESET_TEAMS, createEmptyInnings, initializeInningsWithOpeners, DEFAULT_SETTINGS } from './cricketRules';

const STORAGE_KEY_MATCHES = 'cricket_scorer_matches_list_v1';
const STORAGE_KEY_ACTIVE_ID = 'cricket_scorer_active_match_id_v1';
const STORAGE_KEY_INITIALIZED = 'cricket_scorer_initialized_v1';

export function hasAppBeenInitialized(): boolean {
  try {
    return localStorage.getItem(STORAGE_KEY_INITIALIZED) === 'true';
  } catch {
    return false;
  }
}

export function markAppAsInitialized(): void {
  try {
    localStorage.setItem(STORAGE_KEY_INITIALIZED, 'true');
  } catch (e) {
    console.error('Failed to mark initialized:', e);
  }
}

export function getStoredMatches(): Match[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_MATCHES);
    if (!raw) return [];
    return JSON.parse(raw);
  } catch (e) {
    console.error('Failed to load matches from localStorage:', e);
    return [];
  }
}

export function saveMatch(match: Match): void {
  try {
    const matches = getStoredMatches();
    const existingIndex = matches.findIndex((m) => m.id === match.id);
    const updatedMatch: Match = {
      ...match,
      updatedAt: Date.now(),
    };

    if (existingIndex >= 0) {
      matches[existingIndex] = updatedMatch;
    } else {
      matches.unshift(updatedMatch);
    }

    localStorage.setItem(STORAGE_KEY_MATCHES, JSON.stringify(matches));
    localStorage.setItem(STORAGE_KEY_ACTIVE_ID, match.id);
  } catch (e) {
    console.error('Failed to save match to localStorage:', e);
  }
}

export function getActiveMatchId(): string | null {
  try {
    return localStorage.getItem(STORAGE_KEY_ACTIVE_ID);
  } catch {
    return null;
  }
}

export function setActiveMatchId(id: string | null): void {
  try {
    if (id) {
      localStorage.setItem(STORAGE_KEY_ACTIVE_ID, id);
    } else {
      localStorage.removeItem(STORAGE_KEY_ACTIVE_ID);
    }
  } catch (e) {
    console.error('Failed to set active match id:', e);
  }
}

export function deleteMatch(id: string): void {
  try {
    const matches = getStoredMatches().filter((m) => m.id !== id);
    localStorage.setItem(STORAGE_KEY_MATCHES, JSON.stringify(matches));
    if (getActiveMatchId() === id) {
      setActiveMatchId(matches.length > 0 ? matches[0].id : null);
    }
  } catch (e) {
    console.error('Failed to delete match:', e);
  }
}

export function clearAllMatches(): void {
  try {
    localStorage.setItem(STORAGE_KEY_MATCHES, JSON.stringify([]));
    localStorage.removeItem(STORAGE_KEY_ACTIVE_ID);
  } catch (e) {
    console.error('Failed to clear matches:', e);
  }
}

export function exportMatchJSON(match: Match): void {
  const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(match, null, 2));
  const downloadAnchor = document.createElement('a');
  const safeDate = match.date || new Date().toISOString().slice(0, 10);
  const filename = `${match.teamA.shortName}_vs_${match.teamB.shortName}_${safeDate}.json`;
  downloadAnchor.setAttribute('href', dataStr);
  downloadAnchor.setAttribute('download', filename);
  document.body.appendChild(downloadAnchor);
  downloadAnchor.click();
  downloadAnchor.remove();
}

export function exportAllMatchesJSON(matches: Match[]): void {
  const payload = {
    app: 'CricketScorer Offline',
    version: 1,
    exportedAt: new Date().toISOString(),
    matches,
  };
  const dataStr =
    'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(payload, null, 2));
  const downloadAnchor = document.createElement('a');
  const filename = `CricketScorer_All_Matches_${new Date().toISOString().slice(0, 10)}.json`;
  downloadAnchor.setAttribute('href', dataStr);
  downloadAnchor.setAttribute('download', filename);
  document.body.appendChild(downloadAnchor);
  downloadAnchor.click();
  downloadAnchor.remove();
}

export function importMatchJSON(file: File): Promise<Match> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const parsed = JSON.parse(event.target?.result as string);
        // Support importing either a single match or a full backup bundle
        if (Array.isArray(parsed?.matches) && parsed.matches.length > 0) {
          const validMatches = parsed.matches.filter(
            (m: Match) => m && m.id && m.teamA && m.teamB && m.innings1
          );
          if (validMatches.length === 0) {
            throw new Error('No valid matches found in backup file');
          }
          const existing = getStoredMatches();
          const mergedMap = new Map<string, Match>();
          existing.forEach((m) => mergedMap.set(m.id, m));
          validMatches.forEach((m: Match) => mergedMap.set(m.id, m));
          const merged = Array.from(mergedMap.values()).sort(
            (a, b) => (b.updatedAt || b.createdAt || 0) - (a.updatedAt || a.createdAt || 0)
          );
          localStorage.setItem(STORAGE_KEY_MATCHES, JSON.stringify(merged));
          setActiveMatchId(validMatches[0].id);
          resolve(validMatches[0]);
          return;
        }
        if (!parsed.id || !parsed.teamA || !parsed.teamB || !parsed.innings1) {
          throw new Error('Invalid cricket match JSON schema');
        }
        // Save and activate
        saveMatch(parsed);
        resolve(parsed);
      } catch (err) {
        reject(err);
      }
    };
    reader.onerror = (e) => reject(e);
    reader.readAsText(file);
  });
}

export function createNewQuickMatch(): Match {
  const preset = PRESET_TEAMS[0];
  const now = Date.now();
  const matchId = `match_${now}_${Math.random().toString(36).substring(2, 6)}`;

  let inn1 = createEmptyInnings(1, preset.teamA, preset.teamB);
  inn1 = initializeInningsWithOpeners(
    inn1,
    preset.teamA,
    preset.teamB,
    preset.teamA.players[0].id,
    preset.teamA.players[1].id,
    preset.teamB.players[8].id // Mitchell Starc
  );

  const match: Match = {
    id: matchId,
    title: 'India vs Australia T20',
    venue: 'Wankhede Stadium, Mumbai',
    date: new Date().toISOString().slice(0, 10),
    teamA: preset.teamA,
    teamB: preset.teamB,
    settings: { ...DEFAULT_SETTINGS, totalOvers: 20 },
    toss: {
      winnerTeamId: preset.teamA.id,
      winnerTeamName: preset.teamA.name,
      decision: 'bat',
    },
    currentInningsNumber: 1,
    innings1: inn1,
    innings2: null,
    targetRuns: null,
    status: 'in_progress',
    result: null,
    createdAt: now,
    updatedAt: now,
  };

  saveMatch(match);
  return match;
}
