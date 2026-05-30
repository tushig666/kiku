
"use client";

import React, { useState } from 'react';
import { createUserWithEmailAndPassword, updateProfile } from 'firebase/auth';
import { setDoc, doc, serverTimestamp } from 'firebase/firestore';
import { useAuth, useFirestore } from '@/firebase';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card } from '@/components/ui/card';
import { KikuLogo } from '@/components/kiku-logo';
import { useToast } from '@/hooks/use-toast';
import Link from 'next/link';
import { Mail, Lock, User } from 'lucide-react';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';

export default function RegisterPage() {
  const auth = useAuth();
  const db = useFirestore();
  const router = useRouter();
  const { toast } = useToast();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [username, setUsername] = useState('');
  const [loading, setLoading] = useState(false);

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;

      // Sync display name to Firebase Auth profile for immediate access
      await updateProfile(user, { displayName: username });

      const profileData = {
        uid: user.uid,
        username: username,
        displayName: username,
        email: user.email,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
        favoriteGenres: [],
        stats: {
          totalTracks: 0,
          totalFavorites: 0,
          totalPlaylists: 0,
          listeningTime: 0
        }
      };

      const userRef = doc(db, 'users', user.uid);

      // Initiation of write without blocking navigation
      setDoc(userRef, profileData)
        .catch(async (serverError) => {
          const permissionError = new FirestorePermissionError({
            path: userRef.path,
            operation: 'write',
            requestResourceData: profileData,
          });
          errorEmitter.emit('permission-error', permissionError);
        });

      router.push('/profile');
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Registration Failed",
        description: error.message
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-6 space-y-10">
      <KikuLogo className="h-16 w-auto" />
      
      <Card className="w-full max-w-md p-8 bg-card/50 border-white/5 rounded-[2rem] space-y-8 backdrop-blur-xl">
        <div className="space-y-2 text-center">
          <h1 className="text-2xl font-black uppercase tracking-tighter italic">Create Account</h1>
          <p className="text-sm text-muted-foreground">Join the Kiku discovery network.</p>
        </div>

        <form onSubmit={handleRegister} className="space-y-4">
          <div className="relative">
            <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input 
              type="text" 
              placeholder="Username" 
              className="pl-10 bg-black/40 border-white/5 rounded-xl h-12"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
            />
          </div>
          <div className="relative">
            <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input 
              type="email" 
              placeholder="Email Address" 
              className="pl-10 bg-black/40 border-white/5 rounded-xl h-12"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>
          <div className="relative">
            <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input 
              type="password" 
              placeholder="Password" 
              className="pl-10 bg-black/40 border-white/5 rounded-xl h-12"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>
          <Button type="submit" className="w-full h-12 rounded-xl kiku-gradient font-bold" disabled={loading}>
            {loading ? "Creating Account..." : "Join Now"}
          </Button>
        </form>

        <p className="text-center text-sm text-muted-foreground">
          Already have an account? <Link href="/login" className="text-primary font-bold">Log In</Link>
        </p>
      </Card>
    </div>
  );
}
