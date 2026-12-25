import { supabase } from "./supabase";

const POINTS: Record<number, number[]> = {
  3: [10, 5, 1], 4: [10, 6, 3, 1], 5: [10, 7, 4, 2, 1], 6: [10, 7, 5, 3, 2, 1],
};
type Row = { match_id: string; player_id: string; place: number };

export type Stats = {
  id: string; name: string; archived: boolean; games: number; wins: number;
  winRate: number; average: number; difficulty: number; rivals: string;
};

export async function getRanking() {
  const players = await supabase.from("players").select("id, name, archived");
  const settings = await supabase.from("settings").select("min_games, season_start").single();
  if (players.error || settings.error) throw new Error("No se pudo leer la base de datos");

  const start: string = settings.data.season_start;
  const limit = new Date(start);
  limit.setUTCMonth(limit.getUTCMonth() + 6);
  const end = limit.toISOString().slice(0, 10);

  const rows: Row[] = [];
  for (let from = 0; ; from += 1000) {
    const { data, error } = await supabase
      .from("match_participants")
      .select("match_id, player_id, place, matches!inner(played_at)")
      .not("place", "is", null)
      .gte("matches.played_at", start)
      .lt("matches.played_at", end)
      .order("match_id")
      .order("player_id")
      .range(from, from + 999);
    if (error) throw new Error(error.message);
    rows.push(...(data as unknown as Row[]));
    if (data.length < 1000) break;
  }

  const base = players.data.map((p) => {
    const mine = rows.filter((r) => r.player_id === p.id);
    const games = mine.length;
    const wins = mine.filter((r) => r.place === 1).length;
    const points = mine.reduce((sum, r) => {
      const size = rows.filter((x) => x.match_id === r.match_id).length;
      return sum + POINTS[size][r.place - 1];
    }, 0);
    return {
      id: p.id as string, name: p.name as string, archived: p.archived as boolean,
      mine, games, wins,
      winRate: games ? (wins / games) * 100 : 0,
      average: games ? points / games : 0,
    };
  });

  const all: Stats[] = base.map(({ mine, ...p }) => {
    const matches = new Set(mine.map((r) => r.match_id));
    const faced = rows.filter((r) => matches.has(r.match_id) && r.player_id !== p.id);
    const counts: Record<string, number> = {};
    let total = 0;
    for (const r of faced) {
      const rival = base.find((b) => b.id === r.player_id);
      if (!rival) continue;
      counts[rival.name] = (counts[rival.name] ?? 0) + 1;
      total += rival.average;
    }
    return {
      ...p,
      difficulty: faced.length ? total / faced.length : 0,
      rivals: Object.entries(counts).map(([n, c]) => `${n} ×${c}`).join(", "),
    };
  });

  const active = all.filter((p) => !p.archived);
  active.sort((a, b) => b.average - a.average || b.winRate - a.winRate || b.wins - a.wins);
  const min: number = settings.data.min_games;

  return {
    min, start, end,
    official: active.filter((p) => p.games >= min),
    provisional: active.filter((p) => p.games < min),
    byWinRate: active.filter((p) => p.games > 0).sort((a, b) => b.winRate - a.winRate || b.wins - a.wins),
  };
}