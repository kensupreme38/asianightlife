"use client";

import * as React from "react";
import { FolderOpen, Loader2, Upload } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import type { MediaFile } from "@/lib/types";

interface ImageUrlFieldProps {
  value: string;
  onChange: (url: string) => void;
  placeholder?: string;
  folder?: string;
  /** Browse images from this media folder (e.g. venues/my-ktv) */
  browseFolder?: string;
}

export function ImageUrlField({
  value,
  onChange,
  placeholder = "https://...",
  folder = "uploads",
  browseFolder,
}: ImageUrlFieldProps) {
  const { toast } = useToast();
  const inputRef = React.useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = React.useState(false);
  const [browseOpen, setBrowseOpen] = React.useState(false);
  const [browseLoading, setBrowseLoading] = React.useState(false);
  const [browseFiles, setBrowseFiles] = React.useState<MediaFile[]>([]);

  const uploadFolder = browseFolder || folder;

  const loadBrowseFiles = React.useCallback(async () => {
    if (!browseFolder) return;
    setBrowseLoading(true);
    try {
      const res = await fetch(`/api/admin/media?folder=${encodeURIComponent(browseFolder)}&limit=100`);
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to load");
      setBrowseFiles(data.files || []);
    } catch (e: unknown) {
      toast({
        title: "Error",
        description: e instanceof Error ? e.message : "Failed to load folder",
        variant: "destructive",
      });
      setBrowseFiles([]);
    } finally {
      setBrowseLoading(false);
    }
  }, [browseFolder, toast]);

  React.useEffect(() => {
    if (browseOpen) loadBrowseFiles();
  }, [browseOpen, loadBrowseFiles]);

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      toast({ title: "Invalid file", description: "Please select an image file.", variant: "destructive" });
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      toast({ title: "File too large", description: "Maximum size is 5MB.", variant: "destructive" });
      return;
    }

    setUploading(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("folder", uploadFolder);

      const response = await fetch("/api/admin/media/upload", {
        method: "POST",
        body: formData,
      });

      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Upload failed");

      onChange(result.url);
      toast({ title: "Uploaded", description: "Image uploaded successfully." });
      if (browseOpen) loadBrowseFiles();
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : "Upload failed";
      toast({ title: "Upload error", description: message, variant: "destructive" });
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  };

  return (
    <div className="flex gap-2">
      <Input
        value={value || ""}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="flex-1"
      />
      <input ref={inputRef} type="file" accept="image/*" className="hidden" onChange={handleUpload} />
      {browseFolder ? (
        <Dialog open={browseOpen} onOpenChange={setBrowseOpen}>
          <DialogTrigger asChild>
            <Button type="button" variant="outline" size="icon" title={`Browse ${browseFolder}`}>
              <FolderOpen className="h-4 w-4" />
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Media folder</DialogTitle>
              <DialogDescription>
                Ảnh trong <code>{browseFolder}</code> — chọn để dùng làm URL
              </DialogDescription>
            </DialogHeader>
            {browseLoading ? (
              <div className="flex justify-center py-8">
                <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
              </div>
            ) : browseFiles.length === 0 ? (
              <p className="text-sm text-muted-foreground py-6 text-center">
                Chưa có ảnh trong thư mục này. Tạo folder và upload ảnh tại trang Media trước.
              </p>
            ) : (
              <div className="grid grid-cols-3 sm:grid-cols-4 gap-3">
                {browseFiles.map((file) => (
                  <button
                    key={file.path || file.url}
                    type="button"
                    className="rounded-lg border overflow-hidden hover:ring-2 hover:ring-primary text-left"
                    onClick={() => {
                      onChange(file.url);
                      setBrowseOpen(false);
                      toast({ title: "Selected", description: file.name });
                    }}
                  >
                    <img src={file.url} alt={file.name} className="aspect-square object-cover w-full" />
                    <p className="text-[10px] p-1 truncate">{file.name}</p>
                  </button>
                ))}
              </div>
            )}
          </DialogContent>
        </Dialog>
      ) : null}
      <Button
        type="button"
        variant="outline"
        size="icon"
        disabled={uploading}
        onClick={() => inputRef.current?.click()}
        title="Upload image"
      >
        {uploading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />}
      </Button>
    </div>
  );
}
