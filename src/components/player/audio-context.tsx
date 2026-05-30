
"use client";

import React, { createContext, useContext, useState, useRef, useEffect } from 'react';
import { Song } from '@/app/lib/music-types';
import { errorEmitter } from '@/firebase/error-emitter';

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
    
    const updateProgress = () => {
      setProgress(audio.currentTime);
      setDuration(audio.duration || 0);
    };

    const handleEnded = () => setIsPlaying(false);

    const handleError = () => {
      if (audio.error) {
        console.error("KIKU RUNTIME AUDIT: Audio Element Error Detected", {
          code: audio.error.code,
          message: audio.error.message,
          src: audio.src,
          readyState: audio.readyState,
          networkState: audio.networkState
        });
      }
    };

    // Forensics Listeners
    const logEvent = (e: Event) => {
      console.log(`KIKU RUNTIME AUDIT: Audio Event [${e.type}]`, {
        readyState: audio.readyState,
        networkState: audio.networkState,
        currentTime: audio.currentTime,
        src: audio.src
      });
    };

    audio.addEventListener('timeupdate', updateProgress);
    audio.addEventListener('ended', handleEnded);
    audio.addEventListener('error', handleError);
    
    // Detailed Debug Listeners
    audio.addEventListener('loadedmetadata', logEvent);
    audio.addEventListener('canplay', logEvent);
    audio.addEventListener('canplaythrough', logEvent);
    audio.addEventListener('stalled', logEvent);
    audio.addEventListener('suspend', logEvent);
    audio.addEventListener('abort', logEvent);
    
    return () => {
      audio.removeEventListener('timeupdate', updateProgress);
      audio.removeEventListener('ended', handleEnded);
      audio.removeEventListener('error', handleError);
      audio.removeEventListener('loadedmetadata', logEvent);
      audio.removeEventListener('canplay', logEvent);
      audio.removeEventListener('canplaythrough', logEvent);
      audio.removeEventListener('stalled', logEvent);
      audio.removeEventListener('suspend', logEvent);
      audio.removeEventListener('abort', logEvent);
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
      console.warn("Visualizer context failed to init - likely CORS restriction", e);
    }
  };

  const playSong = (song: Song) => {
    console.log("KIKU RUNTIME AUDIT: playSong initiated", {
      songId: song.id,
      url: song.audioUrl
    });

    if (!song.audioUrl) {
      console.error("KIKU AUDIT: Cannot play song without URL", song);
      return;
    }

    setCurrentSong(song);
    
    if (audioRef.current) {
      const audio = audioRef.current;
      try {
        // Forensics: State before assignment
        console.log("TRACK", song);
        console.log("AUDIO_URL", song.audioUrl);
        console.log("AUDIO_SRC_BEFORE", audio.src);
        console.log("READY_STATE", audio.readyState);
        console.log("NETWORK_STATE", audio.networkState);

        audio.pause();
        
        // Reset and Load
        audio.src = song.audioUrl;
        audio.load();
        
        // Forensics: State after assignment
        console.log("AUDIO_SRC_AFTER", audio.src);
        
        // Visualizer initialization
        initAudioCtx();

        const playPromise = audio.play();
        
        if (playPromise !== undefined) {
          playPromise
            .then(() => {
              setIsPlaying(true);
              console.log("KIKU RUNTIME AUDIT: Playback started successfully");
            })
            .catch(err => {
              setIsPlaying(false);
              console.error("KIKU RUNTIME AUDIT: Playback Rejected", {
                errorName: err.name,
                errorMessage: err.message,
                elementError: audio.error ? {
                  code: audio.error.code,
                  message: audio.error.message
                } : "No HTMLAudioElement error info available"
              });

              // Note: We no longer emit a fake FirestorePermissionError here.
            });
        }
      } catch (syncErr: any) {
        setIsPlaying(false);
        console.error("KIKU RUNTIME AUDIT: Sync error in playSong", syncErr);
      }
    }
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
          console.error("KIKU AUDIT: Toggle play failed!", err);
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
      {/* 
          Removing crossOrigin="anonymous" temporarily if NotSupportedError persists 
          would allow playback to work but disable the visualizer. 
          For now, we keep it and monitor logs.
      */}
      <audio ref={audioRef} className="hidden" crossOrigin="anonymous" />
    </AudioContext.Provider>
  );
}

export const useAudio = () => {
  const context = useContext(AudioContext);
  if (!context) throw new Error('useAudio must be used within AudioProvider');
  return context;
};
