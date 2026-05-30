
"use client";

import React from 'react';
import { useAudio } from './audio-context';
import { Button } from '@/components/ui/button';
import { Slider } from '@/components/ui/slider';
import { ChevronDown, Play, Pause, SkipBack, SkipForward, Repeat, Shuffle } from 'lucide-react';
import { Visualizer } from '@/components/visualizer';
import Image from 'next/image';

export function FullPlayer({ onClose }: { onClose: () => void }) {
  const { currentTrack, isPlaying, progress, duration, togglePlay, volume, setVolume } = useAudio();

  if (!currentTrack) return null;

  const formatTime = (time: number) => {
    const mins = Math.floor(time / 60);
    const secs = Math.floor(time % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="fixed inset-0 z-[60] bg-background flex flex-col p-6 animate-in slide-in-from-bottom duration-500">
      <div className="flex justify-between items-center mb-8">
        <Button variant="ghost" size="icon" onClick={onClose} className="text-foreground">
          <ChevronDown className="w-8 h-8" />
        </Button>
        <span className="text-xs font-semibold tracking-widest uppercase text-muted-foreground">Now Playing</span>
        <div className="w-10" /> {/* Spacer */}
      </div>

      <div className="flex-1 flex flex-col items-center justify-center space-y-12">
        <div className="relative aspect-square w-full max-w-[320px] rounded-2xl overflow-hidden shadow-2xl shadow-primary/20">
          <Image 
            src={currentTrack.coverUrl} 
            alt={currentTrack.title} 
            fill 
            className="object-cover"
          />
        </div>

        <div className="w-full text-center space-y-2">
          <h1 className="text-3xl font-bold tracking-tight truncate px-4">{currentTrack.title}</h1>
          <p className="text-primary font-medium">{currentTrack.artist}</p>
        </div>

        <div className="w-full px-4">
           <Visualizer />
        </div>

        <div className="w-full space-y-4 px-4">
          <Slider 
            value={[progress]} 
            max={duration || 100} 
            step={1}
            className="cursor-pointer"
          />
          <div className="flex justify-between text-xs font-medium text-muted-foreground">
            <span>{formatTime(progress)}</span>
            <span>{formatTime(duration)}</span>
          </div>
        </div>

        <div className="flex items-center justify-between w-full max-w-[280px]">
          <Button variant="ghost" size="icon" className="text-muted-foreground"><Shuffle className="w-5 h-5" /></Button>
          <Button variant="ghost" size="icon" className="text-foreground"><SkipBack className="w-8 h-8 fill-current" /></Button>
          <Button 
            onClick={togglePlay}
            className="w-20 h-20 rounded-full kiku-gradient shadow-lg shadow-primary/40 text-white"
          >
            {isPlaying ? <Pause className="w-10 h-10 fill-current" /> : <Play className="w-10 h-10 fill-current ml-1" />}
          </Button>
          <Button variant="ghost" size="icon" className="text-foreground"><SkipForward className="w-8 h-8 fill-current" /></Button>
          <Button variant="ghost" size="icon" className="text-muted-foreground"><Repeat className="w-5 h-5" /></Button>
        </div>
      </div>
      
      <div className="h-20" /> {/* Safe area */}
    </div>
  );
}
