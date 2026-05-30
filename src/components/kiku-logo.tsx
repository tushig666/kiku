
"use client";

import React from 'react';
import { cn } from '@/lib/utils';

export function KikuLogo({ className }: { className?: string }) {
  return (
    <div className={cn("flex items-center text-primary", className)}>
      <svg 
        viewBox="0 0 320 80" 
        fill="none" 
        xmlns="http://www.w3.org/2000/svg"
        className="w-full h-full"
      >
        {/* NEO - Bubbly Style */}
        <path d="M20 20V60C20 60 20 65 25 65C30 65 50 20 50 20V60" stroke="currentColor" strokeWidth="12" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M70 20H95C95 20 105 20 105 30V35C105 35 105 40 95 40H70V60H105" stroke="currentColor" strokeWidth="12" strokeLinecap="round" strokeLinejoin="round" />
        <circle cx="135" cy="40" r="20" stroke="currentColor" strokeWidth="12" />

        {/* KIKU - Bubbly Style */}
        <path d="M180 20V60" stroke="currentColor" strokeWidth="12" strokeLinecap="round" />
        <path d="M210 20L185 40L210 60" stroke="currentColor" strokeWidth="12" strokeLinecap="round" strokeLinejoin="round" />
        <rect x="230" y="20" width="12" height="40" rx="6" fill="currentColor" />
        <path d="M260 20V60" stroke="currentColor" strokeWidth="12" strokeLinecap="round" />
        <path d="M290 20L265 40L290 60" stroke="currentColor" strokeWidth="12" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M310 20V50C310 60 320 65 330 65C340 65 350 60 350 50V20" stroke="currentColor" strokeWidth="12" strokeLinecap="round" />
      </svg>
    </div>
  );
}
