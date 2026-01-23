"use client";
import React, { useEffect } from "react";
import { useDashboardData } from "@/app/dashboard/dashboard-context";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Bot } from "lucide-react";


export default function AccountManagerPage() {
  const { user } = useDashboardData();
  
  useEffect(() => {
    // Redirect to dashboard since account manager is now floating
    window.location.href = '/dashboard';
  }, []);

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-8">
      <Card className="max-w-md w-full text-center">
        <CardHeader>
          <CardTitle className="text-2xl text-gray-800">Redirecting...</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="w-16 h-16 bg-blue-500 rounded-full flex items-center justify-center mx-auto mb-4">
            <Bot className="w-8 h-8 text-white animate-spin" />
          </div>
          <p className="text-gray-600 mb-6">
            Account Manager is now available as a floating assistant. Redirecting to dashboard...
          </p>
          <div className="text-sm text-gray-500">
            Look for the ERA icon in the bottom-right corner!
          </div>
        </CardContent>
      </Card>
    </div>
  );
}