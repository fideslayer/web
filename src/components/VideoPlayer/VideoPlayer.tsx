import { useRef, useState } from "react";
import "./video-player.css";

/** Formats seconds as a clock, for example 0:33. */
export function formatTime(seconds: number) {
  const whole = Math.floor(seconds);
  return `${Math.floor(whole / 60)}:${String(whole % 60).padStart(2, "0")}`;
}

// Swiss "Video player" molecule (Figma 53:462): poster with a play mark, chapter ticks, progress.
export function VideoPlayer({
  chapters,
  pauseLabel = "Pause",
  playLabel = "Play",
  src,
  title,
}: {
  chapters: string[];
  pauseLabel?: string;
  playLabel?: string;
  src: string;
  title: string;
}) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);
  const [time, setTime] = useState(0);
  const [duration, setDuration] = useState(0);

  function togglePlayback() {
    const video = videoRef.current;
    if (!video) return;
    if (video.paused) void video.play();
    else video.pause();
  }

  return (
    <figure className="video-player">
      {/* Bug evidence clips have no speech, so there is no caption track. */}
      <video
        className="video-player-media"
        onLoadedMetadata={(event) => setDuration(event.currentTarget.duration)}
        onPause={() => setPlaying(false)}
        onPlay={() => setPlaying(true)}
        onTimeUpdate={(event) => setTime(event.currentTarget.currentTime)}
        preload="metadata"
        ref={videoRef}
        src={src}
      />
      <button
        aria-label={`${playing ? pauseLabel : playLabel} ${title}`}
        aria-pressed={playing}
        className="video-player-control"
        onClick={togglePlayback}
        type="button"
      >
        {playing ? null : (
          <span aria-hidden="true" className="video-player-play" />
        )}
        <span className="video-player-title">{title}</span>
      </button>
      <figcaption aria-hidden="true" className="video-player-timeline">
        <span className="video-player-chapters">
          {chapters.map((chapter) => (
            <span className="video-player-chapter" key={chapter}>
              {chapter}
            </span>
          ))}
        </span>
        <progress
          className="video-player-track"
          max={duration || 1}
          value={time}
        />
        <span className="video-player-time">{formatTime(time)}</span>
      </figcaption>
    </figure>
  );
}
