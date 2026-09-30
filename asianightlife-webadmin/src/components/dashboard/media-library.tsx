"use client";

import * as React from "react";
import {
  ChevronRight,
  Download,
  Folder,
  FolderPlus,
  Home,
  ImageIcon,
  Loader2,
  MoreHorizontal,
  Pencil,
  Search,
  Trash2,
  Upload,
  X,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToast } from "@/hooks/use-toast";
import { generateSlug } from "@/lib/slug-utils";
import {
  CONTENT_MEDIA_ROOT,
  sanitizeMediaSlug,
  VENUES_MEDIA_ROOT,
  type MediaLibraryRoot,
} from "@/lib/media-paths";
import type { MediaFile, MediaFolder } from "@/lib/types";

type VenueOption = { id: string; name: string; slug: string };
type MediaTab = "venues" | "content";

const FOLDERS_PER_PAGE = 24;
const FILES_PER_PAGE = 20;

const CONTENT_FOLDER_PRESETS = [
  { value: "blog", label: "Blog" },
  { value: "pages", label: "Trang tĩnh" },
  { value: "banners", label: "Banner / Hero" },
  { value: "guides", label: "Guides" },
  { value: "general", label: "Chung" },
] as const;

function tabToRoot(tab: MediaTab): MediaLibraryRoot {
  return tab === "venues" ? VENUES_MEDIA_ROOT : CONTENT_MEDIA_ROOT;
}

function folderLabel(
  path: string,
  root: MediaLibraryRoot,
  venueNames: Map<string, string>
): string {
  if (path === VENUES_MEDIA_ROOT) return "KTV Venues";
  if (path === CONTENT_MEDIA_ROOT) return "Nội dung web";
  if (path.startsWith(`${VENUES_MEDIA_ROOT}/`)) {
    const slug = path.slice(VENUES_MEDIA_ROOT.length + 1);
    return venueNames.get(slug) || slug;
  }
  if (path.startsWith(`${CONTENT_MEDIA_ROOT}/`)) {
    const slug = path.slice(CONTENT_MEDIA_ROOT.length + 1);
    const preset = CONTENT_FOLDER_PRESETS.find((p) => p.value === slug);
    return preset?.label || slug.replace(/-/g, " ");
  }
  return path;
}

function isMediaTabRoot(folder: string, root: MediaLibraryRoot): boolean {
  return folder === "" || folder === root;
}

function isMediaTabLeaf(folder: string, root: MediaLibraryRoot): boolean {
  return folder.startsWith(`${root}/`) && folder.split("/").length === 2;
}

export function MediaLibrary() {
  const { toast } = useToast();
  const [mediaTab, setMediaTab] = React.useState<MediaTab>("venues");
  const activeRoot = tabToRoot(mediaTab);
  const isVenuesTab = mediaTab === "venues";
  const [currentFolder, setCurrentFolder] = React.useState("");
  const [venueFolders, setVenueFolders] = React.useState<MediaFolder[]>([]);
  const [files, setFiles] = React.useState<MediaFile[]>([]);
  const [venues, setVenues] = React.useState<VenueOption[]>([]);
  const [venueNames, setVenueNames] = React.useState<Map<string, string>>(new Map());
  const [isLoading, setIsLoading] = React.useState(true);
  const [isUploading, setIsUploading] = React.useState(false);
  const [isCreatingFolder, setIsCreatingFolder] = React.useState(false);
  const [createDialogOpen, setCreateDialogOpen] = React.useState(false);
  const [selectedVenueId, setSelectedVenueId] = React.useState("");
  const [selectedContentPreset, setSelectedContentPreset] = React.useState("");
  const [folderName, setFolderName] = React.useState("");
  const [customSlug, setCustomSlug] = React.useState("");
  const [editDialogOpen, setEditDialogOpen] = React.useState(false);
  const [editFolderPath, setEditFolderPath] = React.useState("");
  const [editNewSlug, setEditNewSlug] = React.useState("");
  const [isRenamingFolder, setIsRenamingFolder] = React.useState(false);
  const [deleteFolderPath, setDeleteFolderPath] = React.useState<string | null>(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = React.useState(false);
  const [isDeletingFolder, setIsDeletingFolder] = React.useState(false);
  const [isImporting, setIsImporting] = React.useState(false);
  const [importProgress, setImportProgress] = React.useState("");
  const [folderSearch, setFolderSearch] = React.useState("");
  const [debouncedFolderSearch, setDebouncedFolderSearch] = React.useState("");
  const [folderPage, setFolderPage] = React.useState(1);
  const [filePage, setFilePage] = React.useState(1);
  const [folderTotal, setFolderTotal] = React.useState(0);
  const [folderTotalPages, setFolderTotalPages] = React.useState(1);
  const [fileTotal, setFileTotal] = React.useState(0);
  const [fileTotalPages, setFileTotalPages] = React.useState(1);
  const inputRef = React.useRef<HTMLInputElement>(null);

  const fetchVenues = React.useCallback(async () => {
    try {
      const res = await fetch("/api/admin/venues?page=1&limit=500&search=");
      if (!res.ok) return;
      const data = await res.json();
      const list: VenueOption[] = (data.data || []).map((v: { id: string; name: string; slug?: string }) => ({
        id: String(v.id),
        name: v.name,
        slug: sanitizeMediaSlug(v.slug || generateSlug(v.name)),
      }));
      setVenues(list);
      setVenueNames(new Map(list.map((v) => [v.slug, v.name])));
    } catch {
      /* optional */
    }
  }, []);

  const fetchMedia = React.useCallback(async () => {
    setIsLoading(true);
    try {
      if (isMediaTabRoot(currentFolder, activeRoot)) {
        const params = new URLSearchParams({
          folder: activeRoot,
          page: String(folderPage),
          limit: String(FOLDERS_PER_PAGE),
        });
        if (debouncedFolderSearch) params.set("search", debouncedFolderSearch);

        const res = await fetch(`/api/admin/media?${params}`);
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Failed to load");
        setVenueFolders(data.folders || []);
        setFolderTotal(data.total ?? 0);
        setFolderTotalPages(data.totalPages ?? 1);
        setFiles([]);
        setFileTotal(0);
        setFileTotalPages(1);
        return;
      }

      if (isMediaTabLeaf(currentFolder, activeRoot)) {
        const params = new URLSearchParams({
          folder: currentFolder,
          page: String(filePage),
          limit: String(FILES_PER_PAGE),
        });

        const res = await fetch(`/api/admin/media?${params}`);
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Failed to load");
        setVenueFolders([]);
        setFiles(data.files || []);
        setFileTotal(data.total ?? 0);
        setFileTotalPages(data.totalPages ?? 1);
        return;
      }

      setVenueFolders([]);
      setFiles([]);
      setFolderTotal(0);
      setFolderTotalPages(1);
      setFileTotal(0);
      setFileTotalPages(1);
    } catch (e: unknown) {
      toast({
        title: "Error",
        description: e instanceof Error ? e.message : "Failed to load",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  }, [currentFolder, activeRoot, folderPage, filePage, debouncedFolderSearch, toast]);

  React.useEffect(() => {
    setCurrentFolder("");
    setFolderPage(1);
    setFilePage(1);
    setFolderSearch("");
  }, [mediaTab]);

  React.useEffect(() => {
    fetchVenues();
  }, [fetchVenues]);

  React.useEffect(() => {
    const timer = setTimeout(() => setDebouncedFolderSearch(folderSearch.trim()), 300);
    return () => clearTimeout(timer);
  }, [folderSearch]);

  React.useEffect(() => {
    setFolderPage(1);
  }, [debouncedFolderSearch]);

  React.useEffect(() => {
    setFilePage(1);
  }, [currentFolder]);

  React.useEffect(() => {
    fetchMedia();
  }, [fetchMedia]);

  const clearModalLocks = React.useCallback(() => {
    document.body.style.removeProperty("pointer-events");
    document.body.style.removeProperty("overflow");
    document.body.style.removeProperty("padding-right");
    document.body.removeAttribute("data-scroll-locked");
  }, []);

  React.useEffect(() => {
    if (!deleteDialogOpen && !editDialogOpen && !createDialogOpen) {
      clearModalLocks();
    }
  }, [deleteDialogOpen, editDialogOpen, createDialogOpen, clearModalLocks]);

  const breadcrumbs = React.useMemo(() => {
    if (isMediaTabRoot(currentFolder, activeRoot)) {
      return [{ label: mediaTab === "venues" ? "KTV Venues" : "Nội dung web", path: "" }];
    }
    const parts = currentFolder.split("/");
    const crumbs: Array<{ label: string; path: string }> = [
      { label: mediaTab === "venues" ? "KTV Venues" : "Nội dung web", path: "" },
    ];
    let acc = "";
    for (const part of parts) {
      acc = acc ? `${acc}/${part}` : part;
      crumbs.push({ label: folderLabel(acc, activeRoot, venueNames), path: acc });
    }
    return crumbs;
  }, [currentFolder, activeRoot, venueNames, mediaTab]);

  const canUpload = isMediaTabLeaf(currentFolder, activeRoot);
  const showCreateFolder = isMediaTabRoot(currentFolder, activeRoot);

  const resolveNewSlug = (): string => {
    if (customSlug.trim()) return sanitizeMediaSlug(customSlug);
    if (folderName.trim()) return sanitizeMediaSlug(generateSlug(folderName));
    if (isVenuesTab) {
      const venue = venues.find((v) => v.id === selectedVenueId);
      return venue?.slug || "";
    }
    return selectedContentPreset || "";
  };

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const fileList = e.target.files;
    if (!fileList?.length || !canUpload) return;

    setIsUploading(true);
    try {
      for (const file of Array.from(fileList)) {
        const formData = new FormData();
        formData.append("file", file);
        formData.append("folder", currentFolder);

        const res = await fetch("/api/admin/media/upload", { method: "POST", body: formData });
        const result = await res.json();
        if (!res.ok) throw new Error(result.error || "Upload failed");
      }

      toast({
        title: "Uploaded",
        description: `${fileList.length} ảnh đã thêm vào ${folderLabel(currentFolder, activeRoot, venueNames)}`,
      });
      fetchMedia();
    } catch (e: unknown) {
      toast({
        title: "Error",
        description: e instanceof Error ? e.message : "Upload failed",
        variant: "destructive",
      });
    } finally {
      setIsUploading(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  };

  const handleCreateFolder = async () => {
    const slug = resolveNewSlug();
    if (!slug) {
      toast({ title: "Nhập tên hoặc slug thư mục", variant: "destructive" });
      return;
    }

    setIsCreatingFolder(true);
    try {
      const res = await fetch("/api/admin/media/folders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ media_root: activeRoot, folder_slug: slug }),
      });
      const result = await res.json();
      if (!res.ok) throw new Error(result.error || result.details || "Failed to create folder");

      toast({
        title: result.created ? "Đã tạo thư mục" : "Thư mục đã tồn tại",
        description: `${activeRoot}/${slug}${isVenuesTab ? " — dùng slug này khi tạo venue" : ""}`,
      });
      setCreateDialogOpen(false);
      setSelectedVenueId("");
      setSelectedContentPreset("");
      setFolderName("");
      setCustomSlug("");
      setCurrentFolder(`${activeRoot}/${slug}`);
    } catch (e: unknown) {
      toast({
        title: "Error",
        description: e instanceof Error ? e.message : "Failed to create folder",
        variant: "destructive",
      });
    } finally {
      setIsCreatingFolder(false);
    }
  };

  const handleDelete = async (path: string) => {
    if (!confirm("Delete this file?")) return;
    try {
      const res = await fetch(`/api/admin/media?path=${encodeURIComponent(path)}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Delete failed");
      toast({ title: "Deleted" });
      fetchMedia();
    } catch (e: unknown) {
      toast({
        title: "Error",
        description: e instanceof Error ? e.message : "Delete failed",
        variant: "destructive",
      });
    }
  };

  const copyUrl = (url: string) => {
    navigator.clipboard.writeText(url);
    toast({ title: "Copied", description: "URL copied to clipboard" });
  };

  const openEditFolder = (path: string) => {
    setEditFolderPath(path);
    setEditNewSlug(folderSlug(path));
    setEditDialogOpen(true);
  };

  const handleRenameFolder = async () => {
    const newSlug = sanitizeMediaSlug(editNewSlug);
    if (!newSlug) {
      toast({ title: "Slug không hợp lệ", variant: "destructive" });
      return;
    }

    setIsRenamingFolder(true);
    try {
      const res = await fetch("/api/admin/media/folders", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ path: editFolderPath, new_slug: newSlug }),
      });
      const result = await res.json();
      if (!res.ok) throw new Error(result.error || result.details || "Rename failed");

      toast({
        title: "Đã đổi tên thư mục",
        description: `${editFolderPath} → ${activeRoot}/${newSlug}`,
      });
      setEditDialogOpen(false);
      const wasInside = currentFolder === editFolderPath;
      if (wasInside) {
        setCurrentFolder(`${activeRoot}/${newSlug}`);
      } else {
        await fetchMedia();
      }
    } catch (e: unknown) {
      toast({
        title: "Error",
        description: e instanceof Error ? e.message : "Rename failed",
        variant: "destructive",
      });
    } finally {
      setIsRenamingFolder(false);
    }
  };

  const openDeleteFolder = (path: string) => {
    setDeleteFolderPath(path);
    setDeleteDialogOpen(true);
  };

  const handleDeleteDialogChange = (open: boolean) => {
    if (!open && isDeletingFolder) return;
    setDeleteDialogOpen(open);
    if (!open) {
      setDeleteFolderPath(null);
      requestAnimationFrame(() => clearModalLocks());
    }
  };

  const handleDeleteFolder = async () => {
    if (!deleteFolderPath) return;

    setIsDeletingFolder(true);
    try {
      const res = await fetch(
        `/api/admin/media/folders?path=${encodeURIComponent(deleteFolderPath)}`,
        { method: "DELETE" }
      );
      const result = await res.json();
      if (!res.ok) throw new Error(result.error || result.details || "Delete failed");

      toast({
        title: "Đã xóa thư mục",
        description: deleteFolderPath,
      });
      const wasInside = currentFolder === deleteFolderPath;
      setDeleteDialogOpen(false);
      setDeleteFolderPath(null);
      clearModalLocks();
      if (wasInside) setCurrentFolder("");
      await fetchMedia();
    } catch (e: unknown) {
      toast({
        title: "Error",
        description: e instanceof Error ? e.message : "Delete failed",
        variant: "destructive",
      });
    } finally {
      setIsDeletingFolder(false);
    }
  };

  const handleImportFromData = async () => {
    if (!confirm(
      "Import toàn bộ ảnh venue từ data.ts?\n\n• Tải main + gallery lên Storage\n• Tạo folder venues/{slug}\n• Bỏ qua folder đã có\n• Cập nhật URL venue trong DB\n\nQuá trình có thể mất vài phút."
    )) {
      return;
    }

    setIsImporting(true);
    let offset = 0;
    let totalImported = 0;
    let totalSkipped = 0;
    let totalImages = 0;
    let totalDbUpdated = 0;

    try {
      while (true) {
        setImportProgress(`Đang xử lý từ venue #${offset + 1}...`);

        const res = await fetch("/api/admin/media/import-from-data", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ offset, limit: 5 }),
        });
        const result = await res.json();
        if (!res.ok) throw new Error(result.error || "Import failed");

        totalImported += result.imported || 0;
        totalSkipped += result.skipped || 0;
        totalImages += result.imagesUploaded || 0;
        totalDbUpdated += result.dbUpdated || 0;

        setImportProgress(
          `${result.nextOffset ?? result.total}/${result.total} venues — ` +
            `${totalImported} imported, ${totalSkipped} skipped`
        );

        if (result.done) break;
        offset = result.nextOffset ?? offset + result.processed;
      }

      toast({
        title: "Import hoàn tất",
        description: `${totalImported} thư mục, ${totalImages} ảnh, ${totalDbUpdated} venue DB cập nhật`,
      });
      fetchMedia();
      fetchVenues();
    } catch (e: unknown) {
      toast({
        title: "Import lỗi",
        description: e instanceof Error ? e.message : "Import failed",
        variant: "destructive",
      });
    } finally {
      setIsImporting(false);
      setImportProgress("");
    }
  };

  const openFolder = (path: string) => {
    setCurrentFolder(path);
    if (path === "" || path === activeRoot) {
      setFolderSearch("");
      setFolderPage(1);
    }
  };

  const renderPagination = (
    page: number,
    totalPages: number,
    onPageChange: (next: number) => void
  ) => {
    if (totalPages <= 1) return null;

    return (
      <div className="flex justify-end pt-4">
        <Pagination>
          <PaginationContent>
            <PaginationItem>
              <PaginationPrevious
                href="#"
                onClick={(e) => {
                  e.preventDefault();
                  onPageChange(Math.max(1, page - 1));
                }}
                className={page === 1 ? "pointer-events-none opacity-50" : "cursor-pointer"}
              />
            </PaginationItem>
            {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
              <PaginationItem key={p}>
                <PaginationLink
                  href="#"
                  onClick={(e) => {
                    e.preventDefault();
                    onPageChange(p);
                  }}
                  isActive={page === p}
                  className="cursor-pointer"
                >
                  {p}
                </PaginationLink>
              </PaginationItem>
            ))}
            <PaginationItem>
              <PaginationNext
                href="#"
                onClick={(e) => {
                  e.preventDefault();
                  onPageChange(Math.min(totalPages, page + 1));
                }}
                className={page === totalPages ? "pointer-events-none opacity-50" : "cursor-pointer"}
              />
            </PaginationItem>
          </PaginationContent>
        </Pagination>
      </div>
    );
  };

  const folderSlug = (path: string) => path.split("/").filter(Boolean).slice(-1)[0] ?? "";

  const renderFolderActions = (path: string) => (
    <DropdownMenu key={path}>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          className="h-7 w-7 shrink-0"
          onClick={(e) => e.stopPropagation()}
          onPointerDown={(e) => e.stopPropagation()}
        >
          <MoreHorizontal className="h-4 w-4" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" onClick={(e) => e.stopPropagation()}>
        <DropdownMenuItem onSelect={() => openEditFolder(path)}>
          <Pencil className="h-4 w-4 mr-2" /> Đổi tên
        </DropdownMenuItem>
        <DropdownMenuItem
          className="text-destructive focus:text-destructive"
          onSelect={() => openDeleteFolder(path)}
        >
          <Trash2 className="h-4 w-4 mr-2" /> Xóa thư mục
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );

  return (
    <Card>
      <CardHeader className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <CardTitle className="flex items-center gap-2">
            <ImageIcon className="h-5 w-5" /> Media Library
          </CardTitle>
          <CardDescription>
            {isVenuesTab
              ? "Tạo thư mục venue trước (theo slug), upload ảnh — khi tạo venue dùng cùng slug để tìm thư mục"
              : "Ảnh dùng cho blog, trang tĩnh, banner và nội dung web — lưu tại content/{slug}"}
          </CardDescription>
        </div>
        <div className="flex flex-wrap gap-2">
          {showCreateFolder && isVenuesTab && (
            <>
              <Button
                size="sm"
                variant="outline"
                disabled={isImporting}
                onClick={handleImportFromData}
              >
                {isImporting ? (
                  <Loader2 className="h-4 w-4 mr-1 animate-spin" />
                ) : (
                  <Download className="h-4 w-4 mr-1" />
                )}
                Import từ data.ts
              </Button>
            </>
          )}
          {showCreateFolder && (
            <Dialog open={createDialogOpen} onOpenChange={setCreateDialogOpen}>
              <DialogTrigger asChild>
                <Button size="sm" variant="outline">
                  <FolderPlus className="h-4 w-4 mr-1" />
                  {isVenuesTab ? "Tạo thư mục venue" : "Tạo thư mục nội dung"}
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>
                    {isVenuesTab ? "Tạo thư mục venue" : "Tạo thư mục nội dung web"}
                  </DialogTitle>
                  <DialogDescription>
                    {isVenuesTab ? (
                      <>
                        Tạo trước khi có venue trong DB. Slug thư mục phải khớp với slug venue sau này (
                        <code>venues/{"{slug}"}</code>).
                      </>
                    ) : (
                      <>
                        Nhóm ảnh theo mục đích sử dụng trên web (
                        <code>content/{"{slug}"}</code>) — blog, banner, trang landing, v.v.
                      </>
                    )}
                  </DialogDescription>
                </DialogHeader>
                <div className="space-y-4 py-2">
                  <div className="space-y-2">
                    <Label>{isVenuesTab ? "Tên venue (tự sinh slug)" : "Tên thư mục (tự sinh slug)"}</Label>
                    <Input
                      value={folderName}
                      onChange={(e) => setFolderName(e.target.value)}
                      placeholder={isVenuesTab ? "Royal KTV Singapore" : "Homepage Hero Banner"}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Hoặc slug thư mục</Label>
                    <Input
                      value={customSlug}
                      onChange={(e) => setCustomSlug(e.target.value)}
                      placeholder={isVenuesTab ? "royal-ktv-singapore" : "homepage-hero"}
                    />
                  </div>
                  {isVenuesTab ? (
                    <div className="space-y-2">
                      <Label>Hoặc chọn venue có sẵn</Label>
                      <Select value={selectedVenueId} onValueChange={setSelectedVenueId}>
                        <SelectTrigger>
                          <SelectValue placeholder="Chọn venue..." />
                        </SelectTrigger>
                        <SelectContent className="max-h-72">
                          {venues.map((v) => (
                            <SelectItem key={v.id} value={v.id}>
                              {v.name} ({v.slug})
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  ) : (
                    <div className="space-y-2">
                      <Label>Hoặc chọn nhóm có sẵn</Label>
                      <Select value={selectedContentPreset} onValueChange={setSelectedContentPreset}>
                        <SelectTrigger>
                          <SelectValue placeholder="Chọn nhóm..." />
                        </SelectTrigger>
                        <SelectContent>
                          {CONTENT_FOLDER_PRESETS.map((p) => (
                            <SelectItem key={p.value} value={p.value}>
                              {p.label} ({p.value})
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  )}
                  {(folderName || customSlug) && (
                    <p className="text-xs text-muted-foreground">
                      Slug dự kiến:{" "}
                      <code>
                        {customSlug.trim()
                          ? sanitizeMediaSlug(customSlug)
                          : sanitizeMediaSlug(generateSlug(folderName))}
                      </code>
                    </p>
                  )}
                </div>
                <DialogFooter>
                  <Button onClick={handleCreateFolder} disabled={isCreatingFolder}>
                    {isCreatingFolder ? <Loader2 className="h-4 w-4 animate-spin" /> : "Tạo thư mục"}
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          )}
          <input
            ref={inputRef}
            type="file"
            accept="image/*"
            multiple
            className="hidden"
            onChange={handleUpload}
          />
          <Button
            size="sm"
            disabled={isUploading || !canUpload}
            onClick={() => inputRef.current?.click()}
            title={canUpload ? "Upload vào thư mục hiện tại" : "Mở một thư mục để upload"}
          >
            {isUploading ? (
              <Loader2 className="h-4 w-4 mr-1 animate-spin" />
            ) : (
              <Upload className="h-4 w-4 mr-1" />
            )}
            Upload
          </Button>
        </div>
      </CardHeader>

      <CardContent className="space-y-6">
        <Tabs
          value={mediaTab}
          onValueChange={(value) => setMediaTab(value as MediaTab)}
        >
          <TabsList>
            <TabsTrigger value="venues">KTV Venues</TabsTrigger>
            <TabsTrigger value="content">Nội dung web</TabsTrigger>
          </TabsList>
        </Tabs>

        {importProgress && isVenuesTab && (
          <p className="text-sm text-muted-foreground bg-muted/50 rounded-md px-3 py-2">
            {importProgress}
          </p>
        )}
        <nav className="flex flex-wrap items-center gap-1 text-sm text-muted-foreground">
          {breadcrumbs.map((crumb, i) => (
            <React.Fragment key={crumb.path}>
              {i > 0 && <ChevronRight className="h-4 w-4 shrink-0" />}
              <button
                type="button"
                onClick={() => openFolder(crumb.path)}
                className={`inline-flex items-center gap-1 hover:text-foreground ${
                  i === breadcrumbs.length - 1 ? "font-medium text-foreground" : ""
                }`}
              >
                {i === 0 && <Home className="h-3.5 w-3.5" />}
                {crumb.label}
              </button>
            </React.Fragment>
          ))}
        </nav>

        {isLoading ? (
          <p className="text-muted-foreground py-8 text-center">Loading...</p>
        ) : (
          <>
            {isMediaTabRoot(currentFolder, activeRoot) && (
              <div>
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between mb-3">
                  <h3 className="text-sm font-medium">
                    {isVenuesTab ? "Thư mục venue" : "Thư mục nội dung"}
                    {folderTotal > 0 && (
                      <span className="ml-2 font-normal text-muted-foreground">
                        ({debouncedFolderSearch ? `${folderTotal} kết quả` : folderTotal})
                      </span>
                    )}
                  </h3>
                  {(folderTotal > 0 || debouncedFolderSearch) && (
                    <div className="relative w-full sm:max-w-xs">
                      <Search className="absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                      <Input
                        value={folderSearch}
                        onChange={(e) => setFolderSearch(e.target.value)}
                        placeholder="Tìm theo tên hoặc slug..."
                        className="pl-8 pr-8"
                      />
                      {folderSearch && (
                        <button
                          type="button"
                          onClick={() => setFolderSearch("")}
                          className="absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                          aria-label="Xóa tìm kiếm"
                        >
                          <X className="h-4 w-4" />
                        </button>
                      )}
                    </div>
                  )}
                </div>
                {folderTotal === 0 && !debouncedFolderSearch ? (
                  <p className="text-sm text-muted-foreground border border-dashed rounded-lg py-8 text-center">
                    Chưa có thư mục — bấm <strong>{isVenuesTab ? "Tạo thư mục venue" : "Tạo thư mục nội dung"}</strong> để bắt đầu
                  </p>
                ) : folderTotal === 0 ? (
                  <p className="text-sm text-muted-foreground border border-dashed rounded-lg py-8 text-center">
                    Không tìm thấy thư mục cho <strong>{debouncedFolderSearch}</strong>
                  </p>
                ) : (
                  <>
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
                    {venueFolders.map((folder) => {
                      const slug = folderSlug(folder.path);
                      return (
                        <div
                          key={folder.path}
                          role="button"
                          tabIndex={0}
                          onClick={() => openFolder(folder.path)}
                          onKeyDown={(e) => {
                            if (e.key === "Enter" || e.key === " ") openFolder(folder.path);
                          }}
                          className="flex flex-col gap-2 rounded-lg border p-3 text-left hover:bg-muted/60 transition-colors cursor-pointer"
                        >
                          <div className="flex items-start gap-2">
                            <Folder className={`h-8 w-8 shrink-0 ${isVenuesTab ? "text-amber-500" : "text-sky-500"}`} />
                            <div className="min-w-0 flex-1">
                              <p className="font-medium text-sm truncate">
                                {folderLabel(folder.path, activeRoot, venueNames)}
                              </p>
                              <p className="text-xs text-muted-foreground truncate">{slug}</p>
                            </div>
                            {renderFolderActions(folder.path)}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                  {renderPagination(folderPage, folderTotalPages, setFolderPage)}
                  </>
                )}
              </div>
            )}

            {isMediaTabLeaf(currentFolder, activeRoot) && (
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                  <h3 className="text-sm font-medium">
                    Ảnh ({fileTotal})
                    {fileTotalPages > 1 && (
                      <span className="ml-2 font-normal text-muted-foreground">
                        — trang {filePage}/{fileTotalPages}
                      </span>
                    )}
                  </h3>
                  <div className="flex gap-2">
                    <Button size="sm" variant="outline" onClick={() => openEditFolder(currentFolder)}>
                      <Pencil className="h-3.5 w-3.5 mr-1" /> Đổi tên thư mục
                    </Button>
                    <Button
                      size="sm"
                      variant="destructive"
                      onClick={() => openDeleteFolder(currentFolder)}
                    >
                      <Trash2 className="h-3.5 w-3.5 mr-1" /> Xóa thư mục
                    </Button>
                  </div>
                </div>
                <p className="text-xs text-muted-foreground mb-4">
                  Slug: <code>{folderSlug(currentFolder)}</code>
                  {isVenuesTab
                    ? " — dùng slug này khi tạo venue để tự liên kết thư mục"
                    : " — copy URL ảnh để dùng trong blog, trang web, SEO"}
                </p>
                {fileTotal === 0 ? (
                  <p className="text-muted-foreground py-8 text-center border rounded-lg border-dashed">
                    Chưa có ảnh — bấm Upload
                  </p>
                ) : (
                  <>
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
                    {files.map((file) => (
                      <div
                        key={file.path || file.name}
                        className="rounded-lg border overflow-hidden bg-muted"
                      >
                        <img
                          src={file.url}
                          alt={file.name}
                          className="aspect-square object-cover w-full"
                          loading="lazy"
                        />
                        <div className="p-2 space-y-1">
                          <p className="text-xs truncate font-medium">{file.name}</p>
                          <div className="flex gap-1">
                            <Button
                              variant="outline"
                              size="sm"
                              className="h-7 text-xs flex-1"
                              onClick={() => copyUrl(file.url)}
                            >
                              Copy URL
                            </Button>
                            <Button
                              variant="destructive"
                              size="icon"
                              className="h-7 w-7"
                              onClick={() => handleDelete(file.path || file.name)}
                            >
                              <Trash2 className="h-3 w-3" />
                            </Button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                  {renderPagination(filePage, fileTotalPages, setFilePage)}
                  </>
                )}
              </div>
            )}
          </>
        )}
      </CardContent>

      <Dialog open={editDialogOpen} onOpenChange={setEditDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Đổi tên thư mục</DialogTitle>
            <DialogDescription>
              {isVenuesTab
                ? "Đổi slug thư mục — tất cả ảnh bên trong sẽ được chuyển sang path mới. Cập nhật slug venue cho khớp."
                : "Đổi slug thư mục — tất cả ảnh bên trong sẽ được chuyển sang path mới."}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-2 py-2">
            <Label>Slug mới</Label>
            <Input
              value={editNewSlug}
              onChange={(e) => setEditNewSlug(e.target.value)}
              placeholder="royal-ktv-singapore"
            />
            <p className="text-xs text-muted-foreground">
              Hiện tại: <code>{editFolderPath}</code>
            </p>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setEditDialogOpen(false)}>
              Hủy
            </Button>
            <Button onClick={handleRenameFolder} disabled={isRenamingFolder}>
              {isRenamingFolder ? <Loader2 className="h-4 w-4 animate-spin" /> : "Lưu"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={deleteDialogOpen} onOpenChange={handleDeleteDialogChange}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Xóa thư mục?</DialogTitle>
            <DialogDescription>
              Thư mục <code>{deleteFolderPath}</code> và <strong>tất cả ảnh bên trong</strong> sẽ bị xóa vĩnh viễn.
              {isVenuesTab && " Venue trong DB không bị xóa — chỉ mất file trên storage."}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" disabled={isDeletingFolder} onClick={() => handleDeleteDialogChange(false)}>
              Hủy
            </Button>
            <Button
              variant="destructive"
              disabled={isDeletingFolder}
              onClick={() => void handleDeleteFolder()}
            >
              {isDeletingFolder ? "Đang xóa..." : "Xóa"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </Card>
  );
}
