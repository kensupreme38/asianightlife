"use client";

import * as React from "react";
import { Download, MoreHorizontal, PlusCircle, Search } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import type { ZodSchema } from "zod";
import { useRouter } from "next/navigation";

import { Button, buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { MarkdownDescriptionField } from "@/components/dashboard/markdown-description-field";
import { ImageUrlField } from "@/components/dashboard/image-url-field";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Pagination, PaginationContent, PaginationItem, PaginationLink, PaginationNext, PaginationPrevious } from "@/components/ui/pagination";
import { useToast } from "@/hooks/use-toast";
import { getSchema } from "@/lib/schemas";
import type { BlogPostRow, FormFieldConfig, ColumnConfig } from "@/lib/types";

interface BlogTableProps {
  initialData: BlogPostRow[];
  initialTotal: number;
}

const BLOG_CATEGORY_OPTIONS = [
  { value: "tips", label: "Tips" },
  { value: "trends", label: "Trends" },
  { value: "itinerary", label: "Itinerary" },
  { value: "culture", label: "Culture" },
] as const;

const BLOG_STATUS_OPTIONS = [
  { value: "draft", label: "Draft" },
  { value: "published", label: "Published" },
] as const;

const blogFormFields: FormFieldConfig<BlogPostRow>[] = [
  { name: "title", label: "Title", type: "text", placeholder: "Best KTV Singapore 2026" },
  { name: "slug", label: "Slug (URL path)", type: "text", placeholder: "best-ktv-singapore-2026" } as any,
  { name: "description", label: "SEO Description", type: "text", placeholder: "Short meta description for search engines" } as any,
  { name: "keywords", label: "Keywords (comma or line separated)", type: "text", placeholder: "ktv singapore, nightlife tips" } as any,
  { name: "category", label: "Category", type: "text", placeholder: "" },
  { name: "read_time", label: "Read Time", type: "text", placeholder: "12 min" } as any,
  { name: "published_at", label: "Published Date", type: "date", placeholder: "" } as any,
  { name: "author", label: "Author", type: "text", placeholder: "Asia Night Life Editorial" },
  { name: "cover_image", label: "Cover Image URL", type: "text", placeholder: "https://..." } as any,
  { name: "cover_image_alt", label: "Cover Image Alt", type: "text", placeholder: "Description of cover image" } as any,
  { name: "related_city_slug", label: "Related City Slug", type: "text", placeholder: "singapore-nightlife" } as any,
  { name: "status", label: "Status", type: "text", placeholder: "" },
  { name: "content", label: "Content (Markdown)", type: "text", placeholder: "## Heading\n\nWrite your article..." } as any,
] as any;

const blogColumns: ColumnConfig<BlogPostRow>[] = [
  { accessor: "cover_image", header: "Cover" },
  { accessor: "title", header: "Title" },
  { accessor: "category", header: "Category" },
  { accessor: "status", header: "Status" },
  { accessor: "published_at", header: "Published" },
  { accessor: "created_at", header: "Created" },
];

function BlogCoverThumb({ src, alt }: { src?: string | null; alt?: string | null }) {
  if (!src?.trim()) {
    return (
      <div className="flex h-12 w-16 items-center justify-center rounded-md border bg-muted text-[10px] text-muted-foreground">
        No image
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt || "Blog cover"}
      className="h-12 w-16 rounded-md border object-cover bg-muted"
      loading="lazy"
    />
  );
}

function normalizeStatus(status: string | undefined): "draft" | "published" {
  return status === "published" ? "published" : "draft";
}

export function BlogTable({ initialData, initialTotal }: BlogTableProps) {
  const { toast } = useToast();
  const router = useRouter();
  const [data, setData] = React.useState<BlogPostRow[]>(initialData);
  const [totalItems, setTotalItems] = React.useState(initialTotal);
  const [searchTerm, setSearchTerm] = React.useState("");
  const [debouncedSearch, setDebouncedSearch] = React.useState("");
  const [isDialogOpen, setDialogOpen] = React.useState(false);
  const [isAlertOpen, setAlertOpen] = React.useState(false);
  const [selectedItem, setSelectedItem] = React.useState<BlogPostRow | null>(null);
  const [itemToDelete, setItemToDelete] = React.useState<string | null>(null);
  const [isLoading, setIsLoading] = React.useState(false);
  const [isFetching, setIsFetching] = React.useState(false);
  const [currentPage, setCurrentPage] = React.useState(1);
  const itemsPerPage = 10;

  const formSchema = getSchema("BlogPost");
  const form = useForm<any>({
    resolver: zodResolver(formSchema as unknown as ZodSchema<any>),
  });

  const mapApiResponseToBlogPost = (apiData: any): BlogPostRow => ({
    id: String(apiData.id || ""),
    slug: apiData.slug ?? "",
    title: apiData.title,
    description: apiData.description ?? "",
    keywords: Array.isArray(apiData.keywords) ? apiData.keywords : [],
    category: apiData.category ?? "tips",
    read_time: apiData.read_time,
    published_at: apiData.published_at,
    cover_image: apiData.cover_image,
    cover_image_alt: apiData.cover_image_alt,
    author: apiData.author,
    content: apiData.content ?? "",
    related_city_slug: apiData.related_city_slug,
    status: apiData.status,
    created_at: apiData.created_at,
    updated_at: apiData.updated_at,
  });

  const fetchData = React.useCallback(async (page: number, search: string) => {
    setIsFetching(true);
    try {
      const response = await fetch(`/api/admin/blog?page=${page}&limit=${itemsPerPage}&search=${encodeURIComponent(search)}`);
      if (!response.ok) throw new Error("Failed to fetch blog posts");
      const result = await response.json();
      setData((result.data || []).map(mapApiResponseToBlogPost));
      setTotalItems(result.total || 0);
    } catch (error: any) {
      toast({ title: "Error", description: error.message || "Failed to fetch blog posts", variant: "destructive" });
    } finally {
      setIsFetching(false);
    }
  }, [itemsPerPage, toast]);

  React.useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(searchTerm), 500);
    return () => clearTimeout(timer);
  }, [searchTerm]);

  React.useEffect(() => {
    fetchData(currentPage, debouncedSearch);
  }, [currentPage, debouncedSearch, fetchData]);

  React.useEffect(() => {
    setCurrentPage(1);
  }, [debouncedSearch]);

  const handleAddNew = () => {
    setSelectedItem(null);
    form.reset({
      title: "",
      slug: "",
      description: "",
      keywords: "",
      category: "tips",
      read_time: "5 min",
      published_at: new Date().toISOString().split("T")[0],
      author: "Asia Night Life Editorial",
      cover_image: "",
      cover_image_alt: "",
      related_city_slug: "",
      status: "draft",
      content: "",
    });
    setDialogOpen(true);
  };

  const onSubmit = async (values: any) => {
    const isEditing = !!selectedItem;
    setIsLoading(true);
    try {
      const url = isEditing ? `/api/admin/blog/${selectedItem.id}` : "/api/admin/blog";
      const method = isEditing ? "PUT" : "POST";
      const response = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });
      if (!response.ok) {
        const err = await response.json();
        throw new Error(err.error || "Request failed");
      }
      toast({
        title: isEditing ? "Blog Updated" : "Blog Created",
        description: isEditing ? "Blog post updated successfully." : "Blog post created successfully.",
      });
      setDialogOpen(false);
      setSelectedItem(null);
      fetchData(currentPage, debouncedSearch);
      router.refresh();
    } catch (error: any) {
      toast({ title: "Error", description: error.message || "Save failed", variant: "destructive" });
    } finally {
      setIsLoading(false);
    }
  };

  const importFromBlogFile = async () => {
    setIsLoading(true);
    try {
      const response = await fetch("/api/admin/blog/import", { method: "POST" });
      const result = await response.json();
      if (!response.ok) {
        throw new Error(result.details ? `${result.error}: ${result.details}` : result.error || "Import failed");
      }
      toast({
        title: "Import completed",
        description: `Imported ${result.imported || 0} posts from blog.ts`,
      });
      setCurrentPage(1);
      fetchData(1, debouncedSearch);
      router.refresh();
    } catch (error: any) {
      toast({ title: "Error", description: error.message || "Import failed", variant: "destructive" });
    } finally {
      setIsLoading(false);
    }
  };

  const confirmDelete = async () => {
    if (!itemToDelete) return;
    setIsLoading(true);
    try {
      const response = await fetch(`/api/admin/blog/${itemToDelete}`, { method: "DELETE" });
      if (!response.ok) {
        const err = await response.json();
        throw new Error(err.error || "Delete failed");
      }
      toast({ title: "Blog Deleted", description: "Blog post deleted successfully." });
      fetchData(currentPage, debouncedSearch);
      router.refresh();
    } catch (error: any) {
      toast({ title: "Error", description: error.message || "Delete failed", variant: "destructive" });
    } finally {
      setItemToDelete(null);
      setAlertOpen(false);
      setIsLoading(false);
    }
  };

  const totalPages = Math.ceil(totalItems / itemsPerPage);

  return (
    <Card>
      <CardHeader>
        <CardTitle>Blog Management</CardTitle>
        <CardDescription>Create and publish blog posts on the client website.</CardDescription>
        <div className="flex items-center justify-between gap-2 pt-4">
          <div className="relative flex-1">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              type="search"
              placeholder="Search blog posts..."
              className="w-full rounded-lg bg-card pl-8 md:w-[200px] lg:w-[320px]"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <div className="flex items-center gap-2">
            <Button size="sm" variant="outline" className="h-8 gap-1" onClick={importFromBlogFile} disabled={isLoading}>
              <Download className="h-3.5 w-3.5" />
              <span className="sr-only sm:not-sr-only sm:whitespace-nowrap">
                {isLoading ? "Importing..." : "Import from blog.ts"}
              </span>
            </Button>
            <Dialog open={isDialogOpen} onOpenChange={setDialogOpen}>
              <DialogTrigger asChild>
                <Button size="sm" className="h-8 gap-1" onClick={handleAddNew}>
                  <PlusCircle className="h-3.5 w-3.5" />
                  <span className="sr-only sm:not-sr-only sm:whitespace-nowrap">Add Blog</span>
                </Button>
              </DialogTrigger>
              <DialogContent className="w-[95vw] max-w-[95vw] sm:max-w-4xl max-h-[80vh] overflow-y-auto">
                <DialogHeader>
                  <DialogTitle>{selectedItem ? "Edit Blog Post" : "Add Blog Post"}</DialogTitle>
                  <DialogDescription>Write markdown content and publish to the client site.</DialogDescription>
                </DialogHeader>
                <Form {...form}>
                  <form onSubmit={form.handleSubmit(onSubmit)} className="grid grid-cols-1 gap-4 py-4 md:grid-cols-2">
                    {blogFormFields.map((field) => (
                      <FormField
                        key={String(field.name)}
                        control={form.control}
                        name={field.name as any}
                        render={({ field: formField }) => (
                          <FormItem
                            className={
                              field.name === "content" || field.name === "description" || field.name === "keywords"
                                ? "md:col-span-2"
                                : ""
                            }
                          >
                            <FormLabel>{field.label}</FormLabel>
                            <FormControl>
                              {field.name === "status" ? (
                                <Select
                                  value={normalizeStatus(formField.value)}
                                  onValueChange={formField.onChange}
                                >
                                  <SelectTrigger id={formField.name}>
                                    <SelectValue placeholder="Select status" />
                                  </SelectTrigger>
                                  <SelectContent>
                                    {BLOG_STATUS_OPTIONS.map((opt) => (
                                      <SelectItem key={opt.value} value={opt.value}>
                                        {opt.label}
                                      </SelectItem>
                                    ))}
                                  </SelectContent>
                                </Select>
                              ) : field.name === "category" ? (
                                <Select value={formField.value || "tips"} onValueChange={formField.onChange}>
                                  <SelectTrigger>
                                    <SelectValue placeholder="Select category" />
                                  </SelectTrigger>
                                  <SelectContent>
                                    {BLOG_CATEGORY_OPTIONS.map((opt) => (
                                      <SelectItem key={opt.value} value={opt.value}>
                                        {opt.label}
                                      </SelectItem>
                                    ))}
                                  </SelectContent>
                                </Select>
                              ) : field.name === "cover_image" ? (
                                <ImageUrlField
                                  value={formField.value || ""}
                                  onChange={formField.onChange}
                                  folder="blog"
                                />
                              ) : field.name === "content" ? (
                                <MarkdownDescriptionField
                                  ref={formField.ref}
                                  name={formField.name}
                                  value={formField.value || ""}
                                  onValueChange={formField.onChange}
                                  onBlur={formField.onBlur}
                                  placeholder={field.placeholder}
                                  rows={12}
                                />
                              ) : field.name === "description" || field.name === "keywords" ? (
                                <Textarea
                                  value={formField.value || ""}
                                  onChange={formField.onChange}
                                  placeholder={field.placeholder}
                                  rows={field.name === "keywords" ? 3 : 2}
                                />
                              ) : (
                                <Input
                                  {...formField}
                                  type={field.type}
                                  placeholder={field.placeholder}
                                  value={formField.value || ""}
                                />
                              )}
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    ))}
                    <DialogFooter className="md:col-span-2">
                      <Button type="button" variant="outline" onClick={() => setDialogOpen(false)} disabled={isLoading}>Cancel</Button>
                      <Button type="submit" disabled={isLoading}>{isLoading ? "Saving..." : "Save Blog"}</Button>
                    </DialogFooter>
                  </form>
                </Form>
              </DialogContent>
            </Dialog>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              {blogColumns.map((col) => <TableHead key={String(col.accessor)}>{col.header}</TableHead>)}
              <TableHead><span className="sr-only">Actions</span></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isFetching ? (
              <TableRow><TableCell colSpan={blogColumns.length + 1} className="h-24 text-center">Loading blog posts...</TableCell></TableRow>
            ) : data.length ? (
              data.map((item) => (
                <TableRow key={item.id}>
                  <TableCell>
                    <BlogCoverThumb src={item.cover_image} alt={item.cover_image_alt || item.title} />
                  </TableCell>
                  <TableCell className="font-medium max-w-[280px] truncate">{item.title}</TableCell>
                  <TableCell className="capitalize">{item.category || "-"}</TableCell>
                  <TableCell>
                    <Badge variant={normalizeStatus(item.status) === "published" ? "default" : "secondary"}>
                      {normalizeStatus(item.status)}
                    </Badge>
                  </TableCell>
                  <TableCell>{item.published_at || "-"}</TableCell>
                  <TableCell>{item.created_at?.split("T")[0] || "-"}</TableCell>
                  <TableCell>
                    <DropdownMenu modal={false}>
                      <DropdownMenuTrigger asChild>
                        <Button aria-haspopup="true" size="icon" variant="ghost"><MoreHorizontal className="h-4 w-4" /></Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuLabel>Actions</DropdownMenuLabel>
                        <DropdownMenuItem onClick={() => {
                          setSelectedItem(item);
                          form.reset({
                            ...item,
                            slug: item.slug ?? "",
                            keywords: Array.isArray(item.keywords) ? item.keywords.join(", ") : "",
                            status: normalizeStatus(item.status),
                          });
                          setDialogOpen(true);
                        }}>Edit</DropdownMenuItem>
                        <DropdownMenuItem className="text-destructive focus:text-destructive" onClick={() => { setItemToDelete(item.id); setAlertOpen(true); }}>Delete</DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))
            ) : (
              <TableRow><TableCell colSpan={blogColumns.length + 1} className="h-24 text-center">No blog posts found.</TableCell></TableRow>
            )}
          </TableBody>
        </Table>

        {totalPages > 1 && (
          <div className="flex items-center justify-end space-x-2 py-4">
            <Pagination>
              <PaginationContent>
                <PaginationItem>
                  <PaginationPrevious
                    href="#"
                    onClick={(e) => { e.preventDefault(); setCurrentPage((prev) => Math.max(prev - 1, 1)); }}
                    className={currentPage === 1 ? "pointer-events-none opacity-50" : "cursor-pointer"}
                  />
                </PaginationItem>
                {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                  <PaginationItem key={page}>
                    <PaginationLink
                      href="#"
                      onClick={(e) => { e.preventDefault(); setCurrentPage(page); }}
                      isActive={currentPage === page}
                      className="cursor-pointer"
                    >
                      {page}
                    </PaginationLink>
                  </PaginationItem>
                ))}
                <PaginationItem>
                  <PaginationNext
                    href="#"
                    onClick={(e) => { e.preventDefault(); setCurrentPage((prev) => Math.min(prev + 1, totalPages)); }}
                    className={currentPage === totalPages ? "pointer-events-none opacity-50" : "cursor-pointer"}
                  />
                </PaginationItem>
              </PaginationContent>
            </Pagination>
          </div>
        )}
      </CardContent>

      <AlertDialog open={isAlertOpen} onOpenChange={setAlertOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete blog post?</AlertDialogTitle>
            <AlertDialogDescription>This action cannot be undone.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isLoading}>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={confirmDelete} disabled={isLoading} className={buttonVariants({ variant: "destructive" })}>
              {isLoading ? "Deleting..." : "Delete"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </Card>
  );
}
