"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import type { Beat } from "@/content/beats";
import { audioUrl } from "./audioUrl";

type PlayerState = {
  current: Beat | null;
  playing: boolean;
  volume: number;
  muted: boolean;
  repeat: boolean;
  hasPrev: boolean;
  hasNext: boolean;
  /** The page the beat was started from (its pack), so the player can lead back there. */
  origin: string | null;
  /** Play a beat. `queue` is the list it belongs to, for next, previous and moving on at the end;
   *  `from` is the page it was started on. */
  play: (beat: Beat, queue?: Beat[], from?: string) => void;
  toggle: () => void;
  seek: (seconds: number) => void;
  next: () => void;
  prev: () => void;
  setVolume: (volume: number) => void;
  toggleMute: () => void;
  toggleRepeat: () => void;
  /** Stop the music and put the player bar away. */
  close: () => void;
};

const PlayerContext = createContext<PlayerState | null>(null);

// The position in the beat changes several times a second, so it has a context of its own: only the
// player bar listens to it, and the rest of the page does not re-render as the beat plays.
type PlayerTime = { time: number; duration: number };
const PlayerTimeContext = createContext<PlayerTime>({ time: 0, duration: 0 });

const VOLUME_KEY = "ain-volume";
const playable = (list: Beat[]) => list.filter((b) => b.src);

// One audio element for the whole page, so a beat keeps playing while the visitor scrolls.
export function PlayerProvider({ children }: { children: ReactNode }) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [current, setCurrent] = useState<Beat | null>(null);
  const [queue, setQueue] = useState<Beat[]>([]);
  const [origin, setOrigin] = useState<string | null>(null);
  const [playing, setPlaying] = useState(false);
  const [time, setTime] = useState(0);
  const [duration, setDuration] = useState(0);
  // The volume the visitor chose last time, if the browser kept it. The player bar only renders
  // after a beat is played, so reading storage here never changes the server-rendered page.
  const [volume, setVolumeState] = useState(() => {
    if (typeof window === "undefined") return 0.8;
    try {
      const saved = Number(window.localStorage.getItem(VOLUME_KEY));
      return saved > 0 && saved <= 1 ? saved : 0.8;
    } catch {
      return 0.8;
    }
  });
  const startVolume = useRef(volume);
  const [muted, setMuted] = useState(false);
  const [repeat, setRepeat] = useState(false);

  // The latest queue, current beat and repeat setting, for the "ended" handler.
  const live = useRef({ queue, current, repeat });
  useEffect(() => {
    live.current = { queue, current, repeat };
  }, [queue, current, repeat]);

  const load = useCallback((beat: Beat) => {
    const audio = audioRef.current;
    if (!audio || !beat.src) return;
    audio.src = audioUrl(beat.src);
    setCurrent(beat);
    setTime(0);
    setDuration(0);
    void audio.play().catch(() => setPlaying(false));
  }, []);

  useEffect(() => {
    const audio = new Audio();
    audio.preload = "metadata";
    audio.volume = startVolume.current;
    audioRef.current = audio;

    const onTime = () => setTime(audio.currentTime);
    const onMeta = () => setDuration(Number.isFinite(audio.duration) ? audio.duration : 0);
    const onPlay = () => setPlaying(true);
    const onPause = () => setPlaying(false);
    const onEnded = () => {
      const { queue: q, current: c, repeat: r } = live.current;
      if (r) {
        audio.currentTime = 0;
        void audio.play().catch(() => setPlaying(false));
        return;
      }
      const list = playable(q);
      const i = c ? list.findIndex((b) => b.slug === c.slug) : -1;
      const following = list[i + 1];
      if (following) load(following);
      else setPlaying(false);
    };
    audio.addEventListener("timeupdate", onTime);
    audio.addEventListener("loadedmetadata", onMeta);
    audio.addEventListener("durationchange", onMeta);
    audio.addEventListener("play", onPlay);
    audio.addEventListener("pause", onPause);
    audio.addEventListener("ended", onEnded);
    return () => {
      audio.pause();
      audio.removeEventListener("timeupdate", onTime);
      audio.removeEventListener("loadedmetadata", onMeta);
      audio.removeEventListener("durationchange", onMeta);
      audio.removeEventListener("play", onPlay);
      audio.removeEventListener("pause", onPause);
      audio.removeEventListener("ended", onEnded);
      audioRef.current = null;
    };
  }, [load]);

  const play = useCallback(
    (beat: Beat, list?: Beat[], from?: string) => {
      if (!beat.src) return;
      if (from) setOrigin(from);
      if (list) setQueue(list);
      else if (!queue.some((b) => b.slug === beat.slug)) setQueue([beat]);
      if (current?.slug === beat.slug) {
        void audioRef.current?.play().catch(() => setPlaying(false));
      } else load(beat);
    },
    [current, queue, load],
  );

  const toggle = useCallback(() => {
    const audio = audioRef.current;
    if (!audio || !current) return;
    if (audio.paused) void audio.play().catch(() => setPlaying(false));
    else audio.pause();
  }, [current]);

  const seek = useCallback((seconds: number) => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.currentTime = seconds;
    setTime(seconds);
  }, []);

  const list = useMemo(() => playable(queue), [queue]);
  const index = current ? list.findIndex((b) => b.slug === current.slug) : -1;
  const hasPrev = index > 0;
  const hasNext = index >= 0 && index < list.length - 1;

  const next = useCallback(() => {
    if (hasNext) load(list[index + 1]);
  }, [hasNext, list, index, load]);

  // Like most players: past the first few seconds, "previous" goes back to the start of the beat.
  const prev = useCallback(() => {
    const audio = audioRef.current;
    if (audio && audio.currentTime > 3) {
      audio.currentTime = 0;
      setTime(0);
    } else if (hasPrev) load(list[index - 1]);
    else if (audio) {
      audio.currentTime = 0;
      setTime(0);
    }
  }, [hasPrev, list, index, load]);

  const setVolume = useCallback((v: number) => {
    const audio = audioRef.current;
    const clamped = Math.min(1, Math.max(0, v));
    if (audio) {
      audio.volume = clamped;
      audio.muted = clamped === 0;
    }
    setVolumeState(clamped);
    setMuted(clamped === 0);
    try {
      if (clamped > 0) window.localStorage.setItem(VOLUME_KEY, String(clamped));
    } catch {
      // Storage can be unavailable (private windows); the volume still works for this visit.
    }
  }, []);

  // The last volume above zero, so unmuting after dragging the slider to 0 brings the sound back.
  const lastVolume = useRef(volume > 0 ? volume : 0.8);
  useEffect(() => {
    if (volume > 0) lastVolume.current = volume;
  }, [volume]);

  const toggleMute = useCallback(() => {
    const audio = audioRef.current;
    if (!audio) return;
    if (audio.muted && audio.volume === 0) {
      setVolume(lastVolume.current);
      return;
    }
    audio.muted = !audio.muted;
    setMuted(audio.muted);
  }, [setVolume]);

  const toggleRepeat = useCallback(() => setRepeat((r) => !r), []);

  const close = useCallback(() => {
    const audio = audioRef.current;
    if (audio) {
      audio.pause();
      audio.removeAttribute("src");
      audio.load();
    }
    setCurrent(null);
    setQueue([]);
    setOrigin(null);
    setTime(0);
    setDuration(0);
    setPlaying(false);
  }, []);

  const value = useMemo(
    () => ({
      current,
      playing,
      volume,
      muted,
      repeat,
      hasPrev,
      hasNext,
      origin,
      play,
      toggle,
      seek,
      next,
      prev,
      setVolume,
      toggleMute,
      toggleRepeat,
      close,
    }),
    [
      current,
      playing,
      volume,
      muted,
      repeat,
      hasPrev,
      hasNext,
      origin,
      play,
      toggle,
      seek,
      next,
      prev,
      setVolume,
      toggleMute,
      toggleRepeat,
      close,
    ],
  );

  const timeValue = useMemo(() => ({ time, duration }), [time, duration]);

  return (
    <PlayerContext.Provider value={value}>
      <PlayerTimeContext.Provider value={timeValue}>{children}</PlayerTimeContext.Provider>
    </PlayerContext.Provider>
  );
}

export function usePlayer(): PlayerState {
  const ctx = useContext(PlayerContext);
  if (!ctx) throw new Error("usePlayer must be used inside PlayerProvider");
  return ctx;
}

export function usePlayerTime(): PlayerTime {
  return useContext(PlayerTimeContext);
}
