
"use client";

import React from 'react';
import { cn } from '@/lib/utils';

export function KikuLogo({ className }: { className?: string }) {
  return (
    <div className={cn("flex items-center text-primary", className)}>
      <svg 
        viewBox="0 0 240 80" 
        fill="none" 
        xmlns="http://www.w3.org/2000/svg"
        className="w-full h-full"
      >
        {/* K */}
        <rect x="15" y="10" width="12" height="60" rx="6" fill="currentColor" />
        <path d="M22 40C22 40 45 15 52 10C56 7 62 7 65 10C68 13 68 18 65 21L38 43L65 67C68 70 68 75 65 78C62 81 56 81 52 78C45 73 22 50 22 50" fill="currentColor" />
        
        {/* I */}
        <rect x="85" y="10" width="12" height="60" rx="6" fill="currentColor" />
        
        {/* K */}
        <rect x="130" y="10" width="12" height="60" rx="6" fill="currentColor" />
        <path d="M137 40C137 40 160 15 167 10C171 7 177 7 180 10C183 13 183 18 180 21L153 43L180 67C183 70 183 75 180 78C177 81 171 81 167 78C160 73 137 50 137 50" fill="currentColor" />
        
        {/* U */}
        <path d="M200 10C204 10 208 13 208 18V55C208 62 214 68 221 68C228 68 234 62 234 55V18C234 13 238 10 242 10C246 10 250 13 250 18V55C250 71 237 84 221 84C205 84 192 71 192 55V18C192 13 196 10 200 10Z" fill="currentColor" />
      </svg>
    </div>
  );
}
