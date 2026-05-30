
"use client";

import React, { useState } from 'react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Search, Youtube, Music, Download, Globe } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import { useAudio } from '@/components/player/audio-context';
import { KikuLogo } from '@/components/kiku-logo';
import Image from 'next/image';

const RECOMMENDED_SOURCES = [
  { name: 'YouTube', icon: Youtube, color: 'text-red-500', url: 'https://www.youtube.com' },
  { name: 'SoundCloud', icon: Globe, color: 'text-orange-500', url: 'https://www.soundcloud.com' },
  { name: 'Spotify', icon: Music, color: 'text-green-500', url: 'https://www.spotify.com' },
];

const SEARCH_RESULTS: any[] = [];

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
        title: "Download Complete",
        description: "Track saved to local storage for offline playback.",
      });
    }, 2000);
  };

  return (
    <div className="p-6 pt-12 max-w-2xl mx-auto space-y-10">
      <header className="space-y-6">
        <div className="flex justify-center">
          <KikuLogo className="h-20 w-auto" />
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
        <h3 className="text-xs font-bold uppercase tracking-widest text-muted-foreground">Quick Sources</h3>
        <div className="grid grid-cols-3 gap-4">
          {RECOMMENDED_SOURCES.map((source) => (
            <a 
              key={source.name} 
              href={source.url} 
              target="_blank" 
              rel="noopener noreferrer"
              className="flex flex-col h-24 rounded-2xl bg-card border border-white/5 items-center justify-center space-y-2 hover:border-primary/50 transition-all group"
            >
              <source.icon className={`w-8 h-8 ${source.color} group-hover:scale-110 transition-transform`} />
              <span className="text-[10px] font-bold uppercase text-muted-foreground group-hover:text-primary">{source.name}</span>
            </a>
          ))}
        </div>
      </section>

      <section className="space-y-6">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-bold uppercase tracking-widest text-muted-foreground">Trending Discovery</h3>
          <Badge variant="secondary" className="bg-primary/10 text-primary hover:bg-primary/20 cursor-pointer">View All</Badge>
        </div>

        {SEARCH_RESULTS.length > 0 ? (
          <div className="space-y-3">
            {SEARCH_RESULTS.map((track) => (
              <div 
                key={track.id} 
                className="flex items-center p-3 rounded-2xl bg-card/40 border border-white/5 hover:bg-card hover:border-white/10 transition-all group cursor-pointer"
                onClick={() => playTrack(track)}
              >
                <div className="relative w-14 h-14 rounded-xl overflow-hidden mr-4">
                  <Image src={track.coverUrl} alt={track.title} fill className="object-cover" />
                </div>
                <div className="flex-1 min-w-0">
                  <h4 className="font-bold truncate text-lg">{track.title}</h4>
                  <p className="text-sm text-muted-foreground">{track.artist}</p>
                </div>
                <Button 
                  variant="ghost" 
                  size="icon" 
                  className="rounded-full hover:bg-primary/20 text-primary"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleDownload(track.id);
                  }}
                >
                  {isDownloading === track.id ? (
                    <div className="animate-spin rounded-full h-5 w-5 border-2 border-primary border-t-transparent" />
                  ) : (
                    <Download className="w-5 h-5" />
                  )}
                </Button>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-20 bg-card/20 rounded-3xl border border-dashed border-white/5">
            <p className="text-muted-foreground">Search for a track to start discovering on NeoKiku.</p>
          </div>
        )}
      </section>

      <section className="bg-primary/5 border border-primary/20 rounded-3xl p-6 relative overflow-hidden group">
        <div className="absolute top-0 right-0 w-32 h-32 bg-primary/20 blur-[80px] -z-10 group-hover:bg-primary/40 transition-all duration-700" />
        <div className="flex items-center space-x-4">
          <div className="w-12 h-12 rounded-full kiku-gradient flex items-center justify-center">
            <Globe className="text-white w-6 h-6" />
          </div>
          <div className="flex-1">
            <h4 className="font-bold text-lg">In-App Browser Mode</h4>
            <p className="text-sm text-muted-foreground">Browse YouTube natively and NeoKiku will handle discovery automatically.</p>
          </div>
        </div>
        <Button 
          asChild
          className="w-full mt-6 h-12 bg-white text-black hover:bg-white/90 font-bold rounded-xl"
        >
          <a href="https://www.youtube.com" target="_blank" rel="noopener noreferrer">Open Web Interface</a>
        </Button>
      </section>
    </div>
  );
}
