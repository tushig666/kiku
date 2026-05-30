
"use client";

import React from 'react';
import { useAudio } from './audio-context';
import { Play, Pause } from 'lucide-react';
import { Button } from '@/components/ui/button';
import Image from 'next/image';

export function MiniPlayer() {
  const { currentSong, isPlaying, togglePlay, progress, duration, setIsFullPlayerOpen } = useAudio();

  if (!currentSong) return null;

  const progressPercent = (progress / (duration || 1)) * 100;

  return (
    <div 
      onClick={() => setIsFullPlayerOpen(true)}
      className="fixed bottom-20 left-4 right-4 z-40 bg-card/90 backdrop-blur-xl border border-white/5 rounded-2xl h-18 flex items-center px-3 cursor-pointer group hover:bg-white/5 transition-all shadow-2xl active:scale-[0.98]"
    >
      <div className="relative w-12 h-12 rounded-xl overflow-hidden flex-shrink-0 shadow-lg">
        <Image 
          src={currentSong.coverUrl} 
          alt={currentSong.title} 
          fill 
          className="object-cover"
        />
      </div>
      
      <div className="ml-3 flex-1 min-w-0">
        <h4 className="text-sm font-bold truncate pr-2 group-hover:text-primary transition-colors">{currentSong.title}</h4>
        <p className="text-[11px] text-muted-foreground font-medium truncate italic uppercase tracking-wider">{currentSong.artistName}</p>
      </div>

      <div className="flex items-center space-x-1" onClick={(e) => e.stopPropagation()}>
        <Button 
          variant="ghost" 
          size="icon" 
          onClick={togglePlay}
          className="text-foreground hover:bg-white/10 rounded-full h-10 w-10"
        >
          {isPlaying ? <Pause className="w-6 h-6 fill-current text-primary" /> : <Play className="w-6 h-6 fill-current" />}
        </Button>
      </div>

      <div 
        className="absolute bottom-0 left-0 h-[2.5px] bg-primary transition-all duration-300 rounded-full" 
        style={{ width: `${progressPercent}%` }} 
      />
    </div>
  );
}
