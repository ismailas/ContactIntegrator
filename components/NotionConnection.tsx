'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { CheckCircle2, XCircle, Loader2, Key, Eye, EyeOff } from 'lucide-react';

interface NotionConnectionProps {
  onConnect: () => void;
  onDisconnect: () => void;
  compact?: boolean; // For button-only mode
}

export function NotionConnection({ onConnect, onDisconnect, compact = false }: NotionConnectionProps) {
  const [isConnected, setIsConnected] = useState(false);
  const [isChecking, setIsChecking] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [integrationToken, setIntegrationToken] = useState('');
  const [showToken, setShowToken] = useState(false);
  const [workspaceName, setWorkspaceName] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    checkConnection();
    loadSavedToken();
  }, []);

  const loadSavedToken = async () => {
    try {
      const response = await fetch('/api/notion/token');
      if (response.ok) {
        const data = await response.json();
        if (data.token) {
          setIntegrationToken(data.token);
        }
      }
    } catch (error) {
      // Ignore error
    }
  };

  const checkConnection = async () => {
    setIsChecking(true);
    setError(null);
    try {
      const response = await fetch('/api/notion/status');
      const data = await response.json();
      setIsConnected(data.connected);
      setWorkspaceName(data.workspaceName || null);
    } catch (error) {
      setIsConnected(false);
    } finally {
      setIsChecking(false);
    }
  };

  const handleSaveToken = async () => {
    if (!integrationToken.trim()) {
      setError('Please enter your Notion integration token');
      return;
    }

    setIsSaving(true);
    setError(null);

    try {
      const response = await fetch('/api/notion/token', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ token: integrationToken.trim() }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to save token');
      }

      // Test the connection
      await checkConnection();
      onConnect();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save token');
    } finally {
      setIsSaving(false);
    }
  };

  const handleDisconnect = async () => {
    try {
      await fetch('/api/notion/disconnect', { method: 'POST' });
      setIntegrationToken('');
      setIsConnected(false);
      setWorkspaceName(null);
      onDisconnect();
    } catch (error) {
      console.error('Error disconnecting:', error);
    }
  };

  if (isChecking && !compact) {
    return (
      <Card>
        <CardContent className="p-6">
          <div className="flex items-center justify-center gap-2">
            <Loader2 className="h-4 w-4 animate-spin" />
            <span className="text-sm text-muted-foreground">Checking connection...</span>
          </div>
        </CardContent>
      </Card>
    );
  }

  // Compact button mode
  if (compact) {
    return (
      <div className="flex items-center gap-2">
        {isConnected ? (
          <div className="flex items-center gap-2 text-green-600">
            <CheckCircle2 className="h-4 w-4" />
            <span className="text-sm font-medium">Connected</span>
          </div>
        ) : (
          <div className="flex items-center gap-2 text-muted-foreground">
            <XCircle className="h-4 w-4" />
            <span className="text-sm">Not connected</span>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {isConnected ? (
        <div className="space-y-4">
          <div className="flex items-center gap-2 text-green-600">
            <CheckCircle2 className="h-5 w-5" />
            <span className="font-medium">Connected</span>
          </div>
          {workspaceName && (
            <p className="text-sm text-muted-foreground">
              Workspace: <span className="font-medium">{workspaceName}</span>
            </p>
          )}
          <Button variant="outline" onClick={handleDisconnect} className="w-full">
            <XCircle className="h-4 w-4 mr-2" />
            Disconnect
          </Button>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="token" className="flex items-center gap-2">
              <Key className="h-4 w-4" />
              Integration Token
            </Label>
            <div className="relative">
              <Input
                id="token"
                type={showToken ? 'text' : 'password'}
                placeholder="secret_..."
                value={integrationToken}
                onChange={(e) => setIntegrationToken(e.target.value)}
                className="pr-10"
              />
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="absolute right-0 top-0 h-full"
                onClick={() => setShowToken(!showToken)}
              >
                {showToken ? (
                  <EyeOff className="h-4 w-4" />
                ) : (
                  <Eye className="h-4 w-4" />
                )}
              </Button>
            </div>
            {error && (
              <p className="text-sm text-destructive">{error}</p>
            )}
          </div>
          <Button 
            onClick={handleSaveToken} 
            className="w-full"
            disabled={isSaving || !integrationToken.trim()}
          >
            {isSaving ? (
              <>
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                Connecting...
              </>
            ) : (
              'Connect'
            )}
          </Button>
          <div className="text-xs text-muted-foreground space-y-1">
            <p className="font-medium">How to get your token:</p>
            <ol className="list-decimal list-inside space-y-1 ml-2">
              <li>Go to notion.so/my-integrations</li>
              <li>Create a new internal integration</li>
              <li>Copy the integration token</li>
              <li>Share your database with the integration</li>
            </ol>
          </div>
        </div>
      )}
    </div>
  );
}

