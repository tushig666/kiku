
"use client";

import React from 'react';
import Image from 'next/image';
import { cn } from '@/lib/utils';
import { PlaceHolderImages } from '@/lib/placeholder-images';

export function KikuLogo({ className }: { className?: string }) {
  const logoAsset = PlaceHolderImages.find(img => img.id === 'logo');

  return (
    <div className={cn("relative flex items-center justify-start pr-2", className)}>
      {logoAsset && logoAsset.imageUrl && !logoAsset.imageUrl.includes('picsum.photos') ? (
        <Image 
          src={logoAsset.imageUrl} 
          alt="Kiku Logo" 
          width={400}
          height={120}
          className="object-contain w-auto h-20"
          data-ai-hint={logoAsset.imageHint}
        />
      ) : (
        <span className="text-5xl font-black italic tracking-tight text-primary select-none">
          KIKU
        </span>
      )}
    </div>
  );
}
