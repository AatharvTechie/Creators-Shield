"use client";

import { useState, useEffect } from 'react';
import { Switch } from './switch';
import { Loader2, CheckCircle2, XCircle } from 'lucide-react';
import { cn } from '@/lib/utils';

interface RealTimeSwitchProps {
  checked: boolean;
  onCheckedChange: (checked: boolean) => Promise<void> | void;
  disabled?: boolean;
  id?: string;
  className?: string;
}

export function RealTimeSwitch({ 
  checked, 
  onCheckedChange, 
  disabled = false,
  id,
  className 
}: RealTimeSwitchProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [status, setStatus] = useState<'idle' | 'success' | 'error'>('idle');
  const [internalChecked, setInternalChecked] = useState(checked);

  useEffect(() => {
    setInternalChecked(checked);
  }, [checked]);

  const handleChange = async (newChecked: boolean) => {
    if (disabled || isLoading) return;

    setIsLoading(true);
    setStatus('idle');
    setInternalChecked(newChecked);

    try {
      await onCheckedChange(newChecked);
      setStatus('success');
      setTimeout(() => setStatus('idle'), 2000);
    } catch (error) {
      setStatus('error');
      setInternalChecked(!newChecked); // Revert on error
      setTimeout(() => setStatus('idle'), 2000);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className={cn("relative flex items-center gap-2", className)}>
      <Switch
        id={id}
        checked={internalChecked}
        onCheckedChange={handleChange}
        disabled={disabled || isLoading}
        className={cn(
          "transition-all duration-300",
          isLoading && "opacity-70"
        )}
      />
      {isLoading && (
        <Loader2 className="h-4 w-4 animate-spin text-blue-500 absolute -right-6" />
      )}
      {status === 'success' && !isLoading && (
        <CheckCircle2 className="h-4 w-4 text-green-500 animate-in fade-in duration-200" />
      )}
      {status === 'error' && !isLoading && (
        <XCircle className="h-4 w-4 text-red-500 animate-in fade-in duration-200" />
      )}
    </div>
  );
}

