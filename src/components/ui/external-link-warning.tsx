"use client";

import React, { useState } from 'react';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { AlertTriangle } from 'lucide-react';

interface ExternalLinkWarningProps {
  url: string;
  children: React.ReactNode;
  className?: string;
}

export function ExternalLinkWarning({ url, children, className }: ExternalLinkWarningProps) {
  const [showWarning, setShowWarning] = useState(false);
  const [pendingUrl, setPendingUrl] = useState<string | null>(null);

  const handleClick = (e: React.MouseEvent) => {
    e.preventDefault();
    setPendingUrl(url);
    setShowWarning(true);
  };

  const handleConfirm = () => {
    if (pendingUrl) {
      window.open(pendingUrl, '_blank', 'noopener,noreferrer');
    }
    setShowWarning(false);
    setPendingUrl(null);
  };

  const handleCancel = () => {
    setShowWarning(false);
    setPendingUrl(null);
  };

  return (
    <>
      <a
        href={url}
        onClick={handleClick}
        className={className}
        target="_blank"
        rel="noopener noreferrer"
      >
        {children}
      </a>
      
      <AlertDialog open={showWarning} onOpenChange={setShowWarning}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <div className="flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-yellow-500" />
              <AlertDialogTitle>External Link Warning</AlertDialogTitle>
            </div>
            <AlertDialogDescription className="pt-4">
              <p className="font-semibold text-red-600 mb-2">
                ⚠️ Creator Shield Never Takes Responsibility of This Access
              </p>
              <p className="mb-2">
                You are about to visit an external website that is not controlled by Creator Shield.
              </p>
              <p className="text-sm text-muted-foreground">
                <strong>You are proceeding at your own risk.</strong> Creator Shield is not responsible for:
              </p>
              <ul className="list-disc list-inside text-sm text-muted-foreground mt-2 space-y-1">
                <li>Content on external websites</li>
                <li>Security of external links</li>
                <li>Privacy practices of external sites</li>
                <li>Any issues arising from accessing external resources</li>
              </ul>
              <p className="mt-4 text-sm font-medium">
                URL: <span className="text-blue-600 break-all">{pendingUrl}</span>
              </p>
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={handleCancel}>Cancel</AlertDialogCancel>
            <AlertDialogAction 
              onClick={handleConfirm}
              className="bg-yellow-600 hover:bg-yellow-700"
            >
              Proceed at My Own Risk
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}

