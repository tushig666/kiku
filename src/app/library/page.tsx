
"use client";

import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Heart, Plus, Sparkles, MoreVertical, Play, Clock, Share2, Youtube, Globe } from 'lucide-react';
import { useAudio, type Track } from '@/components/player/audio-context';
import { generatePlaylistTitleDescription } from '@/ai/flows/generate-playlist-title-description';
import { useToast } from '@/hooks/use-toast';
import { KikuLogo } from '@/components/kiku-logo';
import Image from 'next/image';

const MY_TRACKS: Track[] = [
  {
    id: 'yt-1',
    title: 'Lofi Girl - chill lofi hip hop beats',
    artist: 'Lofi Girl',
    coverUrl: 'https://picsum.photos/seed/lofi1/400/400',
    provider: 'youtube',
    providerId: 'jfKfPfyJRdk',
  }
];

export default function LibraryPage() {
  const { playTrack } = useAudio();
  const { toast } = useToast();
  const [curating, setCurating] = useState(false);
  const [playlistInfo, setPlaylistInfo] = useState({ title: 'My Library', description: 'Your metadata collection on Kiku.' });

  const handleAICurate = async () => {
    if (MY_TRACKS.length === 0) {
      toast({
        variant: "destructive",
        title: "No tracks found",
        description: "Add some tracks to your library first.",
      });
      return;
    }
    setCurating(true);
    try {
      const tracks = MY_TRACKS.map(t => ({ title: t.title, artist: t.artist }));
      const result = await generatePlaylistTitleDescription({ tracks });
      setPlaylistInfo(result);
      toast({
        title: "AI Curated!",
        description: "Your library insights have been updated.",
      });
    } catch (err) {
      console.error(err);
    } finally {
      setCurating(false);
    }
  };

  return (
    <div className="p-6 pt-12 max-w-2xl mx-auto space-y-10">
      <header className="flex items-center justify-between">
        <KikuLogo className="h-12 w-auto" />
        <Button variant="ghost" size="icon" className="rounded-full bg-card">
          <Plus className="w-6 h-6" />
        </Button>
      </header>

      <div className="relative rounded-3xl overflow-hidden h-64 flex items-end p-8 kiku-gradient group shadow-2xl shadow-primary/20">
        <div className="absolute top-0 right-0 p-4 opacity-50 group-hover:opacity-100 transition-opacity">
          <Heart className="w-32 h-32 fill-white/10 text-white/5" />
        </div>
        <div className="relative z-10 space-y-2">
          <div className="flex items-center space-x-2">
             <h2 className="text-4xl font-black uppercase italic tracking-tighter">{playlistInfo.title}</h2>
             <Button 
               variant="ghost" 
               size="icon" 
               className="rounded-full bg-white/20 text-white hover:bg-white/30"
               onClick={handleAICurate}
               disabled={curating}
             >
               <Sparkles className={`w-5 h-5 ${curating ? 'animate-spin' : ''}`} />
             </Button>
          </div>
          <p className="text-white/80 font-medium max-w-sm line-clamp-2">{playlistInfo.description}</p>
          <div className="flex items-center space-x-4 pt-2">
            <Button 
              className="rounded-full bg-white text-black hover:bg-white/90 h-12 px-8 font-bold" 
              disabled={MY_TRACKS.length === 0}
              onClick={() => playTrack(MY_TRACKS[0])}
            >
              <Play className="w-5 h-5 fill-current mr-2" /> Play All
            </Button>
            <Button variant="ghost" size="icon" className="rounded-full bg-black/20 text-white border border-white/10">
              <Share2 className="w-5 h-5" />
            </Button>
          </div>
        </div>
      </div>

      <section className="space-y-4">
        <div className="flex items-center justify-between px-2">
          <h3 className="text-xs font-bold uppercase tracking-widest text-muted-foreground">Saved Metadata</h3>
          <div className="flex items-center space-x-2 text-muted-foreground">
             <Clock className="w-4 h-4" />
             <span className="text-xs font-bold">Cloud Sync On</span>
          </div>
        </div>

        {MY_TRACKS.length > 0 ? (
          <div className="grid grid-cols-1 gap-2">
            {MY_TRACKS.map((track) => (
              <div 
                key={track.id} 
                className="flex items-center p-3 rounded-2xl bg-card/20 border border-white/5 hover:bg-card hover:border-white/10 transition-all group cursor-pointer"
                onClick={() => playTrack(track)}
              >
                <div className="relative w-14 h-14 rounded-lg overflow-hidden mr-4">
                  <Image src={track.coverUrl} alt={track.title} fill className="object-cover" />
                  <div className="absolute top-1 right-1">
                    {track.provider === 'youtube' && <Youtube className="w-4 h-4 text-red-500 fill-white" />}
                    {track.provider === 'soundcloud' && <Globe className="w-4 h-4 text-orange-500" />}
                  </div>
                </div>
                <div className="flex-1 min-w-0">
                  <h4 className="font-bold truncate text-base group-hover:text-primary transition-colors">{track.title}</h4>
                  <p className="text-xs text-primary font-medium">{track.artist}</p>
                </div>
                <Button variant="ghost" size="icon" className="opacity-0 group-hover:opacity-100 transition-opacity">
                  <MoreVertical className="w-5 h-5 text-muted-foreground" />
                </Button>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-10 bg-card/20 rounded-3xl border border-dashed border-white/5">
            <p className="text-sm text-muted-foreground">Your Kiku library is empty.</p>
          </div>
        )}
      </section>

      <section className="space-y-6">
        <h3 className="text-xs font-bold uppercase tracking-widest text-muted-foreground px-2">Cloud Metadata Sync</h3>
        <Card className="p-6 bg-card border-white/5 rounded-3xl space-y-4">
          <div className="flex items-center space-x-4">
            <div className="w-12 h-12 rounded-full bg-primary/20 flex items-center justify-center">
              <div className="w-3 h-3 bg-primary rounded-full animate-pulse" />
            </div>
            <div>
              <h4 className="font-bold">Sync Status: Active</h4>
              <p className="text-sm text-muted-foreground">Library metadata is backed up to Firestore.</p>
            </div>
          </div>
          <Button variant="secondary" className="w-full rounded-xl font-bold bg-white/5 border border-white/10">
            Manage Cloud Backup
          </Button>
        </Card>
      </section>
    </div>
  );
}
