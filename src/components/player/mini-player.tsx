
"use client";

import React, { useState } from 'react';
import { useAudio } from './audio-context';
import { Play, Pause, SkipForward, Youtube, Globe, Music } from 'lucide-react';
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
        className="fixed bottom-20 left-4 right-4 z-40 bg-card/90 backdrop-blur-xl border border-white/5 rounded-2xl h-18 flex items-center px-3 cursor-pointer group hover:bg-white/5 transition-all shadow-2xl active:scale-[0.98]"
      >
        <div className="relative w-12 h-12 rounded-xl overflow-hidden flex-shrink-0 shadow-lg">
          <Image 
            src={currentTrack.coverUrl} 
            alt={currentTrack.title} 
            fill 
            className="object-cover"
          />
          <div className="absolute top-1 right-1 bg-black/60 backdrop-blur-sm rounded-md p-0.5">
            {currentTrack.provider === 'youtube' && <Youtube className="w-2.5 h-2.5 text-red-500 fill-current" />}
            {currentTrack.provider === 'soundcloud' && <Globe className="w-2.5 h-2.5 text-orange-500" />}
            {currentTrack.provider === 'local' && <Music className="w-2.5 h-2.5 text-primary" />}
          </div>
        </div>
        
        <div className="ml-3 flex-1 min-w-0">
          <h4 className="text-sm font-bold truncate pr-2 group-hover:text-primary transition-colors">{currentTrack.title}</h4>
          <p className="text-[11px] text-muted-foreground font-medium truncate italic">{currentTrack.artist}</p>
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

        {currentTrack.provider === 'local' && (
          <div className="absolute bottom-0 left-0 h-[2px] bg-primary transition-all duration-300 rounded-full" style={{ width: `${progressPercent}%` }} />
        )}
        
        {/* Visual Cue for shell active */}
        {(currentTrack.provider === 'youtube' || currentTrack.provider === 'soundcloud') && (
          <div className="absolute bottom-0 left-0 right-0 h-[2px] bg-primary/20 overflow-hidden rounded-b-2xl">
            <div className="h-full bg-primary animate-pulse-slow w-full" />
          </div>
        )}
      </div>

      {isExpanded && <FullPlayer onClose={() => setIsExpanded(false)} />}
    </>
  );
}
