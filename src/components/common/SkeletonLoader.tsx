/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';

interface SkeletonProps {
  className?: string;
  variant?: 'card' | 'text' | 'button' | 'table' | 'quiz';
}

export const SkeletonLoader: React.FC<SkeletonProps> = ({ 
  className = '', 
  variant = 'card' 
}) => {
  if (variant === 'text') {
    return (
      <div className={`animate-pulse space-y-2.5 ${className}`}>
        <div className="h-4 bg-slate-800/80 rounded-lg w-3/4"></div>
        <div className="h-4 bg-slate-800/60 rounded-lg w-full"></div>
        <div className="h-4 bg-slate-800/40 rounded-lg w-5/6"></div>
      </div>
    );
  }

  if (variant === 'quiz') {
    return (
      <div className={`animate-pulse space-y-4 p-6 bg-slate-900/60 border border-slate-800 rounded-3xl ${className}`}>
        <div className="flex justify-between items-center">
          <div className="h-6 bg-slate-800 rounded-xl w-32"></div>
          <div className="h-6 bg-slate-800 rounded-xl w-20"></div>
        </div>
        <div className="h-5 bg-slate-800/90 rounded-lg w-4/5 mt-4"></div>
        <div className="h-4 bg-slate-800/60 rounded-lg w-3/5"></div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mt-6">
          {[1, 2, 3, 4].map(i => (
            <div key={i} className="h-14 bg-slate-800/50 border border-slate-800 rounded-2xl"></div>
          ))}
        </div>
      </div>
    );
  }

  if (variant === 'table') {
    return (
      <div className={`animate-pulse space-y-3 p-4 bg-slate-900/50 border border-slate-800 rounded-2xl ${className}`}>
        <div className="h-6 bg-slate-800 rounded-lg w-1/3 mb-4"></div>
        <div className="h-8 bg-slate-800/70 rounded-xl w-full"></div>
        <div className="h-8 bg-slate-800/40 rounded-xl w-full"></div>
        <div className="h-8 bg-slate-800/40 rounded-xl w-full"></div>
      </div>
    );
  }

  return (
    <div className={`animate-pulse p-5 bg-slate-900/70 border border-slate-800/80 rounded-3xl backdrop-blur-md ${className}`}>
      <div className="flex items-center gap-3 mb-4">
        <div className="w-10 h-10 bg-slate-800 rounded-2xl"></div>
        <div className="space-y-1.5 flex-1">
          <div className="h-4 bg-slate-800 rounded-lg w-1/2"></div>
          <div className="h-3 bg-slate-800/60 rounded-lg w-1/3"></div>
        </div>
      </div>
      <div className="space-y-2">
        <div className="h-3.5 bg-slate-800/70 rounded w-full"></div>
        <div className="h-3.5 bg-slate-800/50 rounded w-4/5"></div>
        <div className="h-3.5 bg-slate-800/30 rounded w-2/3"></div>
      </div>
    </div>
  );
};
