"use client";

import { useState, useEffect } from 'react';
import { InteractiveLoader } from './loader';
import { CheckCircle2 } from 'lucide-react';

interface ChannelConnectionLoaderProps {
  show: boolean;
  onComplete?: () => void;
}

export function ChannelConnectionLoader({ show, onComplete }: ChannelConnectionLoaderProps) {
  const [stage, setStage] = useState<'connecting' | 'all-set' | 'loading-data'>('connecting');
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    if (!show) return;

    // Stage 1: Connecting (0-30%)
    const connectInterval = setInterval(() => {
      setProgress((prev) => {
        if (prev < 30) {
          return prev + 2;
        } else {
          setStage('all-set');
          return 30;
        }
      });
    }, 100);

    return () => clearInterval(connectInterval);
  }, [show]);

  useEffect(() => {
    if (stage === 'all-set') {
      // Show "All are set" message for 2 seconds
      setTimeout(() => {
        setStage('loading-data');
      }, 2000);
    }
  }, [stage]);

  useEffect(() => {
    if (stage === 'loading-data') {
      // Stage 2: Loading channel data (30-100%)
      const loadInterval = setInterval(() => {
        setProgress((prev) => {
          if (prev >= 100) {
            clearInterval(loadInterval);
            setTimeout(() => {
              onComplete?.();
            }, 500);
            return 100;
          }
          return prev + 1.5;
        });
      }, 100);

      return () => clearInterval(loadInterval);
    }
  }, [stage, onComplete]);

  if (!show) return null;

  const getMessage = () => {
    if (stage === 'connecting') {
      return 'Connecting your YouTube channel...';
    } else if (stage === 'all-set') {
      return 'All are set!';
    } else {
      return 'Loading channel data...';
    }
  };

  const getMessages = () => {
    if (stage === 'connecting') {
      return ['Connecting channel...', 'Verifying credentials...', 'Setting up connection...'];
    } else if (stage === 'all-set') {
      return ['All are set!', 'Channel connected successfully!', 'Preparing to load data...'];
    } else {
      return ['Loading channel data...', 'Fetching analytics...', 'Preparing dashboard...'];
    }
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-md flex items-center justify-center z-50">
      <div className="relative bg-white dark:bg-gray-800 rounded-2xl p-8 shadow-2xl max-w-md w-full mx-4">
        {stage === 'all-set' && (
          <div className="absolute inset-0 flex items-center justify-center z-10 bg-white dark:bg-gray-800 rounded-2xl">
            <div className="text-center">
              <CheckCircle2 className="h-16 w-16 text-green-500 mx-auto mb-4 animate-in zoom-in duration-300" />
              <p className="text-xl font-semibold text-green-600 dark:text-green-400 mb-2">
                All are set!
              </p>
              <p className="text-sm text-muted-foreground">
                Channel connected successfully
              </p>
            </div>
          </div>
        )}
        
        <InteractiveLoader
          show={stage !== 'all-set'}
          messages={getMessages()}
          type="processing"
          showProgress={true}
          progress={progress}
        />
      </div>
    </div>
  );
}

