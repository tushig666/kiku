
"use client";

import React from 'react';
import Image from 'next/image';
import { cn } from '@/lib/utils';
import { PlaceHolderImages } from '@/lib/placeholder-images';

export function KikuLogo({ className }: { className?: string }) {
  const logoAsset = PlaceHolderImages.find(img => img.id === 'logo');

  return (
    <div className={cn("relative flex items-center justify-center overflow-hidden", className)}>
      {logoAsset ? (
        <Image 
          src={logoAsset.imageUrl} 
          alt="Kiku Logo" 
          width={480}
          height={120}
          className="object-contain"
          data-ai-hint={logoAsset.imageHint}
        />
      ) : (
        <span className="text-4xl font-black italic tracking-tighter text-primary">KIKU</span>
      )}
    </div>
  );
}
