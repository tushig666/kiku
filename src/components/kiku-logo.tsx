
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
          alt="NeoKiku Logo" 
          width={320}
          height={80}
          className="object-contain"
          data-ai-hint={logoAsset.imageHint}
        />
      ) : (
        <span className="text-2xl font-black italic tracking-tighter text-primary">NEOKIKU</span>
      )}
    </div>
  );
}
