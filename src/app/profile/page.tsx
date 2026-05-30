
"use client";

import React, { useMemo, useState } from 'react';
import { useUser, useFirestore, useDoc, useAuth } from '@/firebase';
import { doc, setDoc, deleteDoc, serverTimestamp, arrayUnion, arrayRemove } from 'firebase/firestore';
import { signOut, deleteUser, updateProfile } from 'firebase/auth';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { 
  Settings, LogOut, Shield, Music, Globe, Clock, 
  ChevronRight, Heart, Trash2, Edit2, User as UserIcon, X, Image as ImageIcon
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';

const GENRE_OPTIONS = ["Hip-Hop", "Lo-Fi", "Techno", "House", "Ambient", "Jazz", "Classical", "Rock", "Pop", "EDM"];

export default function ProfilePage() {
  const { user, loading: authLoading } = useUser();
  const db = useFirestore();
  const auth = useAuth();
  const router = useRouter();
  const { toast } = useToast();

  const [editName, setEditName] = useState('');
  const [editBio, setEditBio] = useState('');
  const [editAvatarUrl, setEditAvatarUrl] = useState('');
  const [isEditing, setIsEditing] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);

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

  const handleUpdateProfile = () => {
    if (!user || !userRef) return;
    
    const updates = {
      displayName: editName || profile?.displayName || user.displayName || "",
      bio: editBio || profile?.bio || "",
      avatarUrl: editAvatarUrl || profile?.avatarUrl || "",
      updatedAt: serverTimestamp(),
    };

    setDoc(userRef, updates, { merge: true })
      .then(() => {
        if (editName) updateProfile(user, { displayName: editName });
        if (editAvatarUrl) updateProfile(user, { photoURL: editAvatarUrl });
        setIsEditing(false);
        toast({ title: "Profile Updated", description: "Your details have been saved." });
      })
      .catch(async (err) => {
        errorEmitter.emit('permission-error', new FirestorePermissionError({
          path: userRef.path,
          operation: 'write',
          requestResourceData: updates,
        }));
      });
  };

  const handleUpdateSettings = (updates: any) => {
    if (!userRef) return;
    setDoc(userRef, { ...updates, updatedAt: serverTimestamp() }, { merge: true })
      .catch(async () => {
        errorEmitter.emit('permission-error', new FirestorePermissionError({ 
          path: userRef.path, 
          operation: 'write',
          requestResourceData: updates
        }));
      });
  };

  const handleAddGenre = (genre: string) => {
    if (!userRef) return;
    const updates = {
      favoriteGenres: arrayUnion(genre),
      updatedAt: serverTimestamp()
    };
    setDoc(userRef, updates, { merge: true })
      .catch(async () => {
        errorEmitter.emit('permission-error', new FirestorePermissionError({ 
          path: userRef.path, 
          operation: 'write',
          requestResourceData: updates
        }));
      });
  };

  const handleRemoveGenre = (genre: string) => {
    if (!userRef) return;
    const updates = {
      favoriteGenres: arrayRemove(genre),
      updatedAt: serverTimestamp()
    };
    setDoc(userRef, updates, { merge: true })
      .catch(async () => {
        errorEmitter.emit('permission-error', new FirestorePermissionError({ 
          path: userRef.path, 
          operation: 'write',
          requestResourceData: updates
        }));
      });
  };

  const handleDeleteAccount = async () => {
    if (!user || !userRef) return;
    try {
      await deleteDoc(userRef);
      await deleteUser(user);
      router.push('/register');
      toast({ title: "Account Deleted", description: "Your data has been permanently removed." });
    } catch (error: any) {
      toast({ 
        variant: "destructive", 
        title: "Security Limitation", 
        description: "Please sign out and sign in again to perform this sensitive action." 
      });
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

  const displayName = profile?.displayName || user.displayName || profile?.username || user.email?.split('@')[0] || "User";
  const initial = displayName.charAt(0).toUpperCase();

  return (
    <div className="p-6 pt-12 max-w-2xl mx-auto space-y-10 pb-40">
      <header className="flex flex-col items-center space-y-6">
        <div className="relative group">
          <Avatar className="w-32 h-32 border-4 border-card rounded-[2.5rem] shadow-2xl overflow-hidden">
            {(profile?.avatarUrl || user.photoURL) && <AvatarImage src={profile?.avatarUrl || user.photoURL || ""} alt={displayName} className="object-cover" />}
            <AvatarFallback className="bg-secondary text-3xl font-black italic text-muted-foreground">
              {initial || <UserIcon className="w-12 h-12" />}
            </AvatarFallback>
          </Avatar>
          
          <Dialog open={isEditing} onOpenChange={setIsEditing}>
            <DialogTrigger asChild>
              <button className="absolute bottom-0 right-0 bg-primary p-2 rounded-2xl border-4 border-background hover:scale-110 transition-transform shadow-lg">
                <Edit2 className="w-4 h-4 text-white" />
              </button>
            </DialogTrigger>
            <DialogContent className="bg-card border-white/5 rounded-[2rem] text-foreground sm:max-w-md">
              <DialogHeader>
                <DialogTitle className="text-xl font-black uppercase italic tracking-tighter">Edit Profile</DialogTitle>
                <DialogDescription className="text-muted-foreground">Modify your public Kiku identity.</DialogDescription>
              </DialogHeader>
              <div className="space-y-6 py-4">
                <div className="space-y-2">
                  <label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Display Name</label>
                  <Input 
                    defaultValue={displayName} 
                    onChange={(e) => setEditName(e.target.value)}
                    className="bg-black/40 border-white/5 rounded-xl h-12" 
                    placeholder="Enter your name"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Avatar URL</label>
                  <div className="relative">
                    <ImageIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                    <Input 
                      defaultValue={profile?.avatarUrl || user.photoURL || ""} 
                      onChange={(e) => setEditAvatarUrl(e.target.value)}
                      className="bg-black/40 border-white/5 rounded-xl h-12 pl-10" 
                      placeholder="https://example.com/image.jpg"
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Bio</label>
                  <Textarea 
                    defaultValue={profile?.bio} 
                    onChange={(e) => setEditBio(e.target.value)}
                    className="bg-black/40 border-white/5 rounded-xl min-h-[100px]" 
                    placeholder="Tell the Kiku community about yourself"
                  />
                </div>
              </div>
              <DialogFooter>
                <Button onClick={handleUpdateProfile} className="w-full h-12 rounded-xl kiku-gradient font-bold">Save Changes</Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
        
        <div className="text-center space-y-2">
          <h1 className="text-3xl font-black uppercase italic tracking-tighter">{displayName}</h1>
          <p className="text-sm text-muted-foreground flex items-center justify-center space-x-2">
            <Globe className="w-3 h-3" />
            <span>{profile?.email || user.email}</span>
            {user.isAnonymous && <Badge variant="secondary" className="text-[8px] uppercase">Guest</Badge>}
          </p>
          {profile?.bio && <p className="text-sm text-muted-foreground/80 max-w-xs mx-auto italic">"{profile.bio}"</p>}
        </div>
      </header>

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

      <section className="space-y-4">
        <h3 className="text-xs font-bold uppercase tracking-widest text-muted-foreground px-1">Discovery Preferences</h3>
        <Card className="bg-card border-white/5 rounded-3xl overflow-hidden">
          <div className="p-6 space-y-4">
             <div className="flex flex-wrap gap-2">
               {profile?.favoriteGenres?.map((genre: string) => (
                 <Badge key={genre} variant="outline" className="px-3 py-1 rounded-full border-white/10 bg-primary/20 text-[10px] uppercase font-bold flex items-center space-x-2">
                   <span>{genre}</span>
                   <button onClick={() => handleRemoveGenre(genre)}><X className="w-3 h-3 hover:text-red-500" /></button>
                 </Badge>
               ))}
               {(!profile?.favoriteGenres || profile.favoriteGenres.length === 0) && (
                 <p className="text-xs text-muted-foreground italic">No genres selected.</p>
               )}
             </div>
             
             <Dialog>
               <DialogTrigger asChild>
                 <button className="text-[10px] font-bold text-primary uppercase">+ Add Genre</button>
               </DialogTrigger>
               <DialogContent className="bg-card border-white/5 rounded-[2rem] text-foreground">
                 <DialogHeader>
                   <DialogTitle className="text-xl font-black uppercase italic tracking-tighter">Select Genres</DialogTitle>
                 </DialogHeader>
                 <div className="grid grid-cols-2 gap-2 py-4">
                   {GENRE_OPTIONS.filter(g => !profile?.favoriteGenres?.includes(g)).map(genre => (
                     <Button 
                       key={genre} 
                       variant="outline" 
                       onClick={() => handleAddGenre(genre)}
                       className="rounded-xl border-white/5 bg-black/20 hover:bg-primary/20"
                     >
                       {genre}
                     </Button>
                   ))}
                 </div>
               </DialogContent>
             </Dialog>
          </div>
        </Card>
      </section>

      <section className="space-y-4">
        <h3 className="text-xs font-bold uppercase tracking-widest text-muted-foreground px-1">Account & Security</h3>
        <Card className="bg-card border-white/5 rounded-3xl overflow-hidden divide-y divide-white/5">
          <Dialog open={isSettingsOpen} onOpenChange={setIsSettingsOpen}>
            <DialogTrigger asChild>
              <button className="w-full p-5 flex items-center space-x-4 hover:bg-white/5 transition-colors text-left">
                <Settings className="w-5 h-5 text-muted-foreground" />
                <span className="flex-1 font-medium">Settings & Privacy</span>
                <ChevronRight className="w-4 h-4 text-muted-foreground" />
              </button>
            </DialogTrigger>
            <DialogContent className="bg-card border-white/5 rounded-[2rem] text-foreground sm:max-w-md">
              <DialogHeader>
                <DialogTitle className="text-xl font-black uppercase italic tracking-tighter">Settings & Privacy</DialogTitle>
                <DialogDescription className="text-muted-foreground">Manage your Kiku experience and privacy.</DialogDescription>
              </DialogHeader>
              <div className="space-y-6 py-4">
                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label className="text-sm font-bold uppercase tracking-widest">Public Profile</Label>
                    <p className="text-xs text-muted-foreground">Allow others to find your discovery stats.</p>
                  </div>
                  <Switch 
                    checked={profile?.isPublic !== false} 
                    onCheckedChange={(checked) => handleUpdateSettings({ isPublic: checked })}
                  />
                </div>

                <Separator className="bg-white/10" />

                <div className="space-y-2">
                  <Label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Language Preference</Label>
                  <Input 
                    defaultValue={profile?.language || "English"} 
                    onChange={(e) => handleUpdateSettings({ language: e.target.value })}
                    className="bg-black/40 border-white/5 rounded-xl h-12" 
                  />
                </div>
                
                <div className="space-y-2">
                  <Label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Country / Region</Label>
                  <Input 
                    defaultValue={profile?.country || "Earth"} 
                    onChange={(e) => handleUpdateSettings({ country: e.target.value })}
                    className="bg-black/40 border-white/5 rounded-xl h-12" 
                  />
                </div>
              </div>
              <DialogFooter>
                <Button onClick={() => setIsSettingsOpen(false)} className="w-full h-12 rounded-xl kiku-gradient font-bold">Done</Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
          
          <button onClick={handleSignOut} className="w-full p-5 flex items-center space-x-4 hover:bg-white/5 transition-colors text-destructive">
            <LogOut className="w-5 h-5" />
            <span className="flex-1 text-left font-medium">Sign Out</span>
          </button>

          <AlertDialog>
            <AlertDialogTrigger asChild>
              <button className="w-full p-5 flex items-center space-x-4 hover:bg-red-500/5 transition-colors text-red-500/60">
                <Trash2 className="w-5 h-5" />
                <span className="flex-1 text-left font-medium">Delete Account</span>
              </button>
            </AlertDialogTrigger>
            <AlertDialogContent className="bg-card border-white/5 rounded-[2rem] text-foreground">
              <AlertDialogHeader>
                <AlertDialogTitle className="text-xl font-black uppercase italic tracking-tighter">Are you absolutely sure?</AlertDialogTitle>
                <AlertDialogDescription className="text-muted-foreground">
                  This action cannot be undone. This will permanently delete your account and remove your discovery data from our servers.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel className="rounded-xl border-white/5 bg-black/20">Cancel</AlertDialogCancel>
                <AlertDialogAction onClick={handleDeleteAccount} className="rounded-xl bg-destructive text-destructive-foreground hover:bg-destructive/90">
                  Delete Permanently
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </Card>
      </section>
      
      <p className="text-center text-[10px] text-muted-foreground uppercase tracking-[0.2em]">
        NeoKiku Architecture v1.0.0
      </p>
    </div>
  );
}
