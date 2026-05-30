
"use client";

import React, { createContext, useContext, useState, useRef, useEffect } from 'react';
import { Song } from '@/app/lib/music-types';

type AudioContextType = {
  currentSong: Song | null;
  isPlaying: boolean;
  isFullPlayerOpen: boolean;
  setIsFullPlayerOpen: (open: boolean) => void;
  progress: number;
  duration: number;
  playSong: (song: Song) => void;
  togglePlay: () => void;
  audioRef: React.RefObject<HTMLAudioElement | null>;
  analyser: AnalyserNode | null;
  volume: number;
  setVolume: (v: number) => void;
  seek: (time: number) => void;
};

const AudioContext = createContext<AudioContextType | undefined>(undefined);

export function AudioProvider({ children }: { children: React.ReactNode }) {
  const [currentSong, setCurrentSong] = useState<Song | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isFullPlayerOpen, setIsFullPlayerOpen] = useState(false);
  const [progress, setProgress] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(0.7);
  
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [analyser, setAnalyser] = useState<AnalyserNode | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);

  const logForensic = (event: string, data?: any) => {
    const timestamp = performance.now().toFixed(2);
    console.log(`%c[${timestamp}ms] KIKU FORENSIC: ${event}`, "color: #2A27F5; font-weight: bold", data || "");
  };

  useEffect(() => {
    if (!audioRef.current) return;
    
    const audio = audioRef.current;
    
    const events = [
      'loadstart', 'loadedmetadata', 'loadeddata', 'canplay', 
      'canplaythrough', 'play', 'playing', 'pause', 'stalled', 
      'suspend', 'abort', 'emptied', 'error', 'waiting', 'ended'
    ];

    const logEvent = (e: Event) => {
      const errorCodes: Record<number, string> = {
        1: 'MEDIA_ERR_ABORTED',
        2: 'MEDIA_ERR_NETWORK',
        3: 'MEDIA_ERR_DECODE',
        4: 'MEDIA_ERR_SRC_NOT_SUPPORTED'
      };

      const data: any = {
        eventName: e.type,
        readyState: audio.readyState,
        networkState: audio.networkState,
        currentTime: audio.currentTime,
        src: audio.src,
        currentSrc: audio.currentSrc,
      };

      if (e.type === 'error' && audio.error) {
        data.errorCode = audio.error.code;
        data.errorName = errorCodes[audio.error.code] || 'UNKNOWN_ERROR';
        data.errorMessage = audio.error.message;
      }

      logForensic(e.type.toUpperCase(), data);
    };

    events.forEach(event => audio.addEventListener(event, logEvent));

    const updateProgress = () => {
      setProgress(audio.currentTime);
      setDuration(audio.duration || 0);
    };

    audio.addEventListener('timeupdate', updateProgress);
    
    return () => {
      events.forEach(event => audio.removeEventListener(event, logEvent));
      audio.removeEventListener('timeupdate', updateProgress);
    };
  }, []);

  const initAudioCtx = () => {
    if (audioCtxRef.current || !audioRef.current) return;
    try {
      const AudioCtx = (window as any).AudioContext || (window as any).webkitAudioContext;
      const ctx = new AudioCtx();
      const node = ctx.createAnalyser();
      node.fftSize = 256;
      
      const source = ctx.createMediaElementSource(audioRef.current);
      source.connect(node);
      node.connect(ctx.destination);
      
      audioCtxRef.current = ctx;
      setAnalyser(node);
    } catch (e) {
      console.warn("Visualizer context failed to init - likely CORS restriction", e);
    }
  };

  const playSong = (song: Song) => {
    logForensic("PLAY_SONG_INVOKED", { songId: song.id, audioUrl: song.audioUrl });

    if (!song.audioUrl) {
      console.error("CRITICAL: song.audioUrl is missing!");
      return;
    }

    setCurrentSong(song);
    
    if (audioRef.current) {
      const audio = audioRef.current;
      
      try {
        logForensic("INTERNAL_RESET_PAUSE");
        audio.pause();
        
        audio.src = song.audioUrl;
        audio.load();

        initAudioCtx();

        // FINAL ROOT CAUSE AUDIT LOGS
        console.log("KIKU FORENSIC: RAW_AUDIO_URL", JSON.stringify(song.audioUrl));
        console.log("KIKU FORENSIC: RAW_AUDIO_SRC", JSON.stringify(audio.src));
        console.log("KIKU FORENSIC: AUDIO_CROSS_ORIGIN", audio.crossOrigin);
        console.log("KIKU FORENSIC: AUDIO_PRELOAD", audio.preload);
        console.log("KIKU FORENSIC: AUDIO_OUTER_HTML", audio.outerHTML);
        console.log("KIKU FORENSIC: USER_AGENT", navigator.userAgent);

        logForensic("PLAY_CALLED", { stack: new Error().stack });
        audio.play()
          .then(() => {
            setIsPlaying(true);
            logForensic("PLAYBACK_SUCCESS");
          })
          .catch(err => {
            setIsPlaying(false);
            if (err.name === 'AbortError') {
              logForensic("ABORT_ERROR", { message: err.message });
            } else {
              logForensic("PLAY_REJECTED", { name: err.name, message: err.message });
            }
          });
      } catch (syncErr: any) {
        setIsPlaying(false);
        logForensic("SYNC_ERROR", syncErr);
      }
    }
  };

  const togglePlay = () => {
    if (!audioRef.current || !currentSong) return;
    
    if (isPlaying) {
      logForensic("PAUSE_CALLED_TOGGLE", { stack: new Error().stack });
      audioRef.current.pause();
      setIsPlaying(false);
    } else {
      logForensic("PLAY_CALLED_TOGGLE");
      audioRef.current.play()
        .then(() => setIsPlaying(true))
        .catch(err => logForensic("TOGGLE_PLAY_REJECTED", err));
    }
  };

  const seek = (time: number) => {
    if (audioRef.current) {
      audioRef.current.currentTime = time;
      setProgress(time);
    }
  };

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = volume;
    }
  }, [volume]);

  return (
    <AudioContext.Provider value={{
      currentSong,
      isPlaying,
      isFullPlayerOpen,
      setIsFullPlayerOpen,
      progress,
      duration,
      playSong,
      togglePlay,
      audioRef,
      analyser,
      volume,
      setVolume,
      seek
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
