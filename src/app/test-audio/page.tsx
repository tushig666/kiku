
"use client";

import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { KikuLogo } from '@/components/kiku-logo';
import { Play, Activity, Info } from 'lucide-react';

export default function TestAudioPage() {
  const [logs, setLogs] = useState<string[]>([]);
  const [status, setStatus] = useState<'idle' | 'playing' | 'error'>('idle');

  const addLog = (msg: string) => {
    setLogs(prev => [`[${new Date().toLocaleTimeString()}] ${msg}`, ...prev]);
  };

  const runStandaloneTest = () => {
    addLog("Starting Standalone Test...");
    setStatus('idle');
    
    const audio = new Audio("https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3");
    
    addLog(`Target URL: ${audio.src}`);
    addLog(`Preload: ${audio.preload}`);
    addLog(`CrossOrigin: ${audio.crossOrigin}`);

    const events = ['loadstart', 'loadedmetadata', 'canplay', 'error', 'stalled', 'abort'];
    events.forEach(evt => {
      audio.addEventListener(evt, () => {
        addLog(`EVENT: ${evt.toUpperCase()}`);
        if (evt === 'error') {
          setStatus('error');
          addLog(`ERROR_CODE: ${audio.error?.code}`);
          addLog(`ERROR_MSG: ${audio.error?.message}`);
        }
      });
    });

    addLog("Invoking play()...");
    audio.play()
      .then(() => {
        setStatus('playing');
        addLog("PLAYBACK SUCCESSFUL");
      })
      .catch(err => {
        setStatus('error');
        addLog(`PLAY REJECTED: ${err.name} - ${err.message}`);
      });
  };

  return (
    <div className="p-6 pt-24 max-w-2xl mx-auto space-y-12 pb-40">
      <header className="text-center space-y-4">
        <KikuLogo className="h-12 w-auto mx-auto" />
        <h1 className="text-4xl font-black uppercase italic tracking-tighter">Audio Forensics</h1>
        <p className="text-muted-foreground">Standalone player isolation test.</p>
      </header>

      <Card className="p-8 bg-card border-white/5 rounded-[3rem] space-y-8 shadow-2xl">
        <div className="flex flex-col items-center space-y-6">
          <div className={`w-24 h-24 rounded-full flex items-center justify-center transition-all ${
            status === 'playing' ? 'bg-primary animate-pulse' : 
            status === 'error' ? 'bg-destructive' : 'bg-secondary'
          }`}>
            {status === 'playing' ? <Activity className="w-10 h-10 text-white" /> : 
             status === 'error' ? <Info className="w-10 h-10 text-white" /> : 
             <Play className="w-10 h-10 text-muted-foreground" />}
          </div>
          
          <Button 
            onClick={runStandaloneTest}
            className="h-16 px-12 rounded-2xl kiku-gradient font-black italic uppercase text-xl shadow-xl shadow-primary/20"
          >
            Run Standalone Test
          </Button>
        </div>

        <div className="space-y-4">
          <h3 className="text-xs font-bold uppercase tracking-widest text-muted-foreground px-2">Forensic Timeline</h3>
          <div className="bg-black/40 rounded-3xl p-6 h-64 overflow-y-auto font-mono text-[10px] space-y-2 border border-white/5">
            {logs.length === 0 ? (
              <p className="text-muted-foreground italic text-center pt-20">Click the button to start the audit...</p>
            ) : (
              logs.map((log, i) => (
                <p key={i} className={log.includes('ERROR') || log.includes('REJECTED') ? 'text-destructive' : log.includes('SUCCESS') ? 'text-primary' : 'text-foreground'}>
                  {log}
                </p>
              ))
            )}
          </div>
        </div>
      </Card>

      <footer className="text-center space-y-2">
        <p className="text-[10px] text-muted-foreground uppercase tracking-widest font-bold">User Agent</p>
        <p className="text-[9px] text-muted-foreground/60 break-all px-4">{typeof window !== 'undefined' ? navigator.userAgent : 'Detecting...'}</p>
      </footer>
    </div>
  );
}
