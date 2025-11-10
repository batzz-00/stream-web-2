import { useEffect, useRef, useState } from "preact/hooks";
import { WhepClient } from "../api/whep-client";
import { config } from "../config";

interface StreamPlayerProps {
	streamKey: string;
	onClose?: () => void;
}

export function StreamPlayer({ streamKey, onClose }: StreamPlayerProps) {
	const videoRef = useRef<HTMLVideoElement>(null);
	const clientRef = useRef<WhepClient | null>(null);
	const [hasSignal, setHasSignal] = useState(false);
	const [connectFailed, setConnectFailed] = useState(false);
	const [isPlaying, setIsPlaying] = useState(true);

	useEffect(() => {
		const initConnection = async () => {
			const client = new WhepClient();
			clientRef.current = client;

			client.onSignal(() => setHasSignal(true));
			client.onError((error) => {
				console.error("WHEP connection error:", error);
				setConnectFailed(true);
			});

			if (videoRef.current) {
				client.setVideoElement(videoRef.current);
			}

			try {
				await client.connect(streamKey, config.apiUrl);
			} catch (error) {
				console.error("Failed to connect:", error);
				setConnectFailed(true);
			}
		};

		initConnection();

		return () => {
			clientRef.current?.close();
			clientRef.current = null;
		};
	}, [streamKey]);

	const togglePlayPause = () => {
		if (videoRef.current) {
			if (videoRef.current.paused) {
				videoRef.current.play();
				setIsPlaying(true);
			} else {
				videoRef.current.pause();
				setIsPlaying(false);
			}
		}
	};

	const toggleFullscreen = () => {
		videoRef.current?.requestFullscreen();
	};

	return (
		<div class="relative w-full h-full bg-black rounded-lg overflow-hidden group">
			{connectFailed && (
				<div class="absolute top-0 left-0 right-0 bg-red-600 text-white text-center py-2 z-20">
					Failed to connect to stream
				</div>
			)}

			{!hasSignal && !connectFailed && (
				<div class="absolute inset-0 flex items-center justify-center z-10 bg-black/40">
					<div class="text-center">
						<div class="animate-pulse text-xl text-white">
							Loading {streamKey}...
						</div>
					</div>
				</div>
			)}

			<video ref={videoRef} autoPlay muted playsInline class="w-full h-full" />

			<div class="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 to-transparent p-4 opacity-0 group-hover:opacity-100 transition-opacity duration-300 z-10">
				<div class="flex items-center justify-between">
					<div class="flex items-center gap-4">
						<button
							type="button"
							onClick={togglePlayPause}
							class="text-white hover:text-blue-400 transition-colors"
						>
							<span
								className={`${isPlaying ? "icon-[material-symbols--pause]" : "icon-[material-symbols--play-arrow-rounded]"} animate-spin text-[--color-accent] mx-auto mb-4 size-8`}
							/>
						</button>

						<span class="text-white font-medium">{streamKey}</span>
					</div>

					<div class="flex items-center gap-2">
						<button
							type="button"
							onClick={toggleFullscreen}
							class="text-white hover:text-blue-400 transition-colors"
						>
							<span className="icon-[material-symbols--fullscreen] animate-spin text-[--color-accent] mx-auto mb-4 size-7" />
						</button>

						{onClose && (
							<button
								type="button"
								onClick={onClose}
								class="text-white hover:text-red-500 transition-colors"
							>
								<span className="icon-[material-symbols--close] animate-spin text-[--color-accent] mx-auto mb-4 size-7" />
							</button>
						)}
					</div>
				</div>
			</div>
		</div>
	);
}
