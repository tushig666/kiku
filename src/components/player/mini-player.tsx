
"use client";

import React, { useState } from 'react';
import { useAudio } from './audio-context';
import { Play, Pause, SkipForward } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { FullPlayer } from './full-player';
import Image from 'next/image';

export function MiniPlayer() {
  const { currentTrack, isPlaying, togglePlay, progress, duration } = useAudio();
  const [isExpanded, setIsExpanded] = useState(false);

  if (!currentTrack) return null;

  const progressPercent = (progress / (duration || 1)) * 100;

  return (
    <>
      <div 
        onClick={() => setIsExpanded(true)}
        className="fixed bottom-20 left-4 right-4 z-40 bg-card/90 backdrop-blur-xl border border-white/5 rounded-xl h-16 flex items-center px-3 cursor-pointer group hover:bg-white/5 transition-all shadow-xl"
      >
        <div className="relative w-10 h-10 rounded-lg overflow-hidden flex-shrink-0 shadow-lg">
          <Image 
            src={currentTrack.coverUrl} 
            alt={currentTrack.title} 
            fill 
            className="object-cover"
          />
        </div>
        
        <div className="ml-3 flex-1 min-w-0">
          <h4 className="text-sm font-bold truncate pr-2">{currentTrack.title}</h4>
          <p className="text-xs text-primary font-medium truncate">{currentTrack.artist}</p>
        </div>

        <div className="flex items-center space-x-1" onClick={(e) => e.stopPropagation()}>
          <Button 
            variant="ghost" 
            size="icon" 
            onClick={togglePlay}
            className="text-foreground hover:bg-transparent"
          >
            {isPlaying ? <Pause className="w-6 h-6 fill-current" /> : <Play className="w-6 h-6 fill-current" />}
          </Button>
          <Button 
            variant="ghost" 
            size="icon" 
            className="text-foreground hover:bg-transparent"
          >
            <SkipForward className="w-5 h-5 fill-current" />
          </Button>
        </div>

        <div className="absolute bottom-0 left-0 h-[2px] bg-primary transition-all duration-300 rounded-full" style={{ width: `${progressPercent}%` }} />
      </div>

      {isExpanded && <FullPlayer onClose={() => setIsExpanded(false)} />}
    </>
  );
}
