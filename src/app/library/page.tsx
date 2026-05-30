
"use client";

import React, { useMemo } from 'react';
import { Button } from '@/components/ui/button';
import { Plus, Disc, Music, User, Loader2, Upload } from 'lucide-react';
import { KikuLogo } from '@/components/kiku-logo';
import { useAudio } from '@/components/player/audio-context';
import { useUser, useFirestore, useCollection } from '@/firebase';
import { collection, query, where, orderBy } from 'firebase/firestore';
import { Song } from '@/app/lib/music-types';
import Image from 'next/image';
import Link from 'next/link';

export default function LibraryPage() {
  const { playSong } = useAudio();
  const { user, loading: authLoading } = useUser();
  const db = useFirestore();

  // Query for user's own uploads
  const userSongsQuery = useMemo(() => {
    if (!user) return null;
    return query(
      collection(db, 'songs'),
      where('artistId', '==', user.uid),
      orderBy('createdAt', 'desc')
    );
  }, [db, user]);

  const { data: userSongs, loading: songsLoading } = useCollection<Song>(userSongsQuery);

  if (authLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="p-6 pt-24 max-w-2xl mx-auto space-y-12 text-center">
        <div className="space-y-4">
          <div className="w-24 h-24 bg-card rounded-full mx-auto flex items-center justify-center">
            <Disc className="w-10 h-10 text-muted-foreground" />
          </div>
          <h2 className="text-3xl font-black uppercase italic tracking-tighter">Library Locked</h2>
          <p className="text-muted-foreground max-w-sm mx-auto">Sign in to view your uploaded music and saved collection.</p>
        </div>
        <div className="flex flex-col space-y-4 max-w-xs mx-auto">
          <Button asChild className="h-14 rounded-2xl kiku-gradient font-bold text-lg">
            <Link href="/login">Log In</Link>
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 pt-12 max-w-2xl mx-auto space-y-10 pb-40">
      <header className="flex items-center justify-between">
        <KikuLogo className="h-12 w-auto" />
        <Button variant="ghost" size="icon" className="rounded-full bg-card" asChild>
          <Link href="/upload"><Plus className="w-6 h-6" /></Link>
        </Button>
      </header>

      <div className="relative rounded-[3rem] overflow-hidden h-64 flex items-end p-8 kiku-gradient group shadow-2xl shadow-primary/20">
        <div className="absolute top-8 right-8 text-white/20">
          <Disc className="w-32 h-32 animate-spin-slow" />
        </div>
        <div className="relative z-10 space-y-2 text-white">
          <h2 className="text-5xl font-black italic uppercase tracking-tighter">Your Library</h2>
          <p className="text-white/80 font-medium max-w-sm">Manage your releases and curated collection.</p>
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
        <div className="flex items-center justify-between px-2">
          <h3 className="text-xs font-bold uppercase tracking-widest text-muted-foreground">Your Uploads</h3>
          {userSongs.length > 0 && (
            <Link href="/upload" className="text-[10px] font-bold text-primary uppercase">+ New Release</Link>
          )}
        </div>

        {songsLoading ? (
          <div className="flex justify-center py-12">
            <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
          </div>
        ) : userSongs.length > 0 ? (
          <div className="space-y-3">
            {userSongs.map(song => (
              <button 
                key={song.id}
                onClick={() => playSong(song)}
                className="w-full flex items-center p-4 bg-card/40 rounded-2xl border border-white/5 hover:bg-white/5 transition-all text-left group"
              >
                <div className="relative w-14 h-14 rounded-xl overflow-hidden mr-4">
                  <Image src={song.coverUrl} alt={song.title} fill className="object-cover" />
                </div>
                <div className="flex-1 min-w-0">
                  <h4 className="font-bold text-lg truncate group-hover:text-primary transition-colors">{song.title}</h4>
                  <p className="text-[10px] text-muted-foreground uppercase tracking-widest font-bold">{song.genre || 'Independent'}</p>
                </div>
                <div className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest bg-black/40 px-3 py-1 rounded-full">
                  {song.playCount} Plays
                </div>
              </button>
            ))}
          </div>
        ) : (
          <div className="text-center py-16 bg-card/20 rounded-[3rem] border border-dashed border-white/10 flex flex-col items-center space-y-4">
            <div className="w-16 h-16 rounded-full bg-card flex items-center justify-center">
              <Upload className="w-6 h-6 text-muted-foreground" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground italic font-medium">You haven't released any music yet.</p>
              <p className="text-[10px] text-muted-foreground/60 uppercase tracking-widest mt-1">Start your journey as an independent artist.</p>
            </div>
            <Button asChild variant="outline" className="rounded-xl border-white/10 hover:border-primary/50">
              <Link href="/upload">Upload Your First Song</Link>
            </Button>
          </div>
        )}
      </section>
    </div>
  );
}
