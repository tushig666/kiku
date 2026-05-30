"use client";

import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Plus, Clock } from 'lucide-react';
import { KikuLogo } from '@/components/kiku-logo';

export default function LibraryPage() {
  const [playlistInfo] = useState({ title: 'My Library', description: 'Your metadata collection on Kiku.' });

  return (
    <div className="p-6 pt-12 max-w-2xl mx-auto space-y-10">
      <header className="flex items-center justify-between">
        <KikuLogo className="h-12 w-auto" />
        <Button variant="ghost" size="icon" className="rounded-full bg-card">
          <Plus className="w-6 h-6" />
        </Button>
      </header>

      <div className="relative rounded-3xl overflow-hidden h-64 flex items-end p-8 kiku-gradient group shadow-2xl shadow-primary/20">
        <div className="relative z-10 space-y-2 text-white">
          <h2 className="text-4xl font-black uppercase italic tracking-tighter">{playlistInfo.title}</h2>
          <p className="text-white/80 font-medium max-w-sm line-clamp-2">{playlistInfo.description}</p>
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

        <div className="text-center py-20 bg-card/20 rounded-3xl border border-dashed border-white/5">
          <p className="text-sm text-muted-foreground italic font-medium">Your Kiku library is empty.</p>
          <p className="text-[10px] text-muted-foreground/60 uppercase tracking-widest mt-2">Discover content to build your collection</p>
        </div>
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
