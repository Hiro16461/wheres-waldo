import { useState, useRef, useEffect } from 'react';

const FALLBACK_CHARACTERS = [
	{ id: 'waldo', name: 'ウォーリー' },
	{ id: 'wenda', name: 'ウェンダ' },
	{ id: 'wizard', name: '魔法使い' },
];

const GameBoard = ({ map, onBack }) => {
	const containerRef = useRef(null);

	const [target, setTarget] = useState(null);
	const [foundCharacters, setFoundCharacters] = useState([]);
	const [feedback, setFeedback] = useState(null);

	const characters = map?.characters?.length
		? map.characters
		: FALLBACK_CHARACTERS;
	const remainingCharacters = characters.filter(
		(char) => !foundCharacters.some((found) => found.id === char.id),
	);

	useEffect(() => {
		const handleOutsideClick = (e) => {
			if (containerRef.current && !containerRef.current.contains(e.target)) {
				setTarget(null);
			}
		};
		document.addEventListener('mousedown', handleOutsideClick);
		return () => document.removeEventListener('mousedown', handleOutsideClick);
	}, []);

	const showFeedback = (message, type = 'info') => {
		setFeedback({ message, type });
		setTimeout(() => setFeedback(null), 2500);
	};

	const handleImageClick = (e) => {
		const rect = e.currentTarget.getBoundingClientRect();
		const x = e.clientX - rect.left;
		const y = e.clientY - rect.top;

		const normX = x / rect.width;
		const normY = y / rect.height;

		setTarget({ x, y, normX, normY });
	};

	const handleSelectCharacter = (character) => {
		if (!target) return;
		const isCorrect = true;
		if (isCorrect) {
			setFoundCharacters((prev) => [
				...prev,
				{
					id: character.id,
					name: character.name,
					normX: target.normX,
					normY: target.normY,
				},
			]);
			showFeedback(`${character.name}を見つけました！`, 'success');
		} else {
			showFeedback(`ここには${character.name}はいません`, 'error');
		}
		setTarget(null);
	};

	const isRightHalf = target ? target.normX > 0.5 : false;
	const isBottomHalf = target ? target.normY > 0.65 : false;

	return (
		<div className='min-h-screen bg-slate-950 text-slate-100'>
			<header className='sticky top-0 z-20 border-b border-slate-800 bg-slate-900/90 backdrop-blur'>
				<div className='mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-3'>
					<div className='flex items-center gap-3'>
						<button
							type='button'
							onClick={onBack}
							className='rounded-lg border border-slate-700 bg-slate-800 px-3 py-1.5 text-sm font-medium text-slate-200 transition hover:bg-slate-700'
						>
							← ステージ一覧
						</button>
						<h1 className='text-lg font-bold text-white'>
							{map?.title ?? 'ステージ'}
						</h1>
					</div>
					<div className='flex flex-wrap items-center gap-2'>
						{characters.map((char) => {
							const isFound = foundCharacters.some((f) => f.id === char.id);
							return (
								<span
									key={char.id}
									className={`rounded-full px-3 py-1 text-xs font-semibold transition ${isFound ? 'bg-emerald-500/20 text-emerald-300 line-through' : 'bg-slate-800 text-slate-200 ring-1 ring-slate-700'}`}
								>
									{char.name}
								</span>
							);
						})}
					</div>
				</div>
			</header>

			<main className='mx-auto max-w-6xl px-4 py-6'>
				{feedback && (
					<div
						className={`mb-4 rounded-xl border px-4 py-2.5 text-sm font-medium ${
							feedback.type === 'success'
								? 'border-emerald-500/40 bg-emerald-500/15 text-emerald-200'
								: 'border-rose-500/40 bg-rose-500/15 text-rose-200'
						}`}
					>
						{feedback.message}
					</div>
				)}
				<div className='overflow-x-auto rounded-2xl border border-slate-800 bg-slate-900 p-2 shadow-2xl'>
					<div
						ref={containerRef}
						className='relative inline-block w-full select-none'
					>
						<img
							src={map?.imageUrl}
							alt={map?.title ?? 'ゲームマップ'}
							onClick={handleImageClick}
							className='block h-auto w-full cursor-crosshair rounded-xl'
						/>
						{foundCharacters.map((found) => (
							<div
								key={found.id}
								style={{
									left: `${found.normX * 100}%`,
									top: `${found.normY * 100}%`,
								}}
								className='pointer-events-none absolute z-10 -translate-x-1/2 -translate-y-1/2'
							>
								<div className='flex h-9 w-9 items-center justify-center rounded-full border-2 border-white bg-emerald-500/90 text-xs font-bold text-white shadow-lg'>
									✓
								</div>
								<span className='mt-1 block whitespace-nowrap rounded bg-slate-950/85 px-1.5 py-0.5 text-center text-[10px] font-semibold text-emerald-300'>
									{found.name}
								</span>
							</div>
						))}

						{target && (
							<div
								style={{ left: `${target.x}px`, top: `${target.y}px` }}
								className='absolute z-20'
							>
								<div className='h-14 w-14 -translate-x-1/2 -translate-y-1/2 rounded-lg border-2 border-dashed border-amber-300 bg-amber-400/15 shadow-[0_0_0_2px_rgba(15,23, 42, 0/65)]'>
									<div
										className={`w-44 overflow-hidden rounded-xl border border-slate-700 bg-slate-900/95 py-1 shadow-2xl backdrop-blur ${isRightHalf ? 'right-8' : 'left-8'} ${isBottomHalf ? 'bottom-8' : 'top-8'} absolute`}
									>
										<div className='border-b border-slate-800 px-3 py-1.5 text-[11px] font-semibold text-slate-400'>
											誰を見つけましたか？
										</div>
										{remainingCharacters.length > 0 ? (
											remainingCharacters.map((char) => (
												<button
													key={char.id}
													type='button'
													onClick={() => handleSelectCharacter(char)}
													className='flex w-full items-center justify-between px-3 py-2 text-left text-sm font-medium text-slate-100 transition hover:bg-rose-600 hover:text-white'
												>
													<span>{char.name}</span>
													<span className='text-xs opacity-70'>選択</span>
												</button>
											))
										) : (
											<div className='px-3 py-2 text-xs text-emerald-300'>全員見つけました！</div>
										)}
									</div>
								</div>
							</div>
						)}
					</div>
				</div>
			</main>
		</div>
	);
};
export default GameBoard;
