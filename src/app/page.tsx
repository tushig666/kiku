
"use client";

import React, { useState } from 'react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Search, Youtube, Music, Download, Globe, Play, Heart } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import { useAudio, type Track } from '@/components/player/audio-context';
import { KikuLogo } from '@/components/kiku-logo';
import Image from 'next/image';

const RECOMMENDED_SOURCES = [
  { name: 'YouTube', icon: Youtube, color: 'text-red-500' },
  { name: 'SoundCloud', icon: Globe, color: 'text-orange-500' },
  { name: 'Collections', icon: Music, color: 'text-primary' },
];

const TRENDING_DISCOVERY: Track[] = [
  {
    id: 'yt-1',
    title: 'Lofi Girl - chill lofi hip hop beats',
    artist: 'Lofi Girl',
    coverUrl: 'https://picsum.photos/seed/lofi1/400/400',
    provider: 'youtube',
    providerId: 'jfKfPfyJRdk',
  },
  {
    id: 'sc-1',
    title: 'Pure Ambient Textures',
    artist: 'Abyssal Void',
    coverUrl: 'https://picsum.photos/seed/ambient1/400/400',
    provider: 'soundcloud',
    providerId: '12345678', // Example ID
  },
  {
    id: 'yt-2',
    title: 'Nightwalk in Tokyo - 4K ASMR',
    artist: 'Virtual Explorer',
    coverUrl: 'https://picsum.photos/seed/tokyo/400/400',
    provider: 'youtube',
    providerId: 'v64m_ZpWcPQ',
  }
];

export default function SearchPage() {
  const [query, setQuery] = useState('');
  const [isDownloading, setIsDownloading] = useState<string | null>(null);
  const { toast } = useToast();
  const { playTrack } = useAudio();

  const handleDownload = (trackId: string) => {
    setIsDownloading(trackId);
    setTimeout(() => {
      setIsDownloading(null);
      toast({
        title: "Metadata Saved",
        description: "Track reference saved to your Kiku library.",
      });
    }, 1500);
  };

  const handleSourceClick = (name: string) => {
    toast({
      title: `Internal ${name} Filter`,
      description: `Switching discovery engine to prioritize ${name} results.`,
    });
  };

  return (
    <div className="p-6 pt-12 max-w-2xl mx-auto space-y-10">
      <header className="space-y-8">
        <div className="flex justify-start">
          <KikuLogo className="h-16 w-auto" />
        </div>
        <div className="relative group">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground w-5 h-5 group-focus-within:text-primary transition-colors" />
          <Input 
            placeholder="Search YouTube, SoundCloud, or Links..." 
            className="pl-10 h-14 bg-card border-white/5 rounded-2xl text-lg focus-visible:ring-primary"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
      </header>

      <section className="space-y-4">
        <h3 className="text-xs font-bold uppercase tracking-widest text-muted-foreground px-1">Internal Discovery Engines</h3>
        <div className="grid grid-cols-3 gap-4">
          {RECOMMENDED_SOURCES.map((source) => (
            <button 
              key={source.name} 
              onClick={() => handleSourceClick(source.name)}
              className="flex flex-col h-24 rounded-2xl bg-card border border-white/5 items-center justify-center space-y-2 hover:border-primary/50 transition-all group active:scale-95"
            >
              <source.icon className={`w-8 h-8 ${source.color} group-hover:scale-110 transition-transform`} />
              <span className="text-[10px] font-bold uppercase text-muted-foreground group-hover:text-primary">{source.name}</span>
            </button>
          ))}
        </div>
      </section>

      <section className="space-y-6">
        <div className="flex items-center justify-between px-1">
          <h3 className="text-xs font-bold uppercase tracking-widest text-muted-foreground">Trending Discovery</h3>
          <Badge variant="secondary" className="bg-primary/10 text-primary hover:bg-primary/20 cursor-pointer">Live Feed</Badge>
        </div>

        <div className="space-y-3">
          {TRENDING_DISCOVERY.map((track) => (
            <div 
              key={track.id} 
              className="flex items-center p-3 rounded-2xl bg-card/40 border border-white/5 hover:bg-card hover:border-white/10 transition-all group cursor-pointer"
              onClick={() => playTrack(track)}
            >
              <div className="relative w-16 h-16 rounded-xl overflow-hidden mr-4">
                <Image src={track.coverUrl} alt={track.title} fill className="object-cover" />
                <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                   <Play className="w-6 h-6 text-white fill-current" />
                </div>
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center space-x-1.5 mb-0.5">
                  <span className="text-[10px] font-black uppercase italic text-primary">{track.provider}</span>
                  <div className="w-1 h-1 rounded-full bg-white/20" />
                  <span className="text-[10px] font-bold text-muted-foreground">4.2k Active</span>
                </div>
                <h4 className="font-bold truncate text-lg group-hover:text-primary transition-colors">{track.title}</h4>
                <p className="text-sm text-muted-foreground">{track.artist}</p>
              </div>
              <div className="flex flex-col items-center space-y-1">
                <Button 
                  variant="ghost" 
                  size="icon" 
                  className="rounded-full hover:bg-primary/20 text-primary h-10 w-10"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleDownload(track.id);
                  }}
                >
                  {isDownloading === track.id ? (
                    <div className="animate-spin rounded-full h-5 w-5 border-2 border-primary border-t-transparent" />
                  ) : (
                    <Heart className="w-5 h-5 group-hover:fill-current" />
                  )}
                </Button>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="bg-primary/5 border border-primary/20 rounded-3xl p-6 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-32 h-32 bg-primary/20 blur-[80px] -z-10" />
        <div className="flex items-center space-x-4">
          <div className="w-12 h-12 rounded-full kiku-gradient flex items-center justify-center">
            <Globe className="text-white w-6 h-6" />
          </div>
          <div className="flex-1">
            <h4 className="font-bold text-lg">Pure Shell Discovery</h4>
            <p className="text-sm text-muted-foreground">Kiku intercepts all external streams. You stay in the flow, we handle the technicals.</p>
          </div>
        </div>
      </section>
    </div>
  );
}
