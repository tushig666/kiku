
"use client";

import React, { createContext, useContext, useState, useRef, useEffect } from 'react';

export type ProviderType = 'youtube' | 'soundcloud' | 'local';

export type Track = {
  id: string;
  title: string;
  artist: string;
  coverUrl: string;
  audioUrl?: string; // For local files
  provider: ProviderType;
  providerId: string; // YouTube Video ID or SoundCloud Track ID
  duration?: string;
};

type AudioContextType = {
  currentTrack: Track | null;
  isPlaying: boolean;
  isFullPlayerOpen: boolean;
  setIsFullPlayerOpen: (open: boolean) => void;
  progress: number;
  duration: number;
  playTrack: (track: Track) => void; // Used for local tracks
  openPlayer: (track: Track) => void; // Global selection entry point
  togglePlay: () => void;
  audioRef: React.RefObject<HTMLAudioElement | null>;
  analyser: AnalyserNode | null;
  volume: number;
  setVolume: (v: number) => void;
};

const AudioContext = createContext<AudioContextType | undefined>(undefined);

export function AudioProvider({ children }: { children: React.ReactNode }) {
  const [currentTrack, setCurrentTrack] = useState<Track | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isFullPlayerOpen, setIsFullPlayerOpen] = useState(false);
  const [progress, setProgress] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(0.7);
  
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [analyser, setAnalyser] = useState<AnalyserNode | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);

  useEffect(() => {
    if (!audioRef.current) return;
    
    const audio = audioRef.current;
    
    const updateProgress = () => {
      setProgress(audio.currentTime);
      setDuration(audio.duration || 0);
    };

    audio.addEventListener('timeupdate', updateProgress);
    audio.addEventListener('ended', () => setIsPlaying(false));
    
    return () => {
      audio.removeEventListener('timeupdate', updateProgress);
    };
  }, []);

  const initAudioCtx = () => {
    if (audioCtxRef.current || !audioRef.current) return;
    try {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      const ctx = new AudioCtx();
      const node = ctx.createAnalyser();
      node.fftSize = 256;
      
      const source = ctx.createMediaElementSource(audioRef.current);
      source.connect(node);
      node.connect(ctx.destination);
      
      audioCtxRef.current = ctx;
      setAnalyser(node);
    } catch (e) {
      console.warn("Visualizer context failed to init", e);
    }
  };

  // CATEGORY A: Local Audio Logic
  const playTrack = (track: Track) => {
    setCurrentTrack(track);
    setIsPlaying(true);
    
    if (track.provider === 'local' && track.audioUrl) {
      initAudioCtx();
      if (audioRef.current) {
        audioRef.current.src = track.audioUrl;
        audioRef.current.play().catch(console.error);
      }
    }
  };

  // CATEGORY B: External Provider Logic (Unified Entry Point)
  const openPlayer = (track: Track) => {
    setCurrentTrack(track);
    setIsFullPlayerOpen(true);
    
    // Ensure local audio is paused if switching to an external embed
    if (track.provider !== 'local' && audioRef.current) {
      audioRef.current.pause();
      setIsPlaying(false);
    } else if (track.provider === 'local') {
      playTrack(track);
    }
  };

  const togglePlay = () => {
    // Only toggle the local audio engine
    if (currentTrack?.provider === 'local' && audioRef.current) {
      if (isPlaying) {
        audioRef.current.pause();
      } else {
        audioRef.current.play().catch(console.error);
      }
      setIsPlaying(!isPlaying);
    }
    // External embeds handle their own internal play/pause state usually
  };

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = volume;
    }
  }, [volume]);

  return (
    <AudioContext.Provider value={{
      currentTrack,
      isPlaying,
      isFullPlayerOpen,
      setIsFullPlayerOpen,
      progress,
      duration,
      playTrack,
      openPlayer,
      togglePlay,
      audioRef,
      analyser,
      volume,
      setVolume
    }}>
      {children}
      <audio ref={audioRef} className="hidden" crossOrigin="anonymous" />
    </AudioContext.Provider>
  );
}

export const useAudio = () => {
  const context = useContext(AudioContext);
  if (!context) throw new Error('useAudio must be used within AudioProvider');
  return context;
};
