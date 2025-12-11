'use client';

import { useState } from 'react';
import { Contact } from '@/types/contact';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { CheckCircle2, X, Edit2, Save, XCircle, Camera, Upload } from 'lucide-react';

export interface ContactWithImage {
  id: string;
  contact: Partial<Contact>;
  imageFile: File;
  imageUrl: string;
  isSelected: boolean;
  isEditing: boolean;
}

interface ContactReviewTableProps {
  contacts: ContactWithImage[];
  onUpdateContact: (id: string, contact: Partial<Contact>) => void;
  onToggleSelect: (id: string) => void;
  onSelectAll: (selected: boolean) => void;
  onRemove: (id: string) => void;
  onBulkSave: (contactIds: string[]) => void;
  onClearAll: () => void;
  onAddMore: () => void;
  onOpenCamera?: () => void;
  isSaving: boolean;
}

export function ContactReviewTable({
  contacts,
  onUpdateContact,
  onToggleSelect,
  onSelectAll,
  onRemove,
  onBulkSave,
  onClearAll,
  onAddMore,
  onOpenCamera,
  isSaving,
}: ContactReviewTableProps) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editData, setEditData] = useState<Partial<Contact>>({});
  const [previewImage, setPreviewImage] = useState<string | null>(null);
  const [isAddMoreOpen, setIsAddMoreOpen] = useState(false);

  const allSelected = contacts.length > 0 && contacts.every(c => c.isSelected);
  const someSelected = contacts.some(c => c.isSelected);
  const selectedCount = contacts.filter(c => c.isSelected).length;

  const handleEdit = (contact: ContactWithImage) => {
    setEditingId(contact.id);
    setEditData({ ...contact.contact });
  };

  const handleSave = (id: string) => {
    onUpdateContact(id, editData);
    setEditingId(null);
    setEditData({});
  };

  const handleCancel = () => {
    setEditingId(null);
    setEditData({});
  };

  const handleBulkSave = () => {
    const selectedIds = contacts.filter(c => c.isSelected).map(c => c.id);
    onBulkSave(selectedIds);
  };

  if (contacts.length === 0) {
    return null;
  }

  return (
    <Card>
      <CardHeader className="p-4 md:p-6">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <CardTitle className="text-lg md:text-2xl">Review Contacts ({contacts.length})</CardTitle>
            <p className="text-xs md:text-sm text-muted-foreground mt-1">
              {selectedCount > 0 && `${selectedCount} selected`}
            </p>
          </div>
          {/* Desktop buttons - hidden on mobile */}
          <div className="hidden md:flex items-center gap-2">
            <Button
              variant="outline"
              onClick={onClearAll}
              disabled={isSaving}
              className="text-sm"
            >
              Clear All
            </Button>
            <Dialog open={isAddMoreOpen} onOpenChange={setIsAddMoreOpen}>
              <DialogTrigger asChild>
                <Button
                  variant="outline"
                  disabled={isSaving}
                  className="text-sm"
                >
                  Add More Images
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Add More Images</DialogTitle>
                </DialogHeader>
                <div className="flex flex-col gap-3 mt-4">
                  {onOpenCamera && (
                    <Button
                      variant="outline"
                      onClick={() => {
                        setIsAddMoreOpen(false);
                        onOpenCamera();
                      }}
                      className="w-full justify-start h-auto py-4"
                    >
                      <Camera className="h-5 w-5 mr-3" />
                      <div className="text-left">
                        <div className="font-medium">Use Camera</div>
                        <div className="text-xs text-muted-foreground">Capture a new photo</div>
                      </div>
                    </Button>
                  )}
                  <Button
                    variant="outline"
                    onClick={() => {
                      setIsAddMoreOpen(false);
                      onAddMore();
                    }}
                    className="w-full justify-start h-auto py-4"
                  >
                    <Upload className="h-5 w-5 mr-3" />
                    <div className="text-left">
                      <div className="font-medium">Upload from Gallery</div>
                      <div className="text-xs text-muted-foreground">Select images from your device</div>
                    </div>
                  </Button>
                </div>
              </DialogContent>
            </Dialog>
            {selectedCount > 0 && (
              <Button
                onClick={handleBulkSave}
                disabled={isSaving}
                className="gap-2 text-sm"
              >
                {isSaving ? (
                  <>
                    <XCircle className="h-4 w-4 animate-spin" />
                    Saving...
                  </>
                ) : (
                  <>
                    <CheckCircle2 className="h-4 w-4" />
                    Save {selectedCount} to Notion
                  </>
                )}
              </Button>
            )}
          </div>
        </div>
      </CardHeader>
      
      {/* Mobile floating sticky buttons */}
      <div className="md:hidden fixed bottom-0 left-0 right-0 z-50 bg-background/95 backdrop-blur-sm border-t shadow-lg p-4 safe-area-inset-bottom">
        <div className="flex flex-col gap-2 max-w-7xl mx-auto">
          {selectedCount > 0 && (
            <Button
              onClick={handleBulkSave}
              disabled={isSaving}
              className="gap-2 w-full text-sm"
              size="lg"
            >
              {isSaving ? (
                <>
                  <XCircle className="h-4 w-4 animate-spin" />
                  Saving...
                </>
              ) : (
                <>
                  <CheckCircle2 className="h-4 w-4" />
                  Save {selectedCount} to Notion
                </>
              )}
            </Button>
          )}
          <div className="flex gap-2">
            <Button
              variant="outline"
              onClick={onClearAll}
              disabled={isSaving}
              className="flex-1 text-sm"
              size="lg"
            >
              Clear All
            </Button>
            <Dialog open={isAddMoreOpen} onOpenChange={setIsAddMoreOpen}>
              <DialogTrigger asChild>
                <Button
                  variant="outline"
                  disabled={isSaving}
                  className="flex-1 text-sm"
                  size="lg"
                >
                  Add More Images
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Add More Images</DialogTitle>
                </DialogHeader>
                <div className="flex flex-col gap-3 mt-4">
                  {onOpenCamera && (
                    <Button
                      variant="outline"
                      onClick={() => {
                        setIsAddMoreOpen(false);
                        onOpenCamera();
                      }}
                      className="w-full justify-start h-auto py-4"
                    >
                      <Camera className="h-5 w-5 mr-3" />
                      <div className="text-left">
                        <div className="font-medium">Use Camera</div>
                        <div className="text-xs text-muted-foreground">Capture a new photo</div>
                      </div>
                    </Button>
                  )}
                  <Button
                    variant="outline"
                    onClick={() => {
                      setIsAddMoreOpen(false);
                      onAddMore();
                    }}
                    className="w-full justify-start h-auto py-4"
                  >
                    <Upload className="h-5 w-5 mr-3" />
                    <div className="text-left">
                      <div className="font-medium">Upload from Gallery</div>
                      <div className="text-xs text-muted-foreground">Select images from your device</div>
                    </div>
                  </Button>
                </div>
              </DialogContent>
            </Dialog>
          </div>
        </div>
      </div>
      <CardContent className="pb-14 md:pb-6">
        {/* Desktop Table View */}
        <div className="hidden md:block rounded-md border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-12">
                  <Checkbox
                    checked={allSelected}
                    onCheckedChange={onSelectAll}
                    aria-label="Select all"
                  />
                </TableHead>
                <TableHead className="w-24">Image</TableHead>
                <TableHead>Name</TableHead>
                <TableHead>Title</TableHead>
                <TableHead>Phone</TableHead>
                <TableHead>Email</TableHead>
                <TableHead>Company</TableHead>
                <TableHead>Website</TableHead>
                <TableHead className="w-24">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {contacts.map((contactWithImage) => {
                const isEditing = editingId === contactWithImage.id;
                const data = isEditing ? editData : contactWithImage.contact;

                return (
                  <TableRow key={contactWithImage.id}>
                    <TableCell>
                      <Checkbox
                        checked={contactWithImage.isSelected}
                        onCheckedChange={() => onToggleSelect(contactWithImage.id)}
                        aria-label={`Select ${contactWithImage.contact.name || 'contact'}`}
                      />
                    </TableCell>
                    <TableCell>
                      <div 
                        className="w-16 h-16 rounded overflow-hidden bg-gray-100 dark:bg-gray-800 cursor-pointer hover:opacity-80 transition-opacity"
                        onClick={() => setPreviewImage(contactWithImage.imageUrl)}
                      >
                        <img
                          src={contactWithImage.imageUrl}
                          alt="Business card"
                          className="w-full h-full object-cover"
                        />
                      </div>
                    </TableCell>
                    <TableCell>
                      {isEditing ? (
                        <Input
                          value={data.name || ''}
                          onChange={(e) => setEditData({ ...editData, name: e.target.value })}
                          className="h-8"
                        />
                      ) : (
                        <div className="font-medium">{data.name || '-'}</div>
                      )}
                    </TableCell>
                    <TableCell>
                      {isEditing ? (
                        <Input
                          value={data.title || ''}
                          onChange={(e) => setEditData({ ...editData, title: e.target.value })}
                          className="h-8"
                        />
                      ) : (
                        <div>{data.title || '-'}</div>
                      )}
                    </TableCell>
                    <TableCell>
                      {isEditing ? (
                        <Input
                          value={data.phone || ''}
                          onChange={(e) => setEditData({ ...editData, phone: e.target.value })}
                          className="h-8"
                        />
                      ) : (
                        <div>{data.phone || '-'}</div>
                      )}
                    </TableCell>
                    <TableCell>
                      {isEditing ? (
                        <Input
                          type="email"
                          value={data.email || ''}
                          onChange={(e) => setEditData({ ...editData, email: e.target.value })}
                          className="h-8"
                        />
                      ) : (
                        <div>{data.email || '-'}</div>
                      )}
                    </TableCell>
                    <TableCell>
                      {isEditing ? (
                        <Input
                          value={data.company || ''}
                          onChange={(e) => setEditData({ ...editData, company: e.target.value })}
                          className="h-8"
                        />
                      ) : (
                        <div>{data.company || '-'}</div>
                      )}
                    </TableCell>
                    <TableCell>
                      {isEditing ? (
                        <Input
                          value={data.website?.replace(/^https?:\/\//, '') || ''}
                          onChange={(e) => {
                            const website = e.target.value;
                            setEditData({
                              ...editData,
                              website: website ? (website.startsWith('http') ? website : `https://${website}`) : '',
                            });
                          }}
                          className="h-8"
                          placeholder="example.com"
                        />
                      ) : (
                        <div className="text-sm">{data.website?.replace(/^https?:\/\//, '') || '-'}</div>
                      )}
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1">
                        {isEditing ? (
                          <>
                            <Button
                              size="icon"
                              variant="ghost"
                              className="h-8 w-8"
                              onClick={() => handleSave(contactWithImage.id)}
                            >
                              <Save className="h-4 w-4" />
                            </Button>
                            <Button
                              size="icon"
                              variant="ghost"
                              className="h-8 w-8"
                              onClick={handleCancel}
                            >
                              <X className="h-4 w-4" />
                            </Button>
                          </>
                        ) : (
                          <>
                            <Button
                              size="icon"
                              variant="ghost"
                              className="h-8 w-8"
                              onClick={() => handleEdit(contactWithImage)}
                            >
                              <Edit2 className="h-4 w-4" />
                            </Button>
                            <Button
                              size="icon"
                              variant="ghost"
                              className="h-8 w-8 text-destructive hover:text-destructive"
                              onClick={() => onRemove(contactWithImage.id)}
                            >
                              <X className="h-4 w-4" />
                            </Button>
                          </>
                        )}
                      </div>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </div>

        {/* Mobile Card View */}
        <div className="md:hidden space-y-2 pb-14">
          {/* Select All Header */}
          <div className="flex items-center gap-2 pb-1.5 border-b">
            <Checkbox
              checked={allSelected}
              onCheckedChange={onSelectAll}
              aria-label="Select all"
            />
            <span className="text-xs font-medium">Select All</span>
          </div>

          {contacts.map((contactWithImage) => {
            const isEditing = editingId === contactWithImage.id;
            const data = isEditing ? editData : contactWithImage.contact;

            return (
              <Card key={contactWithImage.id} className="overflow-hidden">
                <CardContent className="p-3">
                  <div className="space-y-2.5">
                    {/* Header with Checkbox and Image */}
                    <div className="flex items-start gap-2">
                      <Checkbox
                        checked={contactWithImage.isSelected}
                        onCheckedChange={() => onToggleSelect(contactWithImage.id)}
                        aria-label={`Select ${contactWithImage.contact.name || 'contact'}`}
                        className="mt-0.5"
                      />
                      <div 
                        className="flex-1 w-full h-32 rounded overflow-hidden bg-gray-100 dark:bg-gray-800 cursor-pointer hover:opacity-80 transition-opacity"
                        onClick={() => setPreviewImage(contactWithImage.imageUrl)}
                      >
                        <img
                          src={contactWithImage.imageUrl}
                          alt="Business card"
                          className="w-full h-full object-cover"
                        />
                      </div>
                    </div>

                    {/* Contact Fields - Compact Grid */}
                    <div className="grid grid-cols-2 gap-1.5 text-xs">
                      <div>
                        <label className="text-[10px] font-medium text-muted-foreground mb-0.5 block">Name</label>
                        {isEditing ? (
                          <Input
                            value={data.name || ''}
                            onChange={(e) => setEditData({ ...editData, name: e.target.value })}
                            className="h-7 text-xs px-2"
                          />
                        ) : (
                          <div className="font-medium text-xs py-1 truncate">{data.name || '-'}</div>
                        )}
                      </div>

                      <div>
                        <label className="text-[10px] font-medium text-muted-foreground mb-0.5 block">Title</label>
                        {isEditing ? (
                          <Input
                            value={data.title || ''}
                            onChange={(e) => setEditData({ ...editData, title: e.target.value })}
                            className="h-7 text-xs px-2"
                          />
                        ) : (
                          <div className="text-xs py-1 truncate">{data.title || '-'}</div>
                        )}
                      </div>

                      <div className="col-span-2">
                        <label className="text-[10px] font-medium text-muted-foreground mb-0.5 block">Email</label>
                        {isEditing ? (
                          <Input
                            type="email"
                            value={data.email || ''}
                            onChange={(e) => setEditData({ ...editData, email: e.target.value })}
                            className="h-7 text-xs px-2"
                          />
                        ) : (
                          <div className="text-xs py-1 truncate">{data.email || '-'}</div>
                        )}
                      </div>

                      <div>
                        <label className="text-[10px] font-medium text-muted-foreground mb-0.5 block">Phone</label>
                        {isEditing ? (
                          <Input
                            value={data.phone || ''}
                            onChange={(e) => setEditData({ ...editData, phone: e.target.value })}
                            className="h-7 text-xs px-2"
                          />
                        ) : (
                          <div className="text-xs py-1 truncate">{data.phone || '-'}</div>
                        )}
                      </div>

                      <div>
                        <label className="text-[10px] font-medium text-muted-foreground mb-0.5 block">Company</label>
                        {isEditing ? (
                          <Input
                            value={data.company || ''}
                            onChange={(e) => setEditData({ ...editData, company: e.target.value })}
                            className="h-7 text-xs px-2"
                          />
                        ) : (
                          <div className="text-xs py-1 truncate">{data.company || '-'}</div>
                        )}
                      </div>

                      <div className="col-span-2">
                        <label className="text-[10px] font-medium text-muted-foreground mb-0.5 block">Website</label>
                        {isEditing ? (
                          <Input
                            value={data.website?.replace(/^https?:\/\//, '') || ''}
                            onChange={(e) => {
                              const website = e.target.value;
                              setEditData({
                                ...editData,
                                website: website ? (website.startsWith('http') ? website : `https://${website}`) : '',
                              });
                            }}
                            className="h-7 text-xs px-2"
                            placeholder="example.com"
                          />
                        ) : (
                          <div className="text-xs py-1 truncate">{data.website?.replace(/^https?:\/\//, '') || '-'}</div>
                        )}
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="flex items-center justify-end gap-1.5 pt-1.5 border-t">
                      {isEditing ? (
                        <>
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => handleSave(contactWithImage.id)}
                            className="gap-1 h-7 px-2 text-xs"
                          >
                            <Save className="h-3 w-3" />
                            Save
                          </Button>
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={handleCancel}
                            className="gap-1 h-7 px-2 text-xs"
                          >
                            <X className="h-3 w-3" />
                            Cancel
                          </Button>
                        </>
                      ) : (
                        <>
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => handleEdit(contactWithImage)}
                            className="gap-1 h-7 px-2 text-xs"
                          >
                            <Edit2 className="h-3 w-3" />
                            Edit
                          </Button>
                          <Button
                            size="sm"
                            variant="ghost"
                            className="text-destructive hover:text-destructive gap-1 h-7 px-2 text-xs"
                            onClick={() => onRemove(contactWithImage.id)}
                          >
                            <X className="h-3 w-3" />
                            Remove
                          </Button>
                        </>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </CardContent>

      {/* Image Preview Dialog */}
      <Dialog open={!!previewImage} onOpenChange={(open) => !open && setPreviewImage(null)}>
        <DialogContent className="max-w-4xl max-h-[90vh] p-0 bg-transparent border-0">
          {previewImage && (
            <div className="relative w-full h-full bg-gray-900 dark:bg-black rounded-lg overflow-hidden flex items-center justify-center">
              <img
                src={previewImage}
                alt="Business card preview"
                className="max-w-full max-h-[85vh] object-contain"
              />
            </div>
          )}
        </DialogContent>
      </Dialog>
    </Card>
  );
}
