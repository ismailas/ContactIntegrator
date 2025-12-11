'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Contact } from '@/types/contact';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { CheckCircle2, AlertCircle } from 'lucide-react';

const contactSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  phone: z.string().optional(),
  email: z.string().email('Invalid email address').optional().or(z.literal('')),
  company: z.string().optional(),
  title: z.string().optional(),
  website: z.string().optional().transform((val) => {
    if (!val || val.trim() === '') return '';
    // If it already starts with http:// or https://, return as is
    if (val.startsWith('http://') || val.startsWith('https://')) {
      return val.trim();
    }
    // Otherwise, prepend https://
    return `https://${val.trim()}`;
  }).refine((val) => {
    if (!val || val === '') return true; // Empty is valid
    // Validate the transformed URL
    try {
      new URL(val);
      return true;
    } catch {
      return false;
    }
  }, {
    message: 'Invalid website URL',
  }),
});

type ContactFormData = z.infer<typeof contactSchema>;

interface ContactFormProps {
  initialData?: Partial<Contact>;
  confidence?: Contact['confidence'];
  onSubmit: (data: ContactFormData) => void;
  onCancel?: () => void;
  isLoading?: boolean;
  imageUrl?: string | null;
}

export function ContactForm({
  initialData,
  confidence,
  onSubmit,
  onCancel,
  isLoading = false,
  imageUrl,
}: ContactFormProps) {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ContactFormData>({
    resolver: zodResolver(contactSchema),
    defaultValues: {
      name: initialData?.name || '',
      phone: initialData?.phone || '',
      email: initialData?.email || '',
      company: initialData?.company || '',
      title: initialData?.title || '',
      website: initialData?.website 
        ? initialData.website.replace(/^https?:\/\//, '') // Remove http:// or https:// for display
        : '',
    },
  });

  const getFieldStatus = (field: keyof Contact['confidence']) => {
    const conf = confidence?.[field];
    if (conf === undefined) return null;
    if (conf > 0.7) return 'high';
    if (conf > 0.4) return 'medium';
    return 'low';
  };

  const FieldWrapper = ({
    label,
    field,
    children,
  }: {
    label: string;
    field: keyof Contact['confidence'];
    children: React.ReactNode;
  }) => {
    const status = getFieldStatus(field);
    return (
      <div className="space-y-2">
        <Label htmlFor={field} className="flex items-center gap-2">
          {label}
          {status === 'high' && (
            <CheckCircle2 className="h-4 w-4 text-green-500" />
          )}
          {status === 'low' && (
            <AlertCircle className="h-4 w-4 text-yellow-500" />
          )}
        </Label>
        {children}
        {errors[field] && (
          <p className="text-sm text-destructive">{errors[field]?.message}</p>
        )}
      </div>
    );
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Review Contact Information</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid gap-6 md:grid-cols-2 md:items-start">
          {imageUrl && (
            <div className="order-1 md:order-1 md:h-full">
              <div className="w-full md:h-full bg-gray-900 dark:bg-black rounded-lg border overflow-hidden flex items-center justify-center">
                <img
                  src={imageUrl}
                  alt="Business card"
                  className="w-full h-auto md:max-w-full md:max-h-full md:object-contain"
                />
              </div>
            </div>
          )}
          <form onSubmit={handleSubmit(onSubmit)} className={`space-y-4 ${imageUrl ? 'order-2 md:order-2 md:h-full' : ''}`}>
          <FieldWrapper label="Name" field="name">
            <Input
              id="name"
              {...register('name')}
              placeholder="Full Name"
            />
          </FieldWrapper>

          <FieldWrapper label="Phone" field="phone">
            <Input
              id="phone"
              {...register('phone')}
              placeholder="+1 (555) 123-4567"
            />
          </FieldWrapper>

          <FieldWrapper label="Email" field="email">
            <Input
              id="email"
              type="email"
              {...register('email')}
              placeholder="email@example.com"
            />
          </FieldWrapper>

          <FieldWrapper label="Company" field="company">
            <Input
              id="company"
              {...register('company')}
              placeholder="Company Name"
            />
          </FieldWrapper>

          <FieldWrapper label="Title" field="title">
            <Input
              id="title"
              {...register('title')}
              placeholder="Job Title"
            />
          </FieldWrapper>

          <FieldWrapper label="Website" field="website">
            <Input
              id="website"
              type="text"
              {...register('website')}
              placeholder="example.com"
            />
          </FieldWrapper>

          <div className="flex gap-2 pt-4">
            <Button type="submit" disabled={isLoading} className="flex-1">
              {isLoading ? 'Saving...' : 'Save to Notion'}
            </Button>
            {onCancel && (
              <Button type="button" variant="outline" onClick={onCancel}>
                Cancel
              </Button>
            )}
          </div>
        </form>
        </div>
      </CardContent>
    </Card>
  );
}

