"use client";

import React, { useState } from 'react';
import { Input } from '@/components/ui/input';
import { Search, Youtube, Music, Globe } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { KikuLogo } from '@/components/kiku-logo';

const RECOMMENDED_SOURCES = [
  { name: 'YouTube', icon: Youtube, color: 'text-red-500' },
  { name: 'SoundCloud', icon: Globe, color: 'text-orange-500' },
  { name: 'Collections', icon: Music, color: 'text-primary' },
];

export default function SearchPage() {
  const [query, setQuery] = useState('');
  const { toast } = useToast();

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
