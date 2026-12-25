import { supabase } from "./supabase";

export type Stats = {
  id: string;
  name: string;
  games: number;
  wins: number;
  winRate: number;
};

// Supabase entrega los datos por tandas, así que las pedimos todas
async function getParticipations() {
  const rows: { player_id: string; is_winner: boolean }[] = [];
  for (let from = 0; ; from += 1000) {
    const { data, error } = await supabase
      .from("match_participants")
      .select("player_id, is_winner")
      .order("match_id")
      .order("player_id")
      .range(from, from + 999);
    if (error) throw new Error(error.message);
    rows.push(...data);
    if (data.length < 1000) return rows;
  }
}

export async function getRanking() {
  const players = await supabase.from("players").select("id, name").eq("archived", false);
  const settings = await supabase.from("settings").select("min_games").single();
  if (players.error || settings.error) throw new Error("No se pudo leer la base de datos");
  const rows = await getParticipations();

  const all: Stats[] = players.data.map((p) => {
    const mine = rows.filter((r) => r.player_id === p.id);
    const wins = mine.filter((r) => r.is_winner).length;
    const games = mine.length;
    return { ...p, games, wins, winRate: games ? (wins / games) * 100 : 0 };
  });

  // Más Win Rate, luego más victorias, luego menos partidas
  all.sort((a, b) => b.winRate - a.winRate || b.wins - a.wins || a.games - b.games);

  const min: number = settings.data.min_games;
  return {
    min,
    official: all.filter((p) => p.games >= min),
    provisional: all.filter((p) => p.games < min),
  };
}