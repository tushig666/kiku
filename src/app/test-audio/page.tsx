
"use client";

import React, { useState, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { KikuLogo } from '@/components/kiku-logo';
import { Play, Activity, Info, Shield, Code, Globe } from 'lucide-react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

const TEST_MP3_URL = "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3";

export default function TestAudioPage() {
  const [logs, setLogs] = useState<string[]>([]);
  const [activeTest, setActiveTest] = useState<string | null>(null);
  const audioRefC = useRef<HTMLAudioElement>(null);

  const addLog = (msg: string) => {
    setLogs(prev => [`[${new Date().toLocaleTimeString()}] ${msg}`, ...prev]);
  };

  const setupListeners = (audio: HTMLAudioElement, testName: string) => {
    const events = ['loadstart', 'loadedmetadata', 'canplay', 'error', 'stalled', 'abort'];
    events.forEach(evt => {
      audio.addEventListener(evt, () => {
        addLog(`[${testName}] EVENT: ${evt.toUpperCase()}`);
        if (evt === 'error') {
          addLog(`[${testName}] ERROR_CODE: ${audio.error?.code}`);
          addLog(`[${testName}] ERROR_MSG: ${audio.error?.message}`);
        }
      });
    });
  };

  const runTestA = () => {
    setActiveTest('A');
    addLog("RUNNING TEST A: Standard Audio (No crossOrigin)");
    const audio = new Audio(TEST_MP3_URL);
    setupListeners(audio, "TEST A");
    audio.play()
      .then(() => addLog("TEST A: SUCCESS"))
      .catch(err => addLog(`TEST A: REJECTED - ${err.name}: ${err.message}`));
  };

  const runTestB = () => {
    setActiveTest('B');
    addLog("RUNNING TEST B: CORS Audio (crossOrigin = 'anonymous')");
    const audio = new Audio(TEST_MP3_URL);
    audio.crossOrigin = "anonymous";
    setupListeners(audio, "TEST B");
    audio.play()
      .then(() => addLog("TEST B: SUCCESS"))
      .catch(err => addLog(`TEST B: REJECTED - ${err.name}: ${err.message}`));
  };

  const runTestC = () => {
    setActiveTest('C');
    addLog("RUNNING TEST C: Native HTML5 Element");
    if (audioRefC.current) {
      setupListeners(audioRefC.current, "TEST C");
      addLog("TEST C: Please press PLAY on the native controls below.");
    }
  };

  return (
    <div className="p-6 pt-24 max-w-4xl mx-auto space-y-12 pb-40 text-foreground">
      <header className="text-center space-y-4">
        <KikuLogo className="h-12 w-auto mx-auto" />
        <h1 className="text-4xl font-black uppercase italic tracking-tighter">Isolation Audit</h1>
        <p className="text-muted-foreground italic uppercase text-[10px] tracking-widest">Identifying the source of MEDIA_ERR_SRC_NOT_SUPPORTED</p>
      </header>

      <Tabs defaultValue="test-a" className="w-full">
        <TabsList className="grid w-full grid-cols-3 bg-card border border-white/5 rounded-2xl h-16 p-2">
          <TabsTrigger value="test-a" className="rounded-xl data-[state=active]:bg-primary">TEST A</TabsTrigger>
          <TabsTrigger value="test-b" className="rounded-xl data-[state=active]:bg-primary">TEST B</TabsTrigger>
          <TabsTrigger value="test-c" className="rounded-xl data-[state=active]:bg-primary">TEST C</TabsTrigger>
        </TabsList>

        <div className="mt-8 space-y-8">
          <TabsContent value="test-a">
            <Card className="p-8 bg-card/50 border-white/5 rounded-[2.5rem] flex flex-col items-center text-center space-y-6">
              <Globe className="w-12 h-12 text-muted-foreground" />
              <div>
                <h3 className="text-xl font-bold uppercase italic tracking-tighter">Standard Audio</h3>
                <p className="text-xs text-muted-foreground max-w-sm mt-2">Native Audio object with no cross-origin restrictions. Pure playback test.</p>
              </div>
              <Button onClick={runTestA} className="h-14 px-12 rounded-2xl kiku-gradient font-black uppercase italic shadow-xl shadow-primary/20">Run Test A</Button>
            </Card>
          </TabsContent>

          <TabsContent value="test-b">
            <Card className="p-8 bg-card/50 border-white/5 rounded-[2.5rem] flex flex-col items-center text-center space-y-6">
              <Shield className="w-12 h-12 text-primary" />
              <div>
                <h3 className="text-xl font-bold uppercase italic tracking-tighter">CORS Audio</h3>
                <p className="text-xs text-muted-foreground max-w-sm mt-2">Audio object with crossOrigin="anonymous". Tests if server security headers block playback.</p>
              </div>
              <Button onClick={runTestB} className="h-14 px-12 rounded-2xl bg-secondary border border-white/10 font-black uppercase italic">Run Test B</Button>
            </Card>
          </TabsContent>

          <TabsContent value="test-c">
            <Card className="p-8 bg-card/50 border-white/5 rounded-[2.5rem] flex flex-col items-center text-center space-y-6">
              <Code className="w-12 h-12 text-accent" />
              <div>
                <h3 className="text-xl font-bold uppercase italic tracking-tighter">Native HTML5</h3>
                <p className="text-xs text-muted-foreground max-w-sm mt-2">Hardcoded audio tag with source type. Bypasses all React and JS initialization logic.</p>
              </div>
              <audio controls ref={audioRefC} className="w-full max-w-md rounded-lg">
                <source src={TEST_MP3_URL} type="audio/mpeg" />
              </audio>
              <Button onClick={runTestC} variant="ghost" className="uppercase text-[10px] font-bold tracking-widest text-muted-foreground">Attach Listeners to TEST C</Button>
            </Card>
          </TabsContent>
        </div>
      </Tabs>

      <Card className="p-8 bg-black border-white/5 rounded-[2.5rem] space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-bold uppercase tracking-widest text-muted-foreground px-2">Audit Timeline</h3>
          <Button variant="ghost" size="sm" onClick={() => setLogs([])} className="text-[10px] font-bold uppercase">Clear Logs</Button>
        </div>
        <div className="bg-card/40 rounded-2xl p-6 h-64 overflow-y-auto font-mono text-[10px] space-y-2 border border-white/5">
          {logs.length === 0 ? (
            <p className="text-muted-foreground italic text-center pt-20">Select a test above and click "Run"...</p>
          ) : (
            logs.map((log, i) => (
              <p key={i} className={log.includes('ERROR') || log.includes('REJECTED') ? 'text-destructive' : log.includes('SUCCESS') ? 'text-primary' : 'text-foreground'}>
                {log}
              </p>
            ))
          )}
        </div>
      </Card>

      <footer className="text-center space-y-4 opacity-40">
        <div className="space-y-1">
          <p className="text-[10px] font-bold uppercase tracking-widest">Environment Agent</p>
          <p className="text-[9px] break-all px-4">{typeof window !== 'undefined' ? navigator.userAgent : 'Detecting...'}</p>
        </div>
      </footer>
    </div>
  );
}
