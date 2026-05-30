
"use client";

import React, { useState } from 'react';
import { useAudio } from './audio-context';
import { Button } from '@/components/ui/button';
import { Slider } from '@/components/ui/slider';
import { ChevronDown, Play, Pause, SkipBack, SkipForward, Repeat, Shuffle, Youtube, Globe, Music } from 'lucide-react';
import { Visualizer } from '@/components/visualizer';
import Image from 'next/image';

export function FullPlayer() {
  const { currentTrack, isPlaying, progress, duration, togglePlay, isFullPlayerOpen, setIsFullPlayerOpen } = useAudio();
  const [isLoaded, setIsLoaded] = useState(false);

  if (!isFullPlayerOpen || !currentTrack) return null;

  const formatTime = (time: number) => {
    const mins = Math.floor(time / 60);
    const secs = Math.floor(time % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const renderEmbed = () => {
    if (currentTrack.provider === 'youtube') {
      return (
        <div className="relative w-full aspect-video rounded-3xl overflow-hidden bg-black border border-white/5 shadow-2xl">
          <iframe
            src={`https://www.youtube.com/embed/${currentTrack.providerId}?autoplay=1&modestbranding=1&rel=0`}
            className="w-full h-full"
            allow="autoplay; encrypted-media"
            allowFullScreen
            onLoad={() => setIsLoaded(true)}
          />
        </div>
      );
    }

    if (currentTrack.provider === 'soundcloud') {
      return (
        <div className="relative w-full h-[166px] rounded-3xl overflow-hidden bg-black border border-white/5 shadow-2xl">
          <iframe
            width="100%"
            height="166"
            scrolling="no"
            frameBorder="no"
            allow="autoplay"
            src={`https://w.soundcloud.com/player/?url=https%3A//api.soundcloud.com/tracks/${currentTrack.providerId}&color=%232A27F5&auto_play=true&hide_related=false&show_comments=false&show_user=true&show_reposts=false&show_teaser=true`}
          />
        </div>
      );
    }

    return (
      <div className="relative aspect-square w-full max-w-[320px] rounded-[3rem] overflow-hidden shadow-2xl shadow-primary/20">
        <Image 
          src={currentTrack.coverUrl} 
          alt={currentTrack.title} 
          fill 
          className="object-cover"
        />
      </div>
    );
  };

  return (
    <div className="fixed inset-0 z-[60] bg-background flex flex-col p-6 animate-in slide-in-from-bottom duration-500 overflow-y-auto">
      <div className="flex justify-between items-center mb-8 shrink-0">
        <Button variant="ghost" size="icon" onClick={() => setIsFullPlayerOpen(false)} className="text-foreground">
          <ChevronDown className="w-8 h-8" />
        </Button>
        <div className="flex flex-col items-center">
          <span className="text-[10px] font-bold tracking-[0.2em] uppercase text-muted-foreground">Internal Discovery</span>
          <div className="flex items-center space-x-1 mt-1 text-primary">
            {currentTrack.provider === 'youtube' && <Youtube className="w-3 h-3 fill-current" />}
            {currentTrack.provider === 'soundcloud' && <Globe className="w-3 h-3" />}
            {currentTrack.provider === 'local' && <Music className="w-3 h-3" />}
            <span className="text-[10px] font-black uppercase italic">{currentTrack.provider}</span>
          </div>
        </div>
        <div className="w-10" />
      </div>

      <div className="flex-1 flex flex-col items-center justify-start space-y-8 max-w-lg mx-auto w-full">
        
        {renderEmbed()}

        <div className="w-full text-center space-y-2">
          <h1 className="text-2xl font-black tracking-tighter uppercase italic px-4 line-clamp-2">{currentTrack.title}</h1>
          <p className="text-primary font-bold uppercase text-xs tracking-widest">{currentTrack.artist}</p>
        </div>

        {/* Local Audio Exclusive Controls */}
        {currentTrack.provider === 'local' ? (
          <>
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
              <div className="flex justify-between text-[10px] font-bold text-muted-foreground uppercase tracking-widest">
                <span>{formatTime(progress)}</span>
                <span>{formatTime(duration)}</span>
              </div>
              
              <div className="flex items-center justify-between w-full max-w-[280px] mx-auto pt-4">
                <Button variant="ghost" size="icon" className="text-muted-foreground"><Shuffle className="w-5 h-5" /></Button>
                <Button variant="ghost" size="icon" className="text-foreground"><SkipBack className="w-8 h-8 fill-current" /></Button>
                <Button 
                  onClick={togglePlay}
                  className="w-16 h-16 rounded-full kiku-gradient shadow-lg shadow-primary/40 text-white"
                >
                  {isPlaying ? <Pause className="w-8 h-8 fill-current" /> : <Play className="w-8 h-8 fill-current ml-1" />}
                </Button>
                <Button variant="ghost" size="icon" className="text-foreground"><SkipForward className="w-8 h-8 fill-current" /></Button>
                <Button variant="ghost" size="icon" className="text-muted-foreground"><Repeat className="w-5 h-5" /></Button>
              </div>
            </div>
          </>
        ) : (
          <div className="p-8 text-center bg-card/40 rounded-[2rem] border border-white/5 max-w-xs">
             <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-muted-foreground leading-relaxed">
               Kiku Internal Shell is hosting this stream. Use the native player controls above for the best experience.
             </p>
          </div>
        )}
      </div>
      
      <div className="h-24 shrink-0" />
    </div>
  );
}
