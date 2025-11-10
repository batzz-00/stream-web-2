import type { StreamWithActivity } from "../types/stream";

interface StreamCardProps {
	stream: StreamWithActivity;
	onClick: () => void;
}

export function StreamCard({ stream, onClick }: StreamCardProps) {
	const hasVideo = stream.videoStreams.length > 0;
	const hasAudio = stream.audioPacketsReceived > 0;

	return (
		<div
			onClick={onClick}
			class="bg-[var(--color-surface)] border border-[var(--color-border)] rounded-lg p-6 cursor-pointer transition-all duration-200 hover:bg-[var(--color-surface-hover)] hover:border-[var(--color-accent)]"
		>
			<div class="flex items-center justify-between mb-4">
				<h3 class="text-xl font-semibold text-[var(--color-text-primary)]">
					{stream.streamKey}
				</h3>
				<div class="flex gap-2">
					{hasVideo && (
						<span className="icon-[material-symbols--video-library-outline] text-[--color-accent] mx-auto mb-4 size-6" />
					)}
					{hasAudio && (
						<span className="icon-[material-symbols--volume-up] text-[--color-accent] mx-auto mb-4 size-12" />
					)}
				</div>
			</div>

			<div class="space-y-2 text-sm text-[var(--color-text-secondary)]">
				{stream.videoStreams.length > 0 && (
					<div class="flex items-center gap-2">
						<span className="icon-[material-symbols--video-library-outline] animate-spin text-[--color-accent] mx-auto mb-4 size-3" />
						<span>{stream.videoStreams.length} video stream(s)</span>
					</div>
				)}

				{stream.audioPacketsReceived > 0 && (
					<div class="flex items-center gap-2">
						<span className="icon-[material-symbols--airwave] text-[--color-accent] mx-auto mb-4 size-3" />
						<span>
							{stream.audioPacketsReceived.toLocaleString()} audio packets
						</span>
					</div>
				)}

				{stream.whepSessions.length > 0 && (
					<div class="flex items-center gap-2">
						<span className="icon-[material-symbols--groups]  text-[--color-accent] mx-auto mb-4 size-3" />
						<span>{stream.whepSessions.length} viewer(s)</span>
					</div>
				)}
			</div>

			<div class="mt-4 flex items-center justify-between">
				<span class="text-xs text-[var(--color-text-secondary)]">
					Started: {new Date(stream.firstSeenEpoch * 1000).toLocaleString()}
				</span>
				{stream.isActive && (
					<span class="flex items-center gap-1 text-xs font-medium text-[var(--color-accent)]">
						<span class="w-2 h-2 bg-[var(--color-accent)] rounded-full animate-pulse"></span>
						LIVE
					</span>
				)}
			</div>
		</div>
	);
}
