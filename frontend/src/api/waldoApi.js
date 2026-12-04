const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';

export async function fetchMaps() {
	const res = await fetch(`${API_BASE}/maps`);
	if (!res.ok) throw new Error('マップの取得に失敗しました');
	return res.json();
}

export async function fetchMapById(mapId) {
	const res = await fetch(`${API_BASE}/maps/${encodeURIComponent(mapId)}`);
	if (!res.ok) throw new Error('マップ詳細の取得に失敗しました');
	return res.json();
}

export async function startSession(mapId) {
	const res = await fetch(`${API_BASE}/sessions`, {
		method: 'POST',
		headers: { 'Content-Type': 'application/json' },
		body: JSON.stringify({ mapId }),
	});
	if (!res.ok) throw new Error('ゲームセッションの開始に失敗しました');
	return res.json();
}

export async function validateGuess({ sessionId, characterId, x, y }) {
	const res = await fetch(`${API_BASE}/validate`, {
		method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({sessionId, characterId, x, y})
    });
    if (!res.ok) throw new Error('判定リクエストに失敗しました');
    return res.json();
}

export async function fetchScores(mapId) {
    const query = mapId ? `?mapId=${encodeURIComponent(mapId)}` : "";
    const res = await fetch(`${API_BASE}/scores${query}`)
    if (!res.ok) throw new Error('ランキングの取得に失敗しました');
    return res.json();
}

export async function submitScore({sessionId, playerName}) {
    const res = await fetch(`${API_BASE}/scores`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({sessionId, playerName})
    })
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'スコアの保存に失敗しました');
    return data
}
