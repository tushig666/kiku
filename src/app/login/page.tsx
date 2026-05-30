
"use client";

import React, { useState } from 'react';
import { signInWithEmailAndPassword, signInWithPopup, GoogleAuthProvider, signInAnonymously } from 'firebase/auth';
import { useAuth } from '@/firebase';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card } from '@/components/ui/card';
import { KikuLogo } from '@/components/kiku-logo';
import { useToast } from '@/hooks/use-toast';
import Link from 'next/link';
import { Chrome, Ghost, Mail, Lock } from 'lucide-react';

export default function LoginPage() {
  const auth = useAuth();
  const router = useRouter();
  const { toast } = useToast();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleEmailLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await signInWithEmailAndPassword(auth, email, password);
      router.push('/profile');
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Login Failed",
        description: error.message
      });
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    const provider = new GoogleAuthProvider();
    try {
      await signInWithPopup(auth, provider);
      router.push('/profile');
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Google Sign-In Failed",
        description: error.message
      });
    }
  };

  const handleAnonymousLogin = async () => {
    try {
      await signInAnonymously(auth);
      router.push('/profile');
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Guest Access Failed",
        description: error.message
      });
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-6 space-y-10">
      <KikuLogo className="h-16 w-auto" />
      
      <Card className="w-full max-w-md p-8 bg-card/50 border-white/5 rounded-[2rem] space-y-8 backdrop-blur-xl">
        <div className="space-y-2 text-center">
          <h1 className="text-2xl font-black uppercase tracking-tighter italic">Welcome Back</h1>
          <p className="text-sm text-muted-foreground">Log in to sync your discovery history.</p>
        </div>

        <form onSubmit={handleEmailLogin} className="space-y-4">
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
            {loading ? "Authenticating..." : "Sign In"}
          </Button>
        </form>

        <div className="relative">
          <div className="absolute inset-0 flex items-center"><span className="w-full border-t border-white/5" /></div>
          <div className="relative flex justify-center text-xs uppercase"><span className="bg-transparent px-2 text-muted-foreground">Or continue with</span></div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <Button variant="outline" onClick={handleGoogleLogin} className="rounded-xl h-12 border-white/5 bg-black/20">
            <Chrome className="w-4 h-4 mr-2" /> Google
          </Button>
          <Button variant="outline" onClick={handleAnonymousLogin} className="rounded-xl h-12 border-white/5 bg-black/20">
            <Ghost className="w-4 h-4 mr-2" /> Guest
          </Button>
        </div>

        <p className="text-center text-sm text-muted-foreground">
          Don't have an account? <Link href="/register" className="text-primary font-bold">Sign Up</Link>
        </p>
      </Card>
    </div>
  );
}
