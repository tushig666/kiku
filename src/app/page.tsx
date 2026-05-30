
"use client";

import React, { useState, useMemo } from 'react';
import { Input } from '@/components/ui/input';
import { Search, TrendingUp, Music2, Star, Clock, Sparkles, Loader2, Play } from 'lucide-react';
import { KikuLogo } from '@/components/kiku-logo';
import { useAudio } from '@/components/player/audio-context';
import { useFirestore, useCollection } from '@/firebase';
import { collection, query, orderBy, limit } from 'firebase/firestore';
import { Song } from '@/app/lib/music-types';
import Image from 'next/image';
import Link from 'next/link';

export default function HomePage() {
  const [queryStr, setQueryStr] = useState('');
  const { playSong } = useAudio();
  const db = useFirestore();

  const trendingSongsQuery = useMemo(() => {
    return query(collection(db, 'songs'), orderBy('playCount', 'desc'), limit(3));
  }, [db]);

  const latestSongsQuery = useMemo(() => {
    return query(collection(db, 'songs'), orderBy('createdAt', 'desc'), limit(10));
  }, [db]);

  const { data: trendingSongs, loading: trendingLoading } = useCollection<Song>(trendingSongsQuery);
  const { data: latestSongs, loading: latestLoading } = useCollection<Song>(latestSongsQuery);

  const filteredLatest = useMemo(() => {
    if (!queryStr.trim()) return latestSongs;
    const s = queryStr.toLowerCase();
    return latestSongs.filter(song => 
      song.title.toLowerCase().includes(s) || 
      song.artistName.toLowerCase().includes(s) ||
      song.genre?.toLowerCase().includes(s)
    );
  }, [latestSongs, queryStr]);

  const handlePlayClick = (song: Song) => {
    console.log("%cKIKU FORENSIC: Play Button Clicked", "color: #2A27F5; font-weight: bold", {
      songId: song.id,
      title: song.title,
      audioUrl: song.audioUrl
    });
    playSong(song);
  };

  return (
    <div className="p-6 pt-12 max-w-4xl mx-auto space-y-12 pb-40">
      <header className="space-y-8">
        <div className="flex justify-start">
          <KikuLogo className="h-16 w-auto" />
        </div>
        <div className="relative group">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground w-6 h-6 group-focus-within:text-primary transition-colors" />
          <Input 
            placeholder="Search Kiku Artists, Songs, or Albums..." 
            className="pl-12 h-16 bg-card border-white/5 rounded-3xl text-xl focus-visible:ring-primary shadow-2xl"
            value={queryStr}
            onChange={(e) => setQueryStr(e.target.value)}
          />
        </div>
      </header>

      {/* Trending Section */}
      <section className="space-y-6">
        <div className="flex items-center justify-between px-2">
          <div className="flex items-center space-x-2">
            <TrendingUp className="text-primary w-5 h-5" />
            <h3 className="text-sm font-bold uppercase tracking-widest">Trending Now</h3>
          </div>
        </div>
        
        {trendingLoading ? (
          <div className="flex justify-center py-12">
            <Loader2 className="w-8 h-8 animate-spin text-muted-foreground" />
          </div>
        ) : trendingSongs.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {trendingSongs.map((song) => (
              <button 
                key={song.id} 
                onClick={() => handlePlayClick(song)}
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
                    <Play className="text-white w-12 h-12 fill-current" />
                  </div>
                </div>
                <div className="px-2">
                  <h4 className="font-black italic uppercase tracking-tighter text-lg truncate">{song.title}</h4>
                  <p className="text-primary font-bold uppercase text-[10px] tracking-widest">{song.artistName}</p>
                  <div className="flex items-center space-x-4 mt-2 text-muted-foreground">
                    <span className="text-[9px] font-bold uppercase flex items-center"><Star className="w-2.5 h-2.5 mr-1 fill-current" /> {song.likeCount}</span>
                    <span className="text-[9px] font-bold uppercase flex items-center"><Music2 className="w-2.5 h-2.5 mr-1" /> {song.genre}</span>
                  </div>
                </div>
              </button>
            ))}
          </div>
        ) : (
          <div className="p-12 text-center bg-card/10 rounded-[3rem] border border-dashed border-white/5">
            <p className="text-sm text-muted-foreground italic">No trending songs found.</p>
          </div>
        )}
      </section>

      {/* Latest Section */}
      <section className="space-y-6">
        <div className="flex items-center space-x-2 px-2">
          <Sparkles className="text-accent w-5 h-5" />
          <h3 className="text-sm font-bold uppercase tracking-widest">Community Releases</h3>
        </div>

        {latestLoading ? (
          <div className="flex justify-center py-12">
            <Loader2 className="w-8 h-8 animate-spin text-muted-foreground" />
          </div>
        ) : filteredLatest.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredLatest.map(song => (
              <button 
                key={song.id}
                onClick={() => handlePlayClick(song)}
                className="flex items-center p-4 bg-card border border-white/5 rounded-3xl hover:bg-white/5 transition-all text-left group"
              >
                <div className="relative w-16 h-16 rounded-2xl overflow-hidden mr-4">
                  <Image src={song.coverUrl} alt={song.title} fill className="object-cover" />
                </div>
                <div className="flex-1 min-w-0">
                  <h4 className="font-bold truncate group-hover:text-primary transition-colors">{song.title}</h4>
                  <p className="text-[10px] text-muted-foreground uppercase tracking-widest font-bold">{song.artistName}</p>
                </div>
                <Music2 className="w-5 h-5 text-primary opacity-0 group-hover:opacity-100 transition-opacity" />
              </button>
            ))}
          </div>
        ) : (
          <div className="p-12 text-center bg-card/20 rounded-[3rem] border border-dashed border-white/10">
            <p className="text-sm text-muted-foreground italic">
              {queryStr ? "No matches for your search." : "No community releases yet."}
            </p>
            {!queryStr && <p className="text-[10px] text-muted-foreground/60 uppercase tracking-widest mt-2">Be the first to upload!</p>}
          </div>
        )}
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
    </div>
  );
}
