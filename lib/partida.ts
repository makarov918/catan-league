export function readResult(form: FormData) {
  const players = form.getAll("player").map(String);
  const places = form.getAll("place").map(Number);
  const size = players.length;
  const ok =
    size >= 3 && size <= 6 && places.length === size &&
    players.every(Boolean) && new Set(players).size === size &&
    places.every((p) => p >= 1) &&
    places.filter((p) => p === 1).length === 1 &&
    Math.max(...places) === new Set(places).size;
  return ok ? { p_players: players, p_places: places } : null;
}