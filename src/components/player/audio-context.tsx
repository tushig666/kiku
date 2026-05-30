
"use client";

import React, { createContext, useContext, useState, useRef, useEffect } from 'react';
import { Song } from '@/app/lib/music-types';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';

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

    audio.addEventListener('timeupdate', updateProgress);
    audio.addEventListener('ended', handleEnded);
    
    return () => {
      audio.removeEventListener('timeupdate', updateProgress);
      audio.removeEventListener('ended', handleEnded);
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

  const playSong = (song: Song) => {
    if (!song.audioUrl) {
      console.error("KIKU AUDIT: Cannot play song without URL", song);
      return;
    }

    setCurrentSong(song);
    
    if (audioRef.current) {
      try {
        // 1. Stop current
        audioRef.current.pause();
        
        // 2. Set new source
        audioRef.current.src = song.audioUrl;
        
        // 3. Force browser to load the new resource metadata
        audioRef.current.load();
        
        // 4. Init visualizer if needed
        initAudioCtx();

        // 5. Attempt playback
        const playPromise = audioRef.current.play();
        
        if (playPromise !== undefined) {
          playPromise
            .then(() => {
              setIsPlaying(true);
            })
            .catch(err => {
              setIsPlaying(false);
              // Surface the error to the dev listener
              errorEmitter.emit('permission-error', new FirestorePermissionError({
                path: `audio-playback/${song.id}`,
                operation: 'get',
              }));
              
              console.error("KIKU AUDIT: Playback failed!", {
                errorName: err.name,
                errorMessage: err.message,
                srcAtFailure: song.audioUrl,
                songId: song.id
              });
            });
        }
      } catch (syncErr) {
        setIsPlaying(false);
        console.error("KIKU AUDIT: Sync error in playSong", syncErr);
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
      <audio ref={audioRef} className="hidden" crossOrigin="anonymous" />
    </AudioContext.Provider>
  );
}

export const useAudio = () => {
  const context = useContext(AudioContext);
  if (!context) throw new Error('useAudio must be used within AudioProvider');
  return context;
};
