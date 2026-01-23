'use client';

import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Brain, TestTube, AlertTriangle, CheckCircle } from 'lucide-react';

export default function TestPredictiveAnalyticsPage() {
  const [email, setEmail] = useState('');
  const [result, setResult] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const testAPI = async () => {
    if (!email) {
      setError('Please enter an email address');
      return;
    }

    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const response = await fetch(`/api/dashboard/predictive-analytics?email=${encodeURIComponent(email)}`);
      const data = await response.json();

      if (!response.ok) {
        setError(data.error || 'API request failed');
        setResult(data);
      } else {
        setResult(data);
      }
    } catch (err) {
      setError('Network error: ' + (err as Error).message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto p-6 space-y-6">
      <div className="text-center">
        <h1 className="text-3xl font-bold text-white mb-2">Predictive Analytics API Test</h1>
        <p className="text-gray-300">Test the predictive analytics endpoint with different user emails</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-white">
            <TestTube className="w-5 h-5" />
            API Test Configuration
          </CardTitle>
          <CardDescription className="text-gray-300">
            Enter a user email to test the predictive analytics API
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex gap-4">
            <Input
              type="email"
              placeholder="Enter user email..."
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="flex-1"
            />
            <Button 
              onClick={testAPI} 
              disabled={loading}
              className="bg-blue-600 hover:bg-blue-700"
            >
              {loading ? 'Testing...' : 'Test API'}
            </Button>
          </div>
          
          <div className="flex gap-2">
            <Button 
              variant="outline" 
              size="sm"
              onClick={() => setEmail('test@example.com')}
            >
              Test Email
            </Button>
            <Button 
              variant="outline" 
              size="sm"
              onClick={() => setEmail('premium@example.com')}
            >
              Premium User
            </Button>
            <Button 
              variant="outline" 
              size="sm"
              onClick={() => setEmail('free@example.com')}
            >
              Free User
            </Button>
          </div>
        </CardContent>
      </Card>

      {error && (
        <Card className="border-red-500/30 bg-red-500/10">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-red-300">
              <AlertTriangle className="w-5 h-5" />
              Error
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-red-200">{error}</p>
          </CardContent>
        </Card>
      )}

      {result && (
        <Card className="border-green-500/30 bg-green-500/10">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-green-300">
              <CheckCircle className="w-5 h-5" />
              API Response
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <Badge variant={result.success ? "default" : "destructive"}>
                  {result.success ? 'Success' : 'Error'}
                </Badge>
                {result.requiresUpgrade && (
                  <Badge variant="outline" className="text-amber-300">
                    Premium Required
                  </Badge>
                )}
              </div>
              
              {result.data && (
                <div className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="p-3 bg-gray-800 rounded-lg">
                      <h4 className="font-semibold text-white mb-2">Risk Assessment</h4>
                      <div className="text-2xl font-bold text-blue-400">{result.data.riskPercentage}%</div>
                      <div className="text-sm text-gray-400">{result.data.riskLevel} Risk</div>
                    </div>
                    
                    <div className="p-3 bg-gray-800 rounded-lg">
                      <h4 className="font-semibold text-white mb-2">Metadata</h4>
                      <div className="text-sm text-gray-400">
                        <div>Violations: {result.metadata?.totalViolations || 0}</div>
                        <div>Scans: {result.metadata?.totalScans || 0}</div>
                        <div>Content: {result.metadata?.totalContent || 0}</div>
                      </div>
                    </div>
                    
                    <div className="p-3 bg-gray-800 rounded-lg">
                      <h4 className="font-semibold text-white mb-2">Platforms</h4>
                      <div className="text-sm text-gray-400">
                        {result.data.predictedPlatforms?.length || 0} platforms predicted
                      </div>
                    </div>
                  </div>
                  
                  {result.data.insights && result.data.insights.length > 0 && (
                    <div>
                      <h4 className="font-semibold text-white mb-2">AI Insights</h4>
                      <div className="space-y-2">
                        {result.data.insights.map((insight: any, index: number) => (
                          <div key={index} className="p-2 bg-gray-800 rounded text-sm">
                            <div className="flex items-center gap-2 mb-1">
                              <Badge variant="outline" className="text-xs">
                                {insight.type}
                              </Badge>
                              <span className="text-xs text-gray-400">{insight.confidence}% confidence</span>
                            </div>
                            <p className="text-gray-300">{insight.message}</p>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}
              
              <details className="mt-4">
                <summary className="cursor-pointer text-sm text-gray-400 hover:text-white">
                  View Full Response
                </summary>
                <pre className="mt-2 p-4 bg-gray-900 rounded-lg text-xs overflow-auto">
                  {JSON.stringify(result, null, 2)}
                </pre>
              </details>
            </div>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-white">
            <Brain className="w-5 h-5" />
            Test Scenarios
          </CardTitle>
          <CardDescription className="text-gray-300">
            Common test cases for the Predictive Analytics API
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            <div className="p-3 bg-gray-800 rounded-lg">
              <h4 className="font-semibold text-white mb-1">Premium User with Violations</h4>
              <p className="text-sm text-gray-400 mb-2">Should return successful predictions with risk assessment</p>
              <Button size="sm" variant="outline" onClick={() => setEmail('premium@example.com')}>
                Test Premium User
              </Button>
            </div>
            
            <div className="p-3 bg-gray-800 rounded-lg">
              <h4 className="font-semibold text-white mb-1">Free User</h4>
              <p className="text-sm text-gray-400 mb-2">Should return premium upgrade required error</p>
              <Button size="sm" variant="outline" onClick={() => setEmail('free@example.com')}>
                Test Free User
              </Button>
            </div>
            
            <div className="p-3 bg-gray-800 rounded-lg">
              <h4 className="font-semibold text-white mb-1">User with No Violations</h4>
              <p className="text-sm text-gray-400 mb-2">Should return insufficient data error</p>
              <Button size="sm" variant="outline" onClick={() => setEmail('noviolations@example.com')}>
                Test No Violations
              </Button>
            </div>
            
            <div className="p-3 bg-gray-800 rounded-lg">
              <h4 className="font-semibold text-white mb-1">Invalid Email</h4>
              <p className="text-sm text-gray-400 mb-2">Should return user not found error</p>
              <Button size="sm" variant="outline" onClick={() => setEmail('invalid@example.com')}>
                Test Invalid Email
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
} 