import { getMatchDetail } from '../lib/fbib.mjs';
import snapshots from '../data/match-snapshots.mjs';

function fromSnapshot(snapshot) {
  const teams = (snapshot?.data?.teams || []).map(team => ({
    teamIdExtern: Number(team.id), name: team.name, data: team.stats || {}, periods: team.periods || [],
    totalRebounds: team.stats?.rebounds, totalAssists: team.stats?.assists,
    totalLost: team.stats?.lost, totalFouls: team.stats?.faults,
    players: (team.players || []).map(player => ({
      name: player.name, dorsal: player.number, timePlayed: player.minutes, gamePlayed: player.played ? 1 : 0,
      starting: player.starter, data: player.stats || {}, periods: player.periods || [], inOutsList: player.inOutsList || []
    }))
  }));
  const count = Math.min(...teams.map(team => team.periods.length));
  let local = 0, visit = 0;
  const score = Array.from({ length: Number.isFinite(count) ? count : 0 }, (_, index) => {
    local += Number(teams[0]?.periods[index]?.score || 0);
    visit += Number(teams[1]?.periods[index]?.score || 0);
    return { period: index + 1, local, visit };
  });
  return { teams, score, individualStatsAvailable: teams.some(team => team.players.length > 0), snapshot: true };
}

function toClientShape(raw) {
  const teams = raw?.teams || [];
  if (!teams.length) throw new Error('El acta no contiene equipos ni estadísticas');
  const count = Math.min(...teams.map(team => Array.isArray(team.periods) ? team.periods.length : 0));
  let local = 0, visit = 0;
  const score = Array.from({ length: Number.isFinite(count) ? count : 0 }, (_, index) => {
    local += Number(teams[0]?.periods?.[index]?.score || 0);
    visit += Number(teams[1]?.periods?.[index]?.score || 0);
    return { period: index + 1, local, visit };
  });
  return { ...raw, score, individualStatsAvailable: teams.some(team => Array.isArray(team.players) && team.players.length > 0) };
}

export default async function handler(request, response) {
  const id = String(request.query?.id || '');
  if (!/^[a-zA-Z0-9_-]{8,64}$/.test(id)) {
    response.status(400).json({ error: 'Identificador de partido no válido' });
    return;
  }
  try {
    let data;
    try {
      data = toClientShape(await getMatchDetail(id));
    } catch (error) {
      const cached = snapshots[id];
      if (!cached) throw error;
      data = fromSnapshot(cached);
      data.snapshotDate = cached.checked || null;
    }
    response.setHeader('Cache-Control', 'public, max-age=60, s-maxage=300, stale-while-revalidate=300');
    response.status(200).json(data);
  } catch (error) {
    response.status(502).json({ error: 'No se pudo obtener el acta de FBIB', detail: error.message });
  }
}
