
"use client";

import React from 'react';
import { Button } from '@/components/ui/button';
import { Plus, Disc, Music, User } from 'lucide-react';
import { KikuLogo } from '@/components/kiku-logo';
import { useAudio } from '@/components/player/audio-context';
import { Song } from '@/app/lib/music-types';
import Image from 'next/image';

const RECENTLY_PLAYED: Song[] = [
  {
    id: 's1',
    title: 'Neon Horizon',
    artistId: 'a1',
    artistName: 'Solaris',
    coverUrl: 'https://picsum.photos/seed/kiku-neon/400/400',
    audioUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3',
    playCount: 0,
    likeCount: 0,
    createdAt: ''
  }
];

export default function LibraryPage() {
  const { playSong } = useAudio();

  return (
    <div className="p-6 pt-12 max-w-2xl mx-auto space-y-10 pb-32">
      <header className="flex items-center justify-between">
        <KikuLogo className="h-12 w-auto" />
        <Button variant="ghost" size="icon" className="rounded-full bg-card">
          <Plus className="w-6 h-6" />
        </Button>
      </header>

      <div className="relative rounded-[3rem] overflow-hidden h-72 flex items-end p-8 kiku-gradient group shadow-2xl shadow-primary/20">
        <div className="absolute top-8 right-8 text-white/20">
          <Disc className="w-40 h-40 animate-spin-slow" />
        </div>
        <div className="relative z-10 space-y-2 text-white">
          <h2 className="text-5xl font-black italic uppercase tracking-tighter">Your Library</h2>
          <p className="text-white/80 font-medium max-w-sm">Manage your curated music, playlists, and favorite artists.</p>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <button className="p-6 bg-card border border-white/5 rounded-[2.5rem] flex flex-col items-center justify-center space-y-3 hover:border-primary transition-all">
           <Music className="w-8 h-8 text-primary" />
           <span className="text-xs font-bold uppercase tracking-widest">Songs</span>
        </button>
        <button className="p-6 bg-card border border-white/5 rounded-[2.5rem] flex flex-col items-center justify-center space-y-3 hover:border-primary transition-all">
           <User className="w-8 h-8 text-primary" />
           <span className="text-xs font-bold uppercase tracking-widest">Artists</span>
        </button>
      </div>

      <section className="space-y-6">
        <h3 className="text-xs font-bold uppercase tracking-widest text-muted-foreground px-2">Recently Played</h3>
        {RECENTLY_PLAYED.length > 0 ? (
          <div className="space-y-2">
            {RECENTLY_PLAYED.map(song => (
              <button 
                key={song.id}
                onClick={() => playSong(song)}
                className="w-full flex items-center p-3 bg-card/40 rounded-2xl border border-white/5 hover:bg-white/5 transition-all text-left group"
              >
                <div className="relative w-12 h-12 rounded-xl overflow-hidden mr-4">
                  <Image src={song.coverUrl} alt={song.title} fill className="object-cover" />
                </div>
                <div className="flex-1 min-w-0">
                  <h4 className="font-bold truncate group-hover:text-primary">{song.title}</h4>
                  <p className="text-[10px] text-muted-foreground uppercase tracking-widest">{song.artistName}</p>
                </div>
              </button>
            ))}
          </div>
        ) : (
          <div className="text-center py-20 bg-card/20 rounded-[3rem] border border-dashed border-white/5">
            <p className="text-sm text-muted-foreground italic font-medium">Your Kiku collection is empty.</p>
            <p className="text-[10px] text-muted-foreground/60 uppercase tracking-widest mt-2">Explore the trending charts to begin</p>
          </div>
        )}
      </section>
    </div>
  );
}
