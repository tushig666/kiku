
"use client";

import React from 'react';
import { useAudio } from './audio-context';
import { Button } from '@/components/ui/button';
import { Slider } from '@/components/ui/slider';
import { ChevronDown, Play, Pause, SkipBack, SkipForward, Repeat, Shuffle, Heart, Share2 } from 'lucide-react';
import { Visualizer } from '@/components/visualizer';
import Image from 'next/image';

export function FullPlayer() {
  const { 
    currentSong, 
    isPlaying, 
    progress, 
    duration, 
    togglePlay, 
    isFullPlayerOpen, 
    setIsFullPlayerOpen,
    seek 
  } = useAudio();

  if (!isFullPlayerOpen || !currentSong) return null;

  const formatTime = (time: number) => {
    if (isNaN(time)) return "0:00";
    const mins = Math.floor(time / 60);
    const secs = Math.floor(time % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="fixed inset-0 z-[60] bg-background flex flex-col p-6 animate-in slide-in-from-bottom duration-500">
      <header className="flex justify-between items-center mb-8 shrink-0">
        <Button variant="ghost" size="icon" onClick={() => setIsFullPlayerOpen(false)} className="text-foreground">
          <ChevronDown className="w-8 h-8" />
        </Button>
        <div className="flex flex-col items-center">
          <span className="text-[10px] font-bold tracking-[0.2em] uppercase text-muted-foreground">Kiku Premium Audio</span>
          <span className="text-[10px] font-black uppercase italic text-primary mt-1">Native Stream</span>
        </div>
        <Button variant="ghost" size="icon" className="text-foreground">
          <Share2 className="w-5 h-5" />
        </Button>
      </header>

      <div className="flex-1 flex flex-col items-center justify-center space-y-10 max-w-lg mx-auto w-full">
        <div className="relative aspect-square w-full max-w-[340px] rounded-[3rem] overflow-hidden shadow-2xl shadow-primary/20">
          <Image 
            src={currentSong.coverUrl} 
            alt={currentSong.title} 
            fill 
            className="object-cover"
          />
        </div>

        <div className="w-full text-center space-y-2">
          <div className="flex items-center justify-center space-x-2">
            <h1 className="text-3xl font-black tracking-tighter uppercase italic px-4 line-clamp-1">
              {currentSong.title}
            </h1>
            <Button variant="ghost" size="icon" className="text-primary">
              <Heart className="w-6 h-6" />
            </Button>
          </div>
          <p className="text-primary font-bold uppercase text-sm tracking-widest">{currentSong.artistName}</p>
        </div>

        <div className="w-full px-4">
          <Visualizer />
        </div>

        <div className="w-full space-y-4 px-4">
          <Slider 
            value={[progress]} 
            max={duration || 100} 
            step={0.1}
            onValueChange={(vals) => seek(vals[0])}
            className="cursor-pointer"
          />
          <div className="flex justify-between text-[10px] font-bold text-muted-foreground uppercase tracking-widest">
            <span>{formatTime(progress)}</span>
            <span>{formatTime(duration)}</span>
          </div>
          
          <div className="flex items-center justify-between w-full max-w-[300px] mx-auto pt-4">
            <Button variant="ghost" size="icon" className="text-muted-foreground"><Shuffle className="w-5 h-5" /></Button>
            <Button variant="ghost" size="icon" className="text-foreground"><SkipBack className="w-10 h-10 fill-current" /></Button>
            <Button 
              onClick={togglePlay}
              className="w-20 h-20 rounded-full kiku-gradient shadow-xl shadow-primary/40 text-white"
            >
              {isPlaying ? <Pause className="w-10 h-10 fill-current" /> : <Play className="w-10 h-10 fill-current ml-1" />}
            </Button>
            <Button variant="ghost" size="icon" className="text-foreground"><SkipForward className="w-10 h-10 fill-current" /></Button>
            <Button variant="ghost" size="icon" className="text-muted-foreground"><Repeat className="w-5 h-5" /></Button>
          </div>
        </div>
      </div>
      
      <div className="h-20 shrink-0" />
    </div>
  );
}
