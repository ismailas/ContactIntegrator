'use client';

import { useRef, useState, useCallback, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Camera, Upload, X } from 'lucide-react';

interface CameraCaptureProps {
  onImageCapture: (files: File[]) => void;
  onImageRemove: () => void;
  currentImage?: string | null;
  multiple?: boolean;
}

export function CameraCapture({ onImageCapture, onImageRemove, currentImage, multiple = false }: CameraCaptureProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isCameraOpen, setIsCameraOpen] = useState(false);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files || []);
    const imageFiles = files.filter(file => file && file.type && file.type.startsWith('image/'));
    if (imageFiles.length > 0) {
      onImageCapture(imageFiles);
    }
  };

  const handleFileDrop = useCallback((files: File[]) => {
    const imageFiles = files.filter(file => file && file.type && file.type.startsWith('image/'));
    if (imageFiles.length > 0) {
      onImageCapture(imageFiles);
    }
  }, [onImageCapture]);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);

    const files = Array.from(e.dataTransfer.files || []);
    if (files.length > 0) {
      handleFileDrop(files);
    }
  }, [handleFileDrop]);

  const handleGalleryClick = () => {
    fileInputRef.current?.click();
  };

  // Attach stream to video element when camera opens
  useEffect(() => {
    if (isCameraOpen && stream && videoRef.current) {
      videoRef.current.srcObject = stream;
      videoRef.current.play().catch(error => {
        console.error('Error playing video:', error);
      });
    }
  }, [isCameraOpen, stream]);

  // Cleanup stream when component unmounts or camera closes
  useEffect(() => {
    return () => {
      if (stream) {
        stream.getTracks().forEach(track => track.stop());
      }
    };
  }, [stream]);

  const startCamera = async () => {
    try {
      // Stop any existing stream first
      if (stream) {
        stream.getTracks().forEach(track => track.stop());
      }

      const mediaStream = await navigator.mediaDevices.getUserMedia({
        video: { 
          facingMode: 'environment', // Use back camera on mobile
          width: { ideal: 1280 },
          height: { ideal: 720 }
        }
      });
      
      setStream(mediaStream);
      setIsCameraOpen(true);
    } catch (error) {
      console.error('Error accessing camera:', error);
      alert('Unable to access camera. Please check permissions.');
      setIsCameraOpen(false);
    }
  };

  const stopCamera = () => {
    if (stream) {
      stream.getTracks().forEach(track => track.stop());
      setStream(null);
    }
    setIsCameraOpen(false);
  };

  const capturePhoto = () => {
    if (videoRef.current && canvasRef.current) {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      const context = canvas.getContext('2d');

      if (context) {
        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;
        context.drawImage(video, 0, 0);

        canvas.toBlob((blob) => {
          if (blob) {
            const file = new File([blob], 'captured-photo.jpg', { type: 'image/jpeg' });
            onImageCapture([file]);
            stopCamera();
          }
        }, 'image/jpeg', 0.9);
      }
    }
  };

  if (currentImage) {
    return (
      <Card className="w-full">
        <CardContent className="p-6">
          <div className="relative">
            <img
              src={currentImage}
              alt="Captured business card"
              className="w-full h-auto rounded-lg"
            />
            <Button
              variant="destructive"
              size="icon"
              className="absolute top-4 right-4 h-10 w-10"
              onClick={onImageRemove}
            >
              <X className="h-5 w-5" />
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (isCameraOpen) {
    return (
      <Card className="w-full">
        <CardContent className="p-6">
          <div className="space-y-6">
            <div className="relative">
              <video
                ref={videoRef}
                autoPlay
                playsInline
                muted
                className="w-full h-auto rounded-lg bg-black"
                style={{ minHeight: '300px' }}
              />
              <canvas ref={canvasRef} className="hidden" />
            </div>
            <div className="flex gap-4 max-w-2xl mx-auto">
              <Button onClick={capturePhoto} size="lg" className="flex-1 h-16 sm:h-14 text-lg sm:text-base py-6 sm:py-3">
                <Camera className="h-6 w-6 sm:h-5 sm:w-5 mr-2" />
                Capture
              </Button>
              <Button variant="outline" onClick={stopCamera} size="lg" className="h-16 sm:h-14 text-lg sm:text-base py-6 sm:py-3">
                Cancel
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="w-full">
      <CardContent className="p-8">
        <div 
          className={`space-y-6 border-2 border-dashed rounded-lg p-8 transition-colors ${
            isDragging 
              ? 'border-primary bg-primary/5' 
              : 'border-border hover:border-primary/50'
          }`}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
        >
          <div className="text-center">
            <h3 className="text-2xl font-bold mb-2 font-heading">Capture Business Card</h3>
            <p className="text-muted-foreground">
              Take a photo or upload from gallery
            </p>
          </div>
          <div className="flex flex-col sm:flex-row gap-4 max-w-2xl mx-auto">
            <Button 
              onClick={startCamera} 
              size="lg"
              className="flex-1 h-16 sm:h-14 text-lg sm:text-base py-6 sm:py-3"
            >
              <Camera className="h-6 w-6 sm:h-5 sm:w-5 mr-2" />
              Use Camera
            </Button>
            <Button 
              variant="outline" 
              onClick={handleGalleryClick} 
              size="lg"
              className="flex-1 h-16 sm:h-14 text-lg sm:text-base py-6 sm:py-3"
            >
              <Upload className="h-6 w-6 sm:h-5 sm:w-5 mr-2" />
              From Gallery
            </Button>
          </div>
          <div className="text-center text-sm text-muted-foreground">
            {multiple ? 'or drag and drop images here' : 'or drag and drop an image here'}
          </div>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            multiple={multiple}
            onChange={handleFileSelect}
            className="hidden"
          />
        </div>
      </CardContent>
    </Card>
  );
}

