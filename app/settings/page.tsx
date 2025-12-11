'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { NotionConnection } from '@/components/NotionConnection';
import { Loader2, CheckCircle2 } from 'lucide-react';
import Link from 'next/link';

export default function SettingsPage() {
  const [databases, setDatabases] = useState<any[]>([]);
  const [selectedDatabase, setSelectedDatabase] = useState<string>('');
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    loadDatabases();
    loadSelectedDatabase();
  }, []);

  const loadSelectedDatabase = async () => {
    try {
      const response = await fetch('/api/notion/database');
      if (response.ok) {
        const data = await response.json();
        if (data.databaseId) {
          setSelectedDatabase(data.databaseId);
        }
      }
    } catch (error) {
      console.error('Error loading selected database:', error);
    }
  };

  const loadDatabases = async () => {
    setIsLoading(true);
    try {
      const response = await fetch('/api/notion/databases');
      if (response.ok) {
        const data = await response.json();
        setDatabases(data.databases || []);
      }
    } catch (error) {
      console.error('Error loading databases:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSave = async () => {
    setIsSaving(true);
    setSaved(false);
    try {
      const response = await fetch('/api/notion/database', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ databaseId: selectedDatabase }),
      });

      if (response.ok) {
        setSaved(true);
        setTimeout(() => setSaved(false), 3000);
      }
    } catch (error) {
      console.error('Error saving database:', error);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800">
      <div className="container mx-auto px-4 py-8 max-w-4xl">
        <div className="mb-8">
          <Link href="/">
            <Button variant="ghost" className="mb-4">
              ← Back to Home
            </Button>
          </Link>
          <h1 className="text-4xl font-bold mb-2">Settings</h1>
          <p className="text-muted-foreground">
            Configure your Notion integration
          </p>
        </div>

        <div className="space-y-6">
          <NotionConnection
            onConnect={() => {
              setTimeout(loadDatabases, 1000);
            }}
            onDisconnect={() => {
              setDatabases([]);
              setSelectedDatabase('');
            }}
          />

          <Card>
            <CardHeader>
              <CardTitle>Select Database</CardTitle>
              <CardDescription>
                Choose the Notion database where contacts will be saved
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {isLoading ? (
                <div className="flex items-center justify-center py-8">
                  <Loader2 className="h-5 w-5 animate-spin" />
                </div>
              ) : databases.length === 0 ? (
                <p className="text-sm text-muted-foreground">
                  No databases found. Make sure you're connected to Notion and have access to at least one database.
                </p>
              ) : (
                <>
                  <div className="space-y-2">
                    <Label htmlFor="database">Database</Label>
                    <select
                      id="database"
                      value={selectedDatabase}
                      onChange={(e) => setSelectedDatabase(e.target.value)}
                      className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                    >
                      <option value="">Select a database...</option>
                      {databases.map((db) => (
                        <option key={db.id} value={db.id}>
                          {db.title}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="flex items-center gap-2">
                    <Button onClick={handleSave} disabled={!selectedDatabase || isSaving}>
                      {isSaving ? (
                        <>
                          <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                          Saving...
                        </>
                      ) : (
                        'Save'
                      )}
                    </Button>
                    {saved && (
                      <div className="flex items-center gap-2 text-green-600">
                        <CheckCircle2 className="h-4 w-4" />
                        <span className="text-sm">Saved!</span>
                      </div>
                    )}
                  </div>

                  <div className="mt-4 p-4 bg-muted rounded-lg">
                    <p className="text-sm font-medium mb-2">Required Database Properties:</p>
                    <ul className="text-sm text-muted-foreground space-y-1">
                      <li>• Name (Title property)</li>
                      <li>• Phone (Phone number property)</li>
                      <li>• Email (Email property)</li>
                      <li>• Company (Text property)</li>
                      <li>• Title (Text property)</li>
                      <li>• Website (URL property)</li>
                    </ul>
                  </div>
                </>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

