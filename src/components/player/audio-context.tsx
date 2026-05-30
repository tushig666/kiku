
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

  useEffect(() => {
    if (!audioRef.current) return;
    
    const audio = audioRef.current;
    
    // FORENSIC LISTENERS
    const events = [
      'loadstart', 'loadedmetadata', 'loadeddata', 'canplay', 
      'canplaythrough', 'play', 'playing', 'pause', 'stalled', 
      'suspend', 'abort', 'emptied', 'error', 'waiting'
    ];

    const logEvent = (e: Event) => {
      console.log(`%cKIKU FORENSIC: Audio Event [${e.type}]`, "color: #2A27F5; font-weight: bold", {
        readyState: audio.readyState,
        networkState: audio.networkState,
        currentTime: audio.currentTime,
        src: audio.src,
        currentSrc: audio.currentSrc,
        error: audio.error ? { code: audio.error.code, message: audio.error.message } : null
      });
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
    console.group("%cKIKU FORENSIC: playSong Execution Trace", "color: #2A27F5; font-size: 14px; font-weight: bold");
    console.log("TRACK_OBJECT", song);
    console.log("TRACK_KEYS", Object.keys(song));
    console.log("TRACK_AUDIO_URL", song.audioUrl);
    // @ts-ignore
    console.log("TRACK_URL (potential mismatch)", song.url);
    // @ts-ignore
    console.log("TRACK_FILE_URL (potential mismatch)", song.fileUrl);

    if (!song.audioUrl) {
      console.error("CRITICAL: song.audioUrl is missing or undefined!");
      console.groupEnd();
      return;
    }

    // Network Verification Audit
    fetch(song.audioUrl, { method: 'HEAD' })
      .then(res => {
        console.log("%cKIKU FORENSIC: Network Audit (HEAD)", "color: #10b981", {
          status: res.status,
          statusText: res.statusText,
          contentType: res.headers.get('Content-Type'),
          contentLength: res.headers.get('Content-Length'),
          url: res.url
        });
      })
      .catch(err => {
        console.warn("%cKIKU FORENSIC: Network Audit FAILED (CORS likely blocking diagnostic fetch)", "color: #ef4444", err);
      });

    setCurrentSong(song);
    
    if (audioRef.current) {
      const audio = audioRef.current;
      console.log("AUDIO_SRC_BEFORE", audio.src);
      
      try {
        audio.pause();
        audio.src = song.audioUrl;
        console.log("AUDIO_SRC_AFTER", audio.src);
        
        audio.load();
        console.log("AUDIO_READY_STATE_POST_LOAD", audio.readyState);
        console.log("AUDIO_NETWORK_STATE_POST_LOAD", audio.networkState);

        initAudioCtx();

        audio.play()
          .then(() => {
            setIsPlaying(true);
            console.log("%cKIKU FORENSIC: Playback Success", "color: #10b981; font-weight: bold");
          })
          .catch(err => {
            setIsPlaying(false);
            console.error("%cKIKU FORENSIC: Playback Rejected", "color: #ef4444; font-weight: bold", {
              name: err.name,
              message: err.message,
              errorCode: audio.error?.code,
              errorMessage: audio.error?.message,
              currentSrc: audio.currentSrc
            });
          });
      } catch (syncErr: any) {
        setIsPlaying(false);
        console.error("KIKU FORENSIC: Sync Error", syncErr);
      }
    }
    console.groupEnd();
  };

  const togglePlay = () => {
    if (!audioRef.current || !currentSong) return;
    
    if (isPlaying) {
      audioRef.current.pause();
      setIsPlaying(false);
    } else {
      audioRef.current.play()
        .then(() => setIsPlaying(true))
        .catch(err => {
          console.error("KIKU FORENSIC: Toggle play failed", err);
          setIsPlaying(false);
        });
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
      {/* Visualizer needs anonymous, but this triggers CORS blocks if Storage is misconfigured */}
      <audio ref={audioRef} className="hidden" crossOrigin="anonymous" />
    </AudioContext.Provider>
  );
}

export const useAudio = () => {
  const context = useContext(AudioContext);
  if (!context) throw new Error('useAudio must be used within AudioProvider');
  return context;
};
