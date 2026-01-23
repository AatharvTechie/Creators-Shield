import React, { useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';

interface CallRequestModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (reason: string, preferredTime: string) => Promise<void>;
  isSubmitting: boolean;
}

export function CallRequestModal({
  isOpen,
  onClose,
  onSubmit,
  isSubmitting
}: CallRequestModalProps) {
  const [reason, setReason] = useState('');
  const [preferredTime, setPreferredTime] = useState('morning');
  const [errors, setErrors] = useState<{ reason?: string }>({});

  const validateForm = () => {
    const newErrors: { reason?: string } = {};
    let isValid = true;

    if (!reason.trim()) {
      newErrors.reason = 'Please provide a reason for the call';
      isValid = false;
    }

    setErrors(newErrors);
    return isValid;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (validateForm()) {
      try {
        await onSubmit(reason, preferredTime);
        resetForm();
      } catch (error) {
        console.error('Failed to request call:', error);
      }
    }
  };

  const resetForm = () => {
    setReason('');
    setPreferredTime('morning');
    setErrors({});
  };

  const handleClose = () => {
    resetForm();
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-[500px]">
        <form onSubmit={handleSubmit}>
          <DialogHeader>
            <DialogTitle>Request a Call</DialogTitle>
            <DialogDescription>
              Schedule a call with your account manager to discuss your needs.
            </DialogDescription>
          </DialogHeader>
          
          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label htmlFor="reason" className="text-left">
                Reason for Call
              </Label>
              <Textarea
                id="reason"
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                placeholder="Please describe what you'd like to discuss"
                rows={4}
                disabled={isSubmitting}
              />
              {errors.reason && (
                <p className="text-sm text-red-500">{errors.reason}</p>
              )}
            </div>
            
            <div className="grid gap-2">
              <Label className="text-left">
                Preferred Time
              </Label>
              <RadioGroup 
                value={preferredTime} 
                onValueChange={setPreferredTime}
                className="flex flex-col space-y-1"
              >
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="morning" id="morning" />
                  <Label htmlFor="morning">Morning (9AM - 12PM)</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="afternoon" id="afternoon" />
                  <Label htmlFor="afternoon">Afternoon (12PM - 5PM)</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="evening" id="evening" />
                  <Label htmlFor="evening">Evening (5PM - 8PM)</Label>
                </div>
              </RadioGroup>
            </div>
          </div>
          
          <DialogFooter>
            <Button type="button" variant="outline" onClick={handleClose} disabled={isSubmitting}>
              Cancel
            </Button>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? 'Requesting...' : 'Request Call'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}