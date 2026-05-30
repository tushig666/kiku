
"use client";

import React, { useState } from 'react';
import { Input } from '@/components/ui/input';
import { Search, TrendingUp, Music2, Star, Clock } from 'lucide-react';
import { KikuLogo } from '@/components/kiku-logo';
import { useAudio } from '@/components/player/audio-context';
import { Song } from '@/app/lib/music-types';
import Image from 'next/image';
import Link from 'next/link';

const MOCK_TRENDING: Song[] = [
  {
    id: 's1',
    title: 'Neon Horizon',
    artistId: 'a1',
    artistName: 'Solaris',
    coverUrl: 'https://picsum.photos/seed/kiku-neon/400/400',
    audioUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3',
    playCount: 12500,
    likeCount: 450,
    createdAt: new Date().toISOString()
  },
  {
    id: 's2',
    title: 'Void Runner',
    artistId: 'a2',
    artistName: 'Cyberia',
    coverUrl: 'https://picsum.photos/seed/kiku-void/400/400',
    audioUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3',
    playCount: 8900,
    likeCount: 320,
    createdAt: new Date().toISOString()
  },
  {
    id: 's3',
    title: 'Midnight Pulse',
    artistId: 'a3',
    artistName: 'Aether',
    coverUrl: 'https://picsum.photos/seed/kiku-pulse/400/400',
    audioUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3',
    playCount: 15600,
    likeCount: 780,
    createdAt: new Date().toISOString()
  }
];

export default function HomePage() {
  const [query, setQuery] = useState('');
  const { playSong } = useAudio();

  return (
    <div className="p-6 pt-12 max-w-4xl mx-auto space-y-12">
      <header className="space-y-8">
        <div className="flex justify-start">
          <KikuLogo className="h-16 w-auto" />
        </div>
        <div className="relative group">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground w-6 h-6 group-focus-within:text-primary transition-colors" />
          <Input 
            placeholder="Search Kiku Artists, Songs, or Albums..." 
            className="pl-12 h-16 bg-card border-white/5 rounded-3xl text-xl focus-visible:ring-primary shadow-2xl"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
      </header>

      <section className="space-y-6">
        <div className="flex items-center justify-between px-2">
          <div className="flex items-center space-x-2">
            <TrendingUp className="text-primary w-5 h-5" />
            <h3 className="text-sm font-bold uppercase tracking-widest">Trending Now</h3>
          </div>
          <button className="text-[10px] font-bold text-muted-foreground uppercase hover:text-primary">View All</button>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {MOCK_TRENDING.map((song) => (
            <button 
              key={song.id} 
              onClick={() => playSong(song)}
              className="flex flex-col group text-left space-y-4 bg-card/40 p-4 rounded-[2.5rem] border border-white/5 hover:border-primary/50 transition-all active:scale-95"
            >
              <div className="relative aspect-square w-full rounded-[2rem] overflow-hidden shadow-lg">
                <Image 
                  src={song.coverUrl} 
                  alt={song.title} 
                  fill 
                  className="object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                  <Music2 className="text-white w-12 h-12" />
                </div>
              </div>
              <div className="px-2">
                <h4 className="font-black italic uppercase tracking-tighter text-lg truncate">{song.title}</h4>
                <p className="text-primary font-bold uppercase text-[10px] tracking-widest">{song.artistName}</p>
                <div className="flex items-center space-x-4 mt-2 text-muted-foreground">
                  <span className="text-[9px] font-bold uppercase flex items-center"><Star className="w-2.5 h-2.5 mr-1 fill-current" /> {song.likeCount}</span>
                  <span className="text-[9px] font-bold uppercase flex items-center"><Clock className="w-2.5 h-2.5 mr-1" /> 3:45</span>
                </div>
              </div>
            </button>
          ))}
        </div>
      </section>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <section className="bg-primary/5 border border-primary/20 rounded-[3rem] p-8 space-y-4">
          <h4 className="text-2xl font-black italic uppercase tracking-tighter">Artist Platform</h4>
          <p className="text-sm text-muted-foreground leading-relaxed">Join the next generation of independent artists. Upload your music, grow your audience, and keep 100% control of your identity.</p>
          <Link href="/upload">
            <button className="h-12 px-8 rounded-2xl kiku-gradient font-bold uppercase text-xs tracking-widest shadow-lg shadow-primary/20">
              Start Uploading
            </button>
          </Link>
        </section>

        <section className="bg-card border border-white/5 rounded-[3rem] p-8 flex flex-col justify-center text-center space-y-4">
          <div className="w-16 h-16 bg-primary/20 rounded-full mx-auto flex items-center justify-center">
            <Music2 className="text-primary w-8 h-8" />
          </div>
          <h4 className="text-xl font-bold uppercase tracking-widest">Kiku Library</h4>
          <p className="text-xs text-muted-foreground">Sync your favorite tracks across all devices with native high-fidelity audio.</p>
        </section>
      </div>
      
      <div className="h-10" />
    </div>
  );
}
