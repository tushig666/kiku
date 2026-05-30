
"use client";

import React, { useMemo } from 'react';
import { useUser, useFirestore, useDoc, useAuth } from '@/firebase';
import { doc, updateDoc, serverTimestamp } from 'firebase/firestore';
import { signOut } from 'firebase/auth';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { 
  Settings, LogOut, Shield, Music, Globe, Clock, 
  ChevronRight, Heart, Trash2, Edit2, User as UserIcon
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

export default function ProfilePage() {
  const { user, loading: authLoading } = useUser();
  const db = useFirestore();
  const auth = useAuth();
  const router = useRouter();
  const { toast } = useToast();

  const userRef = useMemo(() => user ? doc(db, 'users', user.uid) : null, [db, user]);
  const { data: profile, loading: profileLoading } = useDoc(userRef);

  const handleSignOut = async () => {
    try {
      await signOut(auth);
      router.push('/login');
    } catch (error: any) {
      toast({ variant: "destructive", title: "Error", description: error.message });
    }
  };

  if (authLoading || profileLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="p-6 pt-24 max-w-2xl mx-auto space-y-12 text-center">
        <div className="space-y-4">
          <div className="w-24 h-24 bg-card rounded-full mx-auto flex items-center justify-center">
            <Shield className="w-10 h-10 text-muted-foreground" />
          </div>
          <h2 className="text-3xl font-black uppercase italic tracking-tighter">Identity Required</h2>
          <p className="text-muted-foreground max-w-sm mx-auto">Sign in to unlock personalized discovery, library sync, and profile stats.</p>
        </div>
        <div className="flex flex-col space-y-4 max-w-xs mx-auto">
          <Button onClick={() => router.push('/login')} className="h-14 rounded-2xl kiku-gradient font-bold text-lg">Log In</Button>
          <Button variant="ghost" onClick={() => router.push('/register')} className="h-14 rounded-2xl border border-white/5 font-bold">Create Account</Button>
        </div>
      </div>
    );
  }

  // Fallback chain: Firestore Profile Name -> Auth Display Name -> Firestore Username -> Email Prefix -> "User"
  const displayName = profile?.displayName || user.displayName || profile?.username || user.email?.split('@')[0] || "User";
  const initial = displayName.charAt(0).toUpperCase();

  return (
    <div className="p-6 pt-12 max-w-2xl mx-auto space-y-10 pb-40">
      {/* Profile Header */}
      <header className="flex flex-col items-center space-y-6">
        <div className="relative group">
          <Avatar className="w-32 h-32 border-4 border-card rounded-[2.5rem] shadow-2xl">
            {profile?.avatarUrl && <AvatarImage src={profile.avatarUrl} alt={displayName} />}
            <AvatarFallback className="bg-secondary text-3xl font-black italic text-muted-foreground">
              {initial || <UserIcon className="w-12 h-12" />}
            </AvatarFallback>
          </Avatar>
          <button className="absolute bottom-0 right-0 bg-primary p-2 rounded-2xl border-4 border-background group-hover:scale-110 transition-transform">
            <Edit2 className="w-4 h-4 text-white" />
          </button>
        </div>
        
        <div className="text-center space-y-2">
          <h1 className="text-3xl font-black uppercase italic tracking-tighter">{displayName}</h1>
          <p className="text-sm text-muted-foreground flex items-center justify-center space-x-2">
            <Globe className="w-3 h-3" />
            <span>{profile?.email || user.email}</span>
            {user.isAnonymous && <Badge variant="secondary" className="text-[8px] uppercase">Guest</Badge>}
          </p>
        </div>
      </header>

      {/* Stats Grid */}
      <section className="grid grid-cols-2 gap-4">
        {[
          { label: 'Saved Tracks', value: profile?.stats?.totalTracks || 0, icon: Music },
          { label: 'Listening Time', value: `${profile?.stats?.listeningTime || 0}m`, icon: Clock },
          { label: 'Favorites', value: profile?.stats?.totalFavorites || 0, icon: Heart },
          { label: 'Playlists', value: profile?.stats?.totalPlaylists || 0, icon: Settings },
        ].map((stat) => (
          <Card key={stat.label} className="p-4 bg-card border-white/5 rounded-3xl flex items-center space-x-4">
            <div className="p-2 bg-black/40 rounded-xl"><stat.icon className="w-5 h-5 text-primary" /></div>
            <div>
              <p className="text-[10px] font-bold uppercase text-muted-foreground tracking-widest">{stat.label}</p>
              <p className="text-lg font-black italic">{stat.value}</p>
            </div>
          </Card>
        ))}
      </section>

      {/* Preferences Section */}
      <section className="space-y-4">
        <h3 className="text-xs font-bold uppercase tracking-widest text-muted-foreground px-1">Discovery Preferences</h3>
        <Card className="bg-card border-white/5 rounded-3xl overflow-hidden divide-y divide-white/5">
          <button className="w-full p-6 flex items-center justify-between hover:bg-white/5 transition-colors">
            <div className="flex items-center space-x-4">
              <div className="p-2 bg-primary/10 rounded-xl"><Music className="w-5 h-5 text-primary" /></div>
              <div className="text-left">
                <p className="font-bold">Favorite Genres</p>
                <p className="text-xs text-muted-foreground">Customize your discovery feed.</p>
              </div>
            </div>
            <ChevronRight className="w-5 h-5 text-muted-foreground" />
          </button>
          
          <div className="p-6 space-y-3">
             <div className="flex flex-wrap gap-2">
               {(profile?.favoriteGenres && profile.favoriteGenres.length > 0) ? profile.favoriteGenres.map((genre: string) => (
                 <Badge key={genre} variant="outline" className="px-3 py-1 rounded-full border-white/10 bg-black/40 text-[10px] uppercase font-bold">
                   {genre}
                 </Badge>
               )) : ["Hip-Hop", "Lo-Fi", "Techno"].map((genre: string) => (
                 <Badge key={genre} variant="outline" className="px-3 py-1 rounded-full border-white/10 bg-black/40 text-[10px] uppercase font-bold opacity-50">
                   {genre}
                 </Badge>
               ))}
               <button className="text-[10px] font-bold text-primary uppercase ml-2">+ Add Genre</button>
             </div>
          </div>
        </Card>
      </section>

      {/* Account Section */}
      <section className="space-y-4">
        <h3 className="text-xs font-bold uppercase tracking-widest text-muted-foreground px-1">Account & Security</h3>
        <Card className="bg-card border-white/5 rounded-3xl overflow-hidden divide-y divide-white/5">
          <button className="w-full p-5 flex items-center space-x-4 hover:bg-white/5 transition-colors">
            <Settings className="w-5 h-5 text-muted-foreground" />
            <span className="flex-1 text-left font-medium">Settings & Privacy</span>
            <ChevronRight className="w-4 h-4 text-muted-foreground" />
          </button>
          <button onClick={handleSignOut} className="w-full p-5 flex items-center space-x-4 hover:bg-white/5 transition-colors text-destructive">
            <LogOut className="w-5 h-5" />
            <span className="flex-1 text-left font-medium">Sign Out</span>
          </button>
          <button className="w-full p-5 flex items-center space-x-4 hover:bg-red-500/5 transition-colors text-red-500/60">
            <Trash2 className="w-5 h-5" />
            <span className="flex-1 text-left font-medium">Delete Account</span>
          </button>
        </Card>
      </section>
      
      <p className="text-center text-[10px] text-muted-foreground uppercase tracking-[0.2em]">
        NeoKiku Architecture v1.0.0
      </p>
    </div>
  );
}
