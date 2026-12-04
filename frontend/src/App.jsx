import { useState, useEffect } from 'react';
import { fetchMaps } from './api/waldoApi';
import GameBoard from './components/GameBoard';

function App() {
	const [maps, setMaps] = useState([]);
	const [selectedMap, setSelectedMap] = useState(null);
	const [isLoading, setIsLoading] = useState(true);
	const [error, setError] = useState(null);

	useEffect(() => {
		fetchMaps()
			.then((data) => {
				setMaps(data);
				setIsLoading(false);
			})
			.catch((err) => {
				setError(err.message);
				setIsLoading(false);
			});
	}, []);

	if (selectedMap) {
		return <GameBoard map={selectedMap} onBack={() => setSelectedMap(null)} />;
	}
	return (
		<div className='min-h-screen bg-slate-950 text-slate-100 selection:bg-rose-500 selection:text-white'>
			<header className='border-b border-slate-800/80 bg-slate-900/60 backdrop-blur-md'>
				<div className='mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8'>
					<div className='flex items-center gap-3'>
						<span className='inline-flex h-10 w-10 items-center justify-center rounded-xl bg-rose-600 text-xl font-bold text-white shadow-lg shadow-rose-600/30'>
							W
						</span>
						<div>
							<h1 className='text-2xl font-extrabold tracking-tight text-white sm:text-3xl'>
								Where&apos;s Waldo?
							</h1>
							<p className='text-sm text-slate-400'>
								ステージを選んで、隠れているキャラクターをできるだけ速く見つけよう
							</p>
						</div>
					</div>
				</div>
			</header>
			<main className='mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8'>
				{error && (
					<div className='rounded-xl border border-rose-500/30 bg-rose-500/10 p-4 text-rose-300'>
						エラーが発生しました: {error}
					</div>
				)}
				{isLoading ? (
					<div className='grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3'>
						{[1, 2, 3].map((n) => (
							<div
								key={n}
								className='h-72 animate-pulse rounded-2xl border border-slate-800 bg-slate-900/50'
							/>
						))}
					</div>
				) : (
					<div className='grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3'>
						{maps.map((m) => (
							<button
								key={m.id}
								type='button'
								onClick={() => setSelectedMap(m)}
								className='group relative flex flex-col overflow-hidden rounded-2xl border border-slate-800 bg-slate-900 text-left transition-all duration-300 hover:-translate-y-1 hover:border-rose-500/50 hover:shadow-2xl hover:shadow-rose-500/10 focus:outline-none focus:ring-2 focus:ring-rose-500'
							>
								<div className='aspect-video w-full overflow-hidden bg-slate-800'>
									<img
										src={m.imageUrl}
										alt={m.title}
										className='h-full w-full object-cover transition-transform duration-300 group-hover:scale-105'
									/>
								</div>
								<div className='flex flex-1 flex-col justify-between p-5'>
									<div>
										<h2 className='text-lg font-bold text-white group-hover:text-rose-400 transition-colors'>
											{m.title}
										</h2>
										{m.characters && (
											<p className='mt-1 text-xs text-slate-400'>
												ターゲット： {m.characters.length}人
											</p>
										)}
									</div>
									<div className='mt-4 flex items-center text-xs font-semibold text-rose-400'>
										<span>プレイする</span>
										<span className='ml-1 transition-transform group-hover:translate-x-1'>→</span>
									</div>
								</div>
							</button>
						))}
					</div>
				)}
			</main>
		</div>
	);
}

export default App;
