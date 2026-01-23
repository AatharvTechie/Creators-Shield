'use client';

import React, { useState, useRef, useEffect } from 'react';
import { Mic, MicOff, Volume2, VolumeX } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';

interface VoiceCommandProps {
  onCommand: (command: string) => void;
  isProcessing?: boolean;
  className?: string;
}

export default function VoiceCommand({ onCommand, isProcessing = false, className = '' }: VoiceCommandProps) {
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [isSupported, setIsSupported] = useState(false);
  const [confidence, setConfidence] = useState(0);
  const [wakeWordDetected, setWakeWordDetected] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  
  const recognitionRef = useRef<SpeechRecognition | null>(null);
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    // Check if speech recognition is supported
    if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
      setIsSupported(true);
      initializeSpeechRecognition();
    }

    return () => {
      if (recognitionRef.current) {
        recognitionRef.current.stop();
      }
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, []);

  const initializeSpeechRecognition = () => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    const recognition = new SpeechRecognition();
    
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang = 'en-US';
    recognition.maxAlternatives = 1;

    recognition.onstart = () => {
      setIsListening(true);
      setTranscript('');
      setConfidence(0);
    };

    recognition.onresult = (event) => {
      let finalTranscript = '';
      let interimTranscript = '';

      for (let i = event.resultIndex; i < event.results.length; i++) {
        const result = event.results[i];
        const transcript = result[0].transcript;
        const confidence = result[0].confidence;

        if (result.isFinal) {
          finalTranscript += transcript;
          setConfidence(confidence);
        } else {
          interimTranscript += transcript;
        }
      }

      const fullTranscript = finalTranscript || interimTranscript;
      setTranscript(fullTranscript);

      // Check for wake word "Hey ERA"
      if (fullTranscript.toLowerCase().includes('hey era')) {
        setWakeWordDetected(true);
        
        // Extract command after wake word
        const commandMatch = fullTranscript.toLowerCase().match(/hey era[,\s]+(.*)/);
        if (commandMatch && commandMatch[1]) {
          const command = commandMatch[1].trim();
          if (command.length > 0) {
            handleCommand(command);
          }
        }
      } else if (wakeWordDetected && finalTranscript) {
        // If wake word was detected previously, treat this as a command
        handleCommand(finalTranscript.trim());
      }
    };

    recognition.onerror = (event) => {
      console.error('Speech recognition error:', event.error);
      setIsListening(false);
      setWakeWordDetected(false);
    };

    recognition.onend = () => {
      setIsListening(false);
      setWakeWordDetected(false);
    };

    recognitionRef.current = recognition;
  };

  const handleCommand = (command: string) => {
    if (command && command.length > 2) {
      onCommand(command);
      setWakeWordDetected(false);
      
      // Provide audio feedback
      speakResponse("Command received");
      
      // Auto-stop listening after command
      setTimeout(() => {
        stopListening();
      }, 1000);
    }
  };

  const startListening = () => {
    if (!isSupported || !recognitionRef.current) {
      alert('Speech recognition is not supported in your browser');
      return;
    }

    try {
      recognitionRef.current.start();
      
      // Auto-stop after 30 seconds
      timeoutRef.current = setTimeout(() => {
        stopListening();
      }, 30000);
    } catch (error) {
      console.error('Error starting speech recognition:', error);
    }
  };

  const stopListening = () => {
    if (recognitionRef.current) {
      recognitionRef.current.stop();
    }
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }
    setIsListening(false);
    setWakeWordDetected(false);
    setTranscript('');
  };

  const speakResponse = (text: string) => {
    if ('speechSynthesis' in window) {
      setIsSpeaking(true);
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = 0.9;
      utterance.pitch = 1;
      utterance.volume = 0.8;
      
      utterance.onend = () => {
        setIsSpeaking(false);
      };
      
      speechSynthesis.speak(utterance);
    }
  };

  const toggleSpeech = () => {
    if (isSpeaking) {
      speechSynthesis.cancel();
      setIsSpeaking(false);
    }
  };

  if (!isSupported) {
    return (
      <Card className={`w-full max-w-md ${className}`}>
        <CardContent className="p-4 text-center">
          <p className="text-sm text-muted-foreground">
            Voice commands are not supported in your browser
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className={`w-full max-w-md ${className}`}>
      <CardContent className="p-4">
        <div className="flex flex-col space-y-4">
          {/* Voice Control Buttons */}
          <div className="flex items-center justify-center space-x-4">
            <Button
              onClick={isListening ? stopListening : startListening}
              disabled={isProcessing}
              className={`w-16 h-16 rounded-full transition-all duration-200 ${
                isListening 
                  ? 'bg-destructive hover:bg-destructive/90 text-destructive-foreground animate-pulse' 
                  : 'bg-primary hover:bg-primary/90 text-primary-foreground'
              }`}
            >
              {isListening ? <MicOff className="w-6 h-6" /> : <Mic className="w-6 h-6" />}
            </Button>
            
            <Button
              onClick={toggleSpeech}
              variant="outline"
              size="sm"
              className="w-10 h-10 rounded-full"
            >
              {isSpeaking ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
            </Button>
          </div>

          {/* Status Indicators */}
          <div className="flex items-center justify-center space-x-2">
            {isListening && (
              <Badge variant="secondary" className="animate-pulse">
                Listening...
              </Badge>
            )}
            {wakeWordDetected && (
              <Badge variant="default">
                Wake word detected
              </Badge>
            )}
            {isProcessing && (
              <Badge variant="outline">
                Processing...
              </Badge>
            )}
            {isSpeaking && (
              <Badge variant="secondary">
                Speaking...
              </Badge>
            )}
          </div>

          {/* Live Transcript */}
          {transcript && (
            <div className="bg-secondary rounded-lg p-3">
              <p className="text-sm text-secondary-foreground">
                <span className="font-medium">Transcript:</span> {transcript}
              </p>
              {confidence > 0 && (
                <p className="text-xs text-muted-foreground mt-1">
                  Confidence: {Math.round(confidence * 100)}%
                </p>
              )}
            </div>
          )}

          {/* Instructions */}
          <div className="text-center space-y-2">
            <p className="text-sm font-medium text-card-foreground">
              Voice Commands
            </p>
            <div className="text-xs text-muted-foreground space-y-1">
              <p>Say <span className="font-medium text-primary">"Hey ERA"</span> followed by your command</p>
              <div className="grid grid-cols-1 gap-1 mt-2">
                <p>• "Hey ERA, show me my analytics"</p>
                <p>• "Hey ERA, create content calendar"</p>
                <p>• "Hey ERA, check my violations"</p>
                <p>• "Hey ERA, what's trending?"</p>
              </div>
            </div>
          </div>

          {/* Audio Visualization */}
          {isListening && (
            <div className="flex items-center justify-center space-x-1">
              {[...Array(5)].map((_, i) => (
                <div
                  key={i}
                  className="w-1 bg-primary rounded-full animate-pulse"
                  style={{
                    height: `${Math.random() * 20 + 10}px`,
                    animationDelay: `${i * 0.1}s`,
                    animationDuration: '0.5s'
                  }}
                />
              ))}
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

// Extend Window interface for TypeScript
declare global {
  interface Window {
    SpeechRecognition: typeof SpeechRecognition;
    webkitSpeechRecognition: typeof SpeechRecognition;
  }
}