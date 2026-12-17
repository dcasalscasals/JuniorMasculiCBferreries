const TEAM_ID = 10454;
const PHASES = {
  4200: { season: '2026', competition: 'IB-RED Interilles', group: 'Grup B-1', competitionPage: 1463 },
  4340: { season: '2027', competition: 'Fase Final IB-RED', group: 'G.5', competitionPage: 1513 }
};
const MATCHES_URL = process.env.FBIB_MATCHES_URL || 'https://esb.optimalwayconsulting.com/fbib/1/jR4rgA5K6Chhh5vyfrxo9wTScdg2NT7K/Match/getByTeamAllSeason/10454';
const TEAM_STATS_URL = 'https://msstats.optimalwayconsulting.com/v1/fbib/team-stats/team/10454/season';

function decodeMatches(payload) {
  if (payload && typeof payload === 'object') return payload;
  const text = String(payload || '').trim();
  try { return JSON.parse(text); } catch {}
  try { return JSON.parse(Buffer.from(text, 'base64').toString('utf8')); } catch {}
  throw new Error('La respuesta de FBIB no contiene JSON reconocible');
}

function numberOrNull(value) {
  if (value === null || value === undefined || value === '') return null;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : null;
}

function mapMatch(match) {
  const home = Number(match.idLocalTeam) === TEAM_ID;
  const played = match.idMatchResult !== null && match.idMatchResult !== undefined && match.idMatchResult !== '';
  const localScore = numberOrNull(match.localScore);
  const visitorScore = numberOrNull(match.visitorScore);
  const groupId = Number(match.idGroup);
  const phase = PHASES[groupId] || {};
  const quarterScores = [1, 2, 3, 4].map(period => {
    const local = numberOrNull(match[`localScoreP${period}`]);
    const visitor = numberOrNull(match[`visitorScoreP${period}`]);
    return local === null || visitor === null ? null : { period, local, visitor };
  }).filter(Boolean);
  return {
    id: match.universallyid || match.idMatch,
    matchId: String(match.idMatch || ''),
    date: match.matchDay || match.date || '',
    round: match.numMatchDay || '',
    opponent: (home ? match.nameVisitorTeam : match.nameLocalTeam) || 'Rival por confirmar',
    home,
    teamScore: played ? (home ? localScore : visitorScore) : null,
    opponentScore: played ? (home ? visitorScore : localScore) : null,
    status: played ? 'jugado' : 'pendiente',
    played,
    venue: match.nameField || '',
    competitionId: Number(match.idCompetition),
    groupId,
    season: phase.season || String(match.season || ''),
    competition: phase.competition || match.nameCompetition || '',
    groupName: phase.group || match.nameGroup || '',
    competitionPage: phase.competitionPage || null,
    quarterScores,
    matchUrl: match.idMatch ? `https://www.fbib.es/partido/${encodeURIComponent(match.idMatch)}` : ''
  };
}

function mapPlayer(player) {
  return {
    name: player.name || player.namePlayer || 'Jugador', dorsal: player.dorsal ?? '', uuid: player.uuid || '',
    games: Number(player.matchesPlayed || 0), minutes: Number(player.timePlayed || 0), points: Number(player.totalScore || 0),
    twoMade: Number(player.sumShotsOfTwoSuccessful || 0), twoAttempted: Number(player.sumShotsOfTwoAttempted || 0),
    threeMade: Number(player.sumShotsOfThreeSuccessful || 0), threeAttempted: Number(player.sumShotsOfThreeAttempted || 0),
    ftMade: Number(player.sumShotsOfOneSuccessful || 0), ftAttempted: Number(player.sumShotsOfOneAttempted || 0),
    rebounds: Number(player.sumRebounds || 0), assists: Number(player.sumAssists || 0), steals: Number(player.sumSteals || 0),
    blocks: Number(player.sumBlocks || player.sumBlock || 0), turnovers: Number(player.sumLost || 0),
    fouls: Number(player.sumFouls || 0), efficiency: Number(player.sumValoration || 0),
    pointsPerGame: Number(player.totalScoreAvgByMatch || 0)
  };
}

async function fetchJson(url) {
  const response = await fetch(url, { headers: { accept: 'application/json' }, signal: AbortSignal.timeout(15000) });
  if (!response.ok) throw new Error(`FBIB respondió ${response.status}`);
  return response.json();
}

export async function getMatchDetail(id) {
  const url = `https://msstats.optimalwayconsulting.com/v1/fbib/getJsonWithMatchStats/${encodeURIComponent(id)}`;
  return fetchJson(url);
}

export async function getLiveData(groupId = 4200) {
  const phase = PHASES[groupId] || PHASES[4200];
  const [matchesResult, playersResult] = await Promise.allSettled([
    fetch(MATCHES_URL, {
    headers: { accept: 'application/json, text/plain, */*' },
    signal: AbortSignal.timeout(15000)
    }).then(async response => {
      if (!response.ok) throw new Error(`Calendario FBIB respondió ${response.status}`);
      return decodeMatches(await response.text());
    }),
    fetchJson(`${TEAM_STATS_URL}/${phase.season}`)
  ]);
  if (matchesResult.status === 'rejected') throw matchesResult.reason;
  const payload = matchesResult.value;
  const raw = Array.isArray(payload) ? payload : (payload.messageData || payload.data || payload.matches || []);
  if (!Array.isArray(raw)) throw new Error('FBIB no devolvió una lista de partidos');
  const matches = raw
    .filter(match => Number(match.idLocalTeam) === TEAM_ID || Number(match.idVisitorTeam) === TEAM_ID)
    .map(mapMatch)
    .sort((a, b) => String(a.date).localeCompare(String(b.date)) || Number(a.round) - Number(b.round));
  const playersPayload = playersResult.status === 'fulfilled' ? playersResult.value : null;
  const players = playersPayload && Array.isArray(playersPayload.players) ? playersPayload.players.map(mapPlayer) : [];
  const errors = playersResult.status === 'rejected' ? [`No se pudieron cargar las estadísticas individuales de ${phase.season}`] : [];
  return {
    team: { id: TEAM_ID, name: 'CB Ferreries' },
    matches,
    players,
    errors,
    updatedAt: new Date().toISOString()
  };
}

export { MATCHES_URL, PHASES };
