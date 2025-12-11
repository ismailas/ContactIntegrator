'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { CameraCapture } from '@/components/CameraCapture';
import { ContactReviewTable, ContactWithImage } from '@/components/ContactReviewTable';
import { NotionConnection } from '@/components/NotionConnection';
import { useOCR } from '@/hooks/useOCR';
import { Contact } from '@/types/contact';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger, DropdownMenuSeparator } from '@/components/ui/dropdown-menu';
import { useToast } from '@/components/ui/use-toast';
import { Loader2, CheckCircle2, Settings, Key, HelpCircle, Database, Users, XCircle } from 'lucide-react';
import Link from 'next/link';
import { OCRProgress } from '@/components/OCRProgress';

export default function HomePage() {
  const router = useRouter();
  const [contacts, setContacts] = useState<ContactWithImage[]>([]);
  const [isSaving, setIsSaving] = useState(false);
  const [isNotionDialogOpen, setIsNotionDialogOpen] = useState(false);
  const [isHowItWorksOpen, setIsHowItWorksOpen] = useState(false);
  const [isNotionConnected, setIsNotionConnected] = useState(false);
  const { processImage, isProcessing, error, extractedData, reset } = useOCR();
  const { toast } = useToast();

  // Check Notion connection status on mount
  useEffect(() => {
    fetch('/api/notion/status')
      .then(res => res.json())
      .then(data => setIsNotionConnected(data.connected))
      .catch(() => setIsNotionConnected(false));
  }, []);

  const handleImageCapture = async (files: File[]) => {
    // Process each image
    for (const file of files) {
      const imageUrl = URL.createObjectURL(file);
      const id = `contact-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;

      try {
        const data = await processImage(file);
        const newContact: ContactWithImage = {
          id,
          contact: {
            name: data.name,
            phone: data.phone,
            email: data.email,
            company: data.company,
            title: data.title,
            website: data.website,
            confidence: data.confidence,
            source: 'business_card',
          },
          imageFile: file,
          imageUrl,
          isSelected: true, // Auto-select by default
          isEditing: false,
        };
        setContacts(prev => [...prev, newContact]);
      } catch (err) {
        console.error('OCR processing error:', err);
        toast({
          variant: "destructive",
          title: "Error",
          description: `Failed to process image: ${file.name}`,
        });
      }
    }
  };

  const handleUpdateContact = (id: string, updatedContact: Partial<Contact>) => {
    setContacts(prev =>
      prev.map(contact =>
        contact.id === id
          ? { ...contact, contact: { ...contact.contact, ...updatedContact } }
          : contact
      )
    );
  };

  const handleToggleSelect = (id: string) => {
    setContacts(prev =>
      prev.map(contact =>
        contact.id === id ? { ...contact, isSelected: !contact.isSelected } : contact
      )
    );
  };

  const handleSelectAll = (selected: boolean) => {
    setContacts(prev =>
      prev.map(contact => ({ ...contact, isSelected: selected }))
    );
  };

  const handleRemove = (id: string) => {
    setContacts(prev => {
      const contact = prev.find(c => c.id === id);
      if (contact) {
        URL.revokeObjectURL(contact.imageUrl);
      }
      return prev.filter(c => c.id !== id);
    });
  };

  const handleBulkSave = async (contactIds: string[]) => {
    setIsSaving(true);
    const contactsToSave = contacts.filter(c => contactIds.includes(c.id));
    
    try {
      let successCount = 0;
      let failCount = 0;

      for (const contactWithImage of contactsToSave) {
        try {
          const formData = new FormData();
          formData.append('name', contactWithImage.contact.name || '');
          formData.append('phone', contactWithImage.contact.phone || '');
          formData.append('email', contactWithImage.contact.email || '');
          formData.append('company', contactWithImage.contact.company || '');
          formData.append('title', contactWithImage.contact.title || '');
          formData.append('website', contactWithImage.contact.website || '');
          formData.append('source', 'business_card');
          formData.append('image', contactWithImage.imageFile);

          const response = await fetch('/api/notion/save', {
            method: 'POST',
            body: formData,
          });

          if (response.ok) {
            successCount++;
          } else {
            failCount++;
          }
        } catch (error) {
          console.error('Error saving contact:', error);
          failCount++;
        }
      }

      // Remove successfully saved contacts
      if (successCount > 0) {
        setContacts(prev => prev.filter(c => !contactIds.includes(c.id)));
      }

      // Show notification
      if (successCount > 0 && failCount === 0) {
        toast({
          variant: "success",
          title: "Success!",
          description: `${successCount} contact${successCount > 1 ? 's' : ''} saved successfully to Notion!`,
        });
      } else if (successCount > 0 && failCount > 0) {
        toast({
          variant: "destructive",
          title: "Partial Success",
          description: `${successCount} saved, ${failCount} failed.`,
        });
      } else {
        toast({
          variant: "destructive",
          title: "Error",
          description: `Failed to save ${failCount} contact${failCount > 1 ? 's' : ''}.`,
        });
      }
    } catch (error) {
      console.error('Error in bulk save:', error);
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to save contacts. Please try again.",
      });
    } finally {
      setIsSaving(false);
    }
  };

  const handleClearAll = () => {
    contacts.forEach(contact => {
      URL.revokeObjectURL(contact.imageUrl);
    });
    setContacts([]);
    reset();
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800">
      {/* Navbar */}
      <nav className="border-b bg-card/50 backdrop-blur-sm sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4 max-w-7xl">
          <div className="flex items-center justify-between">
            {/* Left side - Title */}
            <div className="flex flex-col">
              <h1 className="text-2xl font-bold font-heading">
                Contact Integrator
              </h1>
              <p className="text-sm text-muted-foreground">
                Scan business cards and save to Notion instantly
              </p>
            </div>

            {/* Right side - Action buttons */}
            <div className="flex items-center gap-2">
              <TooltipProvider>
                <Dialog open={isHowItWorksOpen} onOpenChange={setIsHowItWorksOpen}>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <DialogTrigger asChild>
                        <Button
                          variant="outline"
                          size="icon"
                          className="h-12 w-12 rounded-full border-2 hover:bg-accent/50 hover:border-primary/50 transition-colors"
                          aria-label="How it works"
                        >
                          <HelpCircle className="h-6 w-6" />
                        </Button>
                      </DialogTrigger>
                    </TooltipTrigger>
                    <TooltipContent>
                      <p>How it works</p>
                    </TooltipContent>
                  </Tooltip>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle>How it works</DialogTitle>
                      <DialogDescription>
                        Simple steps to save contacts
                      </DialogDescription>
                    </DialogHeader>
                    <div className="mt-4">
                      <ol className="space-y-3 text-sm">
                        <li className="flex items-start gap-3">
                          <span className="font-bold text-primary">1.</span>
                          <span>Connect your Notion workspace</span>
                        </li>
                        <li className="flex items-start gap-3">
                          <span className="font-bold text-primary">2.</span>
                          <span>Upload one or multiple business card photos</span>
                        </li>
                        <li className="flex items-start gap-3">
                          <span className="font-bold text-primary">3.</span>
                          <span>Review and edit extracted information</span>
                        </li>
                        <li className="flex items-start gap-3">
                          <span className="font-bold text-primary">4.</span>
                          <span>Select and save to your Notion database</span>
                        </li>
                      </ol>
                    </div>
                  </DialogContent>
                </Dialog>
              </TooltipProvider>

              <TooltipProvider>
                <DropdownMenu>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <DropdownMenuTrigger asChild>
                        <Button
                          variant="outline"
                          size="icon"
                          className="h-12 w-12 rounded-full border-2 hover:bg-accent/50 hover:border-primary/50 transition-colors"
                          aria-label="Settings"
                        >
                          <Settings className="h-6 w-6" />
                        </Button>
                      </DropdownMenuTrigger>
                    </TooltipTrigger>
                    <TooltipContent>
                      <p>Settings</p>
                    </TooltipContent>
                  </Tooltip>
                  <DropdownMenuContent align="end" className="w-56">
                    <Dialog open={isNotionDialogOpen} onOpenChange={setIsNotionDialogOpen}>
                      <DialogTrigger asChild>
                        <DropdownMenuItem onSelect={(e) => e.preventDefault()}>
                          <Key className="h-4 w-4 mr-2" />
                          <span>Notion Integration</span>
                          {isNotionConnected && (
                            <CheckCircle2 className="h-3 w-3 ml-auto text-green-600" />
                          )}
                        </DropdownMenuItem>
                      </DialogTrigger>
                      <DialogContent className="sm:max-w-[500px]">
                        <DialogHeader>
                          <DialogTitle>Notion Integration</DialogTitle>
                          <DialogDescription>
                            Connect using your Notion Internal Integration token
                          </DialogDescription>
                        </DialogHeader>
                        <div className="mt-4">
                          <NotionConnection
                            onConnect={() => {
                              setIsNotionConnected(true);
                              setIsNotionDialogOpen(false);
                            }}
                            onDisconnect={() => {
                              setIsNotionConnected(false);
                            }}
                          />
                        </div>
                      </DialogContent>
                    </Dialog>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem asChild>
                      <Link href="/settings" className="flex items-center">
                        <Database className="h-4 w-4 mr-2" />
                        <span>Configure Database</span>
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem asChild>
                      <Link href="/contacts" className="flex items-center">
                        <Users className="h-4 w-4 mr-2" />
                        <span>View Contacts</span>
                      </Link>
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </TooltipProvider>
            </div>
          </div>
        </div>
      </nav>

      {/* OCR Progress Overlay */}
      {isProcessing && <OCRProgress />}

      {/* Main content */}
      <div className="container mx-auto px-4 py-8 max-w-7xl">
        <div className="space-y-6">
          {contacts.length === 0 ? (
            <CameraCapture
              onImageCapture={handleImageCapture}
              onImageRemove={handleClearAll}
              currentImage={null}
              multiple={true}
            />
          ) : (
            <>
              {error && (
                <Card>
                  <CardContent className="p-6">
                    <div className="text-destructive">
                      <p className="font-medium">Error processing image</p>
                      <p className="text-sm mt-1">{error}</p>
                    </div>
                  </CardContent>
                </Card>
              )}

              <ContactReviewTable
                contacts={contacts}
                onUpdateContact={handleUpdateContact}
                onToggleSelect={handleToggleSelect}
                onSelectAll={handleSelectAll}
                onRemove={handleRemove}
                onBulkSave={handleBulkSave}
                onClearAll={handleClearAll}
                onAddMore={() => {
                  const input = document.createElement('input');
                  input.type = 'file';
                  input.accept = 'image/*';
                  input.multiple = true;
                  input.onchange = (e) => {
                    const files = Array.from((e.target as HTMLInputElement).files || []);
                    if (files.length > 0) {
                      handleImageCapture(files);
                    }
                  };
                  input.click();
                }}
                onOpenCamera={async () => {
                  try {
                    const stream = await navigator.mediaDevices.getUserMedia({
                      video: { 
                        facingMode: 'environment',
                        width: { ideal: 1280 },
                        height: { ideal: 720 }
                      }
                    });
                    
                    // Create a video element to capture from
                    const video = document.createElement('video');
                    video.srcObject = stream;
                    video.autoplay = true;
                    video.playsInline = true;
                    video.muted = true;
                    
                    // Create a canvas to capture the photo
                    const canvas = document.createElement('canvas');
                    const context = canvas.getContext('2d');
                    
                    // Wait for video to be ready
                    video.onloadedmetadata = () => {
                      canvas.width = video.videoWidth;
                      canvas.height = video.videoHeight;
                      
                      // Show a simple capture dialog
                      const shouldCapture = window.confirm('Position your business card and click OK to capture');
                      if (shouldCapture && context) {
                        context.drawImage(video, 0, 0);
                        canvas.toBlob((blob) => {
                          if (blob) {
                            const file = new File([blob], 'captured-photo.jpg', { type: 'image/jpeg' });
                            handleImageCapture([file]);
                          }
                          // Stop the stream
                          stream.getTracks().forEach(track => track.stop());
                        }, 'image/jpeg', 0.9);
                      } else {
                        stream.getTracks().forEach(track => track.stop());
                      }
                    };
                  } catch (error) {
                    console.error('Error accessing camera:', error);
                    toast({
                      variant: "destructive",
                      title: "Error",
                      description: "Unable to access camera. Please check permissions.",
                    });
                  }
                }}
                isSaving={isSaving}
              />
            </>
          )}
        </div>
      </div>
    </div>
  );
}
