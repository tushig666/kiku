
"use client";

import React, { useRef, useEffect } from 'react';
import { useAudio } from './player/audio-context';

export function Visualizer() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const { analyser, isPlaying } = useAudio();
  const animationRef = useRef<number>(0);

  useEffect(() => {
    if (!analyser || !canvasRef.current) return;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const bufferLength = analyser.frequencyBinCount;
    const dataArray = new Uint8Array(bufferLength);

    const draw = () => {
      animationRef.current = requestAnimationFrame(draw);
      analyser.getByteFrequencyData(dataArray);

      ctx.clearRect(0, 0, canvas.width, canvas.height);

      const width = canvas.width;
      const height = canvas.height;
      const barWidth = (width / bufferLength) * 2.5;
      let x = 0;

      for (let i = 0; i < bufferLength; i++) {
        const barHeight = (dataArray[i] / 255) * height * 0.8;

        const r = 42;
        const g = 39;
        const b = 245;

        ctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${barHeight / height + 0.2})`;
        
        // Fluid rounded bars
        const cornerRadius = barWidth / 2;
        ctx.beginPath();
        ctx.roundRect(x, height - barHeight, barWidth - 2, barHeight, cornerRadius);
        ctx.fill();

        x += barWidth;
      }
    };

    if (isPlaying) {
      draw();
    } else {
      cancelAnimationFrame(animationRef.current);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
    }

    return () => cancelAnimationFrame(animationRef.current);
  }, [analyser, isPlaying]);

  return (
    <canvas 
      ref={canvasRef} 
      className="w-full h-32 opacity-80" 
      width={600} 
      height={150} 
    />
  );
}
