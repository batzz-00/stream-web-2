import { useEffect, useState } from "preact/hooks";
import { StreamApi } from "./api/stream-api";
import { config } from "./config";
import { StreamCard } from "./components/stream-card";
import { StreamPlayer } from "./components/stream-player";
import type { StreamWithActivity } from "./types/stream";

const streamApi = new StreamApi(config.apiUrl);

export function App() {
	const [streams, setStreams] = useState<StreamWithActivity[]>([]);
	const [activeStreams, setActiveStreams] = useState<string[]>([]);
	const [loading, setLoading] = useState(true);
	const [error, setError] = useState<string | null>(null);

	const fetchStreams = async () => {
		try {
			const data = await streamApi.getStreamStatus();
			setStreams(data);
			setError(null);
		} catch (err) {
			setError("Failed to fetch streams");
			console.error(err);
		} finally {
			setLoading(false);
		}
	};

	useEffect(() => {
		fetchStreams();
		const interval = setInterval(fetchStreams, 5000);
		return () => clearInterval(interval);
	}, []);

	const handleStreamClick = (streamKey: string) => {
		if (activeStreams.includes(streamKey)) {
			setActiveStreams(activeStreams.filter((key) => key !== streamKey));
		} else {
			setActiveStreams([...activeStreams, streamKey]);
		}
	};

	const handleCloseStream = (streamKey: string) => {
		setActiveStreams(activeStreams.filter((key) => key !== streamKey));
	};

	const getGridClasses = (count: number) => {
		if (count === 1) return "grid-cols-1";
		if (count === 2) return "grid-cols-1 md:grid-cols-2";
		if (count <= 4) return "grid-cols-1 md:grid-cols-2 lg:grid-cols-2";
		return "grid-cols-1 md:grid-cols-2 lg:grid-cols-3";
	};

	const getStreamHeight = (count: number) => {
		if (count === 1) return "h-[calc(100vh-120px)]";
		if (count <= 4) return "h-[500px]";
		return "h-[400px]";
	};

	if (loading) {
		return (
			<div class="min-h-screen flex items-center justify-center">
				<div class="text-center">
					<span className="icon-[material-symbols--progress-activity] animate-spin text-[--color-accent] mx-auto mb-4 size-12" />
					<p class="text-[--color-text-secondary]">Loading streams...</p>
				</div>
			</div>
		);
	}

	if (error) {
		return (
			<div class="min-h-screen flex items-center justify-center">
				<div class="text-center">
					<span className="icon-[material-symbols--alert--circle text-red-500 mx-auto mb-4  size-12" />
					<p class="text--color-text-primary] mb-4">{error}</p>
					<button
						type="button"
						onClick={fetchStreams}
						class="px-4 py-2 bg--color-accent] hover:bg--color-accent-hover] rounded-lg transition-colors"
					>
						Retry
					</button>
				</div>
			</div>
		);
	}

	const activeStreamsList = streams.filter((s) => s.isActive);

	if (activeStreams.length > 0) {
		const gridClasses = getGridClasses(activeStreams.length);
		const streamHeight = getStreamHeight(activeStreams.length);

		return (
			<div class="min-h-screen p-4">
				<div class="max-w-full mx-auto">
					<div class="mb-4 flex items-center justify-between">
						<h1 class="text-2xl font-bold text-[var(--color-text-primary)]">
							Viewing {activeStreams.length} Stream
							{activeStreams.length !== 1 ? "s" : ""}
						</h1>
						<button
							type="button"
							onClick={() => setActiveStreams([])}
							class="px-4 py-2 bg-[var(--color-surface)] hover:bg-[var(--color-surface-hover)] border border-[var(--color-border)] rounded-lg transition-colors flex items-center gap-2"
						>
							<span className="icon-[material-symbols--grid-view-rounded] w-[20px] h-[20px]" />
							Back to Grid
						</button>
					</div>

					<div class={`grid gap-4 ${gridClasses}`}>
						{activeStreams.map((streamKey) => (
							<div key={streamKey} class={streamHeight}>
								<StreamPlayer
									streamKey={streamKey}
									onClose={() => handleCloseStream(streamKey)}
								/>
							</div>
						))}
					</div>

					{activeStreams.length < activeStreamsList.length && (
						<div class="mt-6">
							<h2 class="text-lg font-semibold text-[var(--color-text-primary)] mb-4">
								Available Streams
							</h2>
							<div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
								{activeStreamsList
									.filter((stream) => !activeStreams.includes(stream.streamKey))
									.map((stream) => (
										<StreamCard
											key={stream.streamKey}
											stream={stream}
											onClick={() => handleStreamClick(stream.streamKey)}
										/>
									))}
							</div>
						</div>
					)}
				</div>
			</div>
		);
	}

	return (
		<div class="min-h-screen p-6 flex items-center justify-center">
			<div class="w-9/10 p-[10px] m-auto">
				<div class="mb-8 flex items-center justify-between">
					<div>
						<h1 class="text-3xl font-bold text-[var(--color-text-primary)] mb-2">
							Streams
						</h1>
						<p class="text-[var(--color-text-secondary)]">
							{activeStreamsList.length} active stream
							{activeStreamsList.length !== 1 ? "s" : ""}
						</p>
					</div>
					<button
						onClick={fetchStreams}
						class="px-4 py-2 bg-[var(--color-surface)] hover:bg-[var(--color-surface-hover)] border border-[var(--color-border)] rounded-lg transition-colors flex items-center gap-2"
					>
						<span className="icon-[material-symbols--refresh] w-[20px] h-[20px]" />
						Refresh
					</button>
				</div>

				{activeStreamsList.length === 0 ? (
					<div class="text-center py-16">
						<span className="icon-[material-symbols--video-library-outline] text-[var(--color-text-secondary)] mx-auto mb-4 size-[64px]" />
						<p class="text-xl text-[var(--color-text-secondary)]">
							No active streams at the moment
						</p>
					</div>
				) : (
					<div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
						{activeStreamsList.map((stream) => (
							<StreamCard
								key={stream.streamKey}
								stream={stream}
								onClick={() => handleStreamClick(stream.streamKey)}
							/>
						))}
					</div>
				)}

				{streams.length > activeStreamsList.length && (
					<div class="mt-8">
						<h2 class="text-xl font-semibold text-[var(--color-text-primary)] mb-4">
							Inactive Streams
						</h2>
						<div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 opacity-50">
							{streams
								.filter((stream) => !stream.isActive)
								.map((stream) => (
									<StreamCard
										key={stream.streamKey}
										stream={stream}
										onClick={() => handleStreamClick(stream.streamKey)}
									/>
								))}
						</div>
					</div>
				)}
			</div>
		</div>
	);
}
