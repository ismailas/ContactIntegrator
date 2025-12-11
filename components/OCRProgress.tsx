'use client';

import { Card, CardContent } from '@/components/ui/card';
import { Loader2, Sparkles, Brain } from 'lucide-react';
import { useState, useEffect } from 'react';

interface OCRProgressProps {
  message?: string;
}

const messages = [
  'AI is reading your business card...',
  'Extracting contact information...',
  'Analyzing text and structure...',
  'Almost done...',
];

export function OCRProgress({ message }: OCRProgressProps) {
  const [currentMessageIndex, setCurrentMessageIndex] = useState(0);
  const [displayMessage, setDisplayMessage] = useState(message || messages[0]);

  useEffect(() => {
    if (message) {
      setDisplayMessage(message);
      return;
    }

    const interval = setInterval(() => {
      setCurrentMessageIndex((prev) => {
        const next = (prev + 1) % messages.length;
        setDisplayMessage(messages[next]);
        return next;
      });
    }, 2000);

    return () => clearInterval(interval);
  }, [message]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 backdrop-blur-sm animate-in fade-in duration-200">
      <Card className="w-full max-w-md mx-4 shadow-2xl border-2 animate-in zoom-in-95 duration-300">
        <CardContent className="p-8">
          <div className="flex flex-col items-center justify-center space-y-6">
            {/* Animated AI Icon with multiple layers */}
            <div className="relative">
              {/* Outer pulsing ring */}
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="w-24 h-24 rounded-full bg-primary/10 animate-ping" style={{ animationDuration: '2s' }} />
              </div>
              {/* Middle pulsing ring */}
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="w-20 h-20 rounded-full bg-primary/20 animate-pulse" style={{ animationDuration: '1.5s' }} />
              </div>
              {/* Icon container */}
              <div className="relative flex items-center justify-center w-16 h-16">
                <Brain className="h-10 w-10 text-primary animate-pulse" style={{ animationDuration: '1s' }} />
                <Sparkles className="h-6 w-6 text-primary absolute -top-1 -right-1 animate-spin" style={{ animationDuration: '3s' }} />
              </div>
            </div>

            {/* Progress Bar with gradient */}
            <div className="w-full space-y-3">
              <div className="h-2.5 bg-secondary rounded-full overflow-hidden shadow-inner">
                <div className="h-full bg-gradient-to-r from-primary via-primary/90 to-primary rounded-full animate-progress relative">
                  <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent animate-shimmer" />
                </div>
              </div>
              <p className="text-sm text-center text-muted-foreground font-sans animate-in fade-in duration-300">
                {displayMessage}
              </p>
            </div>

            {/* Loading Spinner */}
            <div className="flex items-center gap-2 text-muted-foreground">
              <Loader2 className="h-5 w-5 animate-spin" />
              <span className="text-sm font-sans">Processing with AI...</span>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
