
"use client";

import React, { useState, useRef } from 'react';
import { useUser, useFirestore, useFirebase } from '@/firebase';
import { doc, setDoc, serverTimestamp } from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { KikuLogo } from '@/components/kiku-logo';
import { Music, Upload, ImageIcon, CheckCircle2, ArrowLeft, Loader2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import Link from 'next/link';
import Image from 'next/image';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';

const GENRES = ["Hip-Hop", "Lo-Fi", "Techno", "House", "Ambient", "Jazz", "Classical", "Rock", "Pop", "EDM"];

export default function UploadPage() {
  const { user, loading: userLoading } = useUser();
  const db = useFirestore();
  const { storage } = useFirebase();
  const router = useRouter();
  const { toast } = useToast();

  const [title, setTitle] = useState('');
  const [genre, setGenre] = useState('');
  const [isUploading, setIsUploading] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  
  const [audioFile, setAudioFile] = useState<File | null>(null);
  const [coverFile, setCoverFile] = useState<File | null>(null);
  const [coverPreview, setCoverPreview] = useState<string | null>(null);

  const audioInputRef = useRef<HTMLInputElement>(null);
  const coverInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>, type: 'audio' | 'cover') => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (type === 'audio') {
      setAudioFile(file);
    } else {
      setCoverFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setCoverPreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    if (!audioFile || !title || !genre) {
      toast({
        variant: "destructive",
        title: "Missing Information",
        description: "Please provide a title, genre, and audio file."
      });
      return;
    }

    setIsUploading(true);

    try {
      const songId = `song-${Date.now()}`;
      
      // 1. Upload Audio File with explicit MIME type metadata
      const audioExtension = audioFile.name.split('.').pop() || 'mp3';
      const audioPath = `audio/${user.uid}/${songId}.${audioExtension}`;
      const audioStorageRef = ref(storage, audioPath);
      
      // CRITICAL: Set explicit Content-Type from the file
      const audioMetadata = { 
        contentType: audioFile.type || 'audio/mpeg'
      };
      
      console.log("KIKU UPLOAD AUDIT: Starting audio upload", { path: audioPath, contentType: audioMetadata.contentType });
      const audioSnapshot = await uploadBytes(audioStorageRef, audioFile, audioMetadata);
      const audioUrl = await getDownloadURL(audioSnapshot.ref);

      // 2. Upload Cover Image
      let coverUrl = `https://picsum.photos/seed/${songId}/400/400`;
      if (coverFile) {
        const coverExtension = coverFile.name.split('.').pop() || 'jpg';
        const coverPath = `covers/${user.uid}/${songId}.${coverExtension}`;
        const coverStorageRef = ref(storage, coverPath);
        const coverMetadata = { contentType: coverFile.type || 'image/jpeg' };
        const coverSnapshot = await uploadBytes(coverStorageRef, coverFile, coverMetadata);
        coverUrl = await getDownloadURL(coverSnapshot.ref);
      }

      const songData = {
        id: songId,
        title: title,
        artistId: user.uid,
        artistName: user.displayName || user.email?.split('@')[0] || "Independent Artist",
        genre: genre,
        coverUrl: coverUrl,
        audioUrl: audioUrl,
        playCount: 0,
        likeCount: 0,
        createdAt: serverTimestamp()
      };

      const songRef = doc(db, 'songs', songId);
      await setDoc(songRef, songData);

      setIsUploading(false);
      setIsSuccess(true);
      toast({
        title: "Upload Successful",
        description: `${title} is now available on Kiku.`
      });
      setTimeout(() => router.push('/library'), 2000);

    } catch (err: any) {
      console.error("KIKU UPLOAD AUDIT: Upload FAILED", err);
      setIsUploading(false);
      toast({
        variant: "destructive",
        title: "Upload Failed",
        description: err.message || "An error occurred during upload."
      });
      errorEmitter.emit('permission-error', new FirestorePermissionError({
        path: `songs/${title}`,
        operation: 'create',
      }));
    }
  };

  if (userLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!user) {
    router.push('/login');
    return null;
  }

  if (isSuccess) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-6 text-center space-y-6">
        <CheckCircle2 className="w-20 h-20 text-primary animate-bounce" />
        <h1 className="text-4xl font-black uppercase italic tracking-tighter">Track Released</h1>
        <p className="text-muted-foreground">Redirecting to your library...</p>
      </div>
    );
  }

  return (
    <div className="p-6 pt-12 max-w-2xl mx-auto space-y-10 pb-40">
      <header className="flex items-center space-x-4">
        <Button variant="ghost" size="icon" asChild>
          <Link href="/"><ArrowLeft className="w-6 h-6" /></Link>
        </Button>
        <KikuLogo className="h-10 w-auto" />
      </header>

      <div className="space-y-2">
        <h1 className="text-4xl font-black uppercase italic tracking-tighter">Release Music</h1>
        <p className="text-sm text-muted-foreground">Publish your high-fidelity audio to the Kiku network.</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-8">
        <section className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="space-y-6">
            <div className="space-y-2">
              <Label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Song Title</Label>
              <Input 
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Name your track" 
                className="bg-card border-white/5 rounded-2xl h-14 text-lg font-bold"
                required
              />
            </div>

            <div className="space-y-3">
              <Label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Select Genre</Label>
              <div className="flex flex-wrap gap-2">
                {GENRES.map((g) => (
                  <button
                    key={g}
                    type="button"
                    onClick={() => setGenre(g)}
                    className={`px-4 py-2 rounded-full text-[10px] font-bold uppercase tracking-widest transition-all border ${
                      genre === g 
                      ? "bg-primary border-primary text-white" 
                      : "bg-card border-white/5 text-muted-foreground hover:border-primary/50"
                    }`}
                  >
                    {g}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="space-y-6">
            <div className="space-y-2">
              <Label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Cover Art</Label>
              <div 
                onClick={() => coverInputRef.current?.click()}
                className="relative aspect-square bg-card border border-dashed border-white/10 rounded-[2.5rem] flex flex-col items-center justify-center cursor-pointer hover:border-primary/50 transition-all overflow-hidden group shadow-2xl"
              >
                {coverPreview ? (
                  <Image src={coverPreview} alt="Preview" fill className="object-cover group-hover:scale-105 transition-transform" />
                ) : (
                  <>
                    <ImageIcon className="w-12 h-12 text-muted-foreground mb-2" />
                    <span className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Pick Image</span>
                  </>
                )}
                <input type="file" ref={coverInputRef} className="hidden" accept="image/*" onChange={(e) => handleFileChange(e, 'cover')} />
              </div>
            </div>
          </div>
        </section>

        <section className="space-y-4">
          <Label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Audio Source</Label>
          <div 
            onClick={() => audioInputRef.current?.click()}
            className={`p-10 border border-dashed rounded-[3rem] text-center space-y-4 cursor-pointer transition-all ${
              audioFile ? "bg-primary/10 border-primary" : "bg-card border-white/10 hover:border-primary/50"
            }`}
          >
            <div className={`w-16 h-16 rounded-full mx-auto flex items-center justify-center ${audioFile ? "bg-primary" : "bg-black/40"}`}>
              {audioFile ? <Music className="w-8 h-8 text-white" /> : <Upload className="w-8 h-8 text-muted-foreground" />}
            </div>
            <div>
              <p className="font-bold uppercase tracking-tighter text-xl italic">
                {audioFile ? audioFile.name : "Select Audio File"}
              </p>
              <p className="text-[10px] text-muted-foreground uppercase tracking-[0.2em] mt-1">MP3, WAV, or FLAC supported</p>
            </div>
            <input type="file" ref={audioInputRef} className="hidden" accept="audio/*" onChange={(e) => handleFileChange(e, 'audio')} />
          </div>
        </section>

        <Button 
          type="submit" 
          disabled={isUploading}
          className="w-full h-16 rounded-[2rem] kiku-gradient text-xl font-black italic uppercase tracking-tighter shadow-2xl shadow-primary/40 disabled:opacity-50"
        >
          {isUploading ? (
            <span className="flex items-center"><Loader2 className="w-6 h-6 animate-spin mr-3" /> Processing...</span>
          ) : "Publish Release"}
        </Button>
      </form>
    </div>
  );
}
