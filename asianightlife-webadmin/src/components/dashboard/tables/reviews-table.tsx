"use client";

import * as React from "react";
import { Download, MoreHorizontal, PlusCircle, Search, Star } from "lucide-react";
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
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Pagination, PaginationContent, PaginationItem, PaginationLink, PaginationNext, PaginationPrevious } from "@/components/ui/pagination";
import { useToast } from "@/hooks/use-toast";
import { getSchema } from "@/lib/schemas";
import type { VenueReview } from "@/lib/types";

interface ReviewsTableProps {
  initialData: VenueReview[];
  initialTotal: number;
}

const STATUS_OPTIONS = [
  { value: "published", label: "Published" },
  { value: "pending", label: "Pending" },
  { value: "hidden", label: "Hidden" },
];

const SOURCE_OPTIONS = [
  { value: "verified", label: "Verified" },
  { value: "telegram", label: "Telegram" },
  { value: "user", label: "User" },
  { value: "whatsapp", label: "WhatsApp" },
];

export function ReviewsTable({ initialData, initialTotal }: ReviewsTableProps) {
  const { toast } = useToast();
  const router = useRouter();
  const [data, setData] = React.useState(initialData);
  const [totalItems, setTotalItems] = React.useState(initialTotal);
  const [searchTerm, setSearchTerm] = React.useState("");
  const [debouncedSearch, setDebouncedSearch] = React.useState("");
  const [statusFilter, setStatusFilter] = React.useState("");
  const [isDialogOpen, setDialogOpen] = React.useState(false);
  const [isAlertOpen, setAlertOpen] = React.useState(false);
  const [selectedItem, setSelectedItem] = React.useState<VenueReview | null>(null);
  const [itemToDelete, setItemToDelete] = React.useState<string | null>(null);
  const [isLoading, setIsLoading] = React.useState(false);
  const [currentPage, setCurrentPage] = React.useState(1);
  const itemsPerPage = 10;

  const form = useForm({
    resolver: zodResolver(getSchema("VenueReview") as unknown as ZodSchema),
  });

  const fetchData = React.useCallback(async (page: number, search: string, status: string) => {
    const params = new URLSearchParams({ page: String(page), limit: String(itemsPerPage), search });
    if (status) params.set("status", status);
    const res = await fetch(`/api/admin/reviews?${params}`);
    if (!res.ok) throw new Error("Failed to fetch");
    const result = await res.json();
    setData(result.data || []);
    setTotalItems(result.total || 0);
  }, []);

  React.useEffect(() => {
    const t = setTimeout(() => setDebouncedSearch(searchTerm), 500);
    return () => clearTimeout(t);
  }, [searchTerm]);

  React.useEffect(() => {
    fetchData(currentPage, debouncedSearch, statusFilter).catch((e) =>
      toast({ title: "Error", description: e.message, variant: "destructive" })
    );
  }, [currentPage, debouncedSearch, statusFilter, fetchData, toast]);

  React.useEffect(() => setCurrentPage(1), [debouncedSearch, statusFilter]);

  const totalPages = Math.max(1, Math.ceil(totalItems / itemsPerPage));

  const handleAddNew = () => {
    setSelectedItem(null);
    form.reset({
      author: "",
      rating: 5,
      review_text: "",
      venue_slug: "",
      source: "verified",
      status: "published",
      review_date: new Date().toISOString().split("T")[0],
    });
    setDialogOpen(true);
  };

  const handleEdit = (item: VenueReview) => {
    setSelectedItem(item);
    form.reset({ ...item, venue_id: item.venue_id || "" });
    setDialogOpen(true);
  };

  const onSubmit = async (values: Record<string, unknown>) => {
    setIsLoading(true);
    try {
      const isEditing = !!selectedItem;
      const url = isEditing ? `/api/admin/reviews/${selectedItem!.id}` : "/api/admin/reviews";
      const res = await fetch(url, {
        method: isEditing ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || "Save failed");
      }
      toast({ title: isEditing ? "Review updated" : "Review created" });
      setDialogOpen(false);
      fetchData(currentPage, debouncedSearch, statusFilter);
      router.refresh();
    } catch (e: unknown) {
      toast({ title: "Error", description: e instanceof Error ? e.message : "Save failed", variant: "destructive" });
    } finally {
      setIsLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!itemToDelete) return;
    setIsLoading(true);
    try {
      const res = await fetch(`/api/admin/reviews/${itemToDelete}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Delete failed");
      toast({ title: "Review deleted" });
      setAlertOpen(false);
      fetchData(currentPage, debouncedSearch, statusFilter);
    } catch (e: unknown) {
      toast({ title: "Error", description: e instanceof Error ? e.message : "Delete failed", variant: "destructive" });
    } finally {
      setIsLoading(false);
      setItemToDelete(null);
    }
  };

  const importSamples = async () => {
    setIsLoading(true);
    try {
      const res = await fetch("/api/admin/reviews/import", { method: "POST" });
      const result = await res.json();
      if (!res.ok) throw new Error(result.error || "Import failed");
      toast({ title: "Imported", description: `${result.imported} sample reviews added` });
      fetchData(1, debouncedSearch, statusFilter);
    } catch (e: unknown) {
      toast({ title: "Error", description: e instanceof Error ? e.message : "Import failed", variant: "destructive" });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <div>
          <CardTitle className="flex items-center gap-2"><Star className="h-5 w-5" /> Venue Reviews</CardTitle>
          <CardDescription>Manage reviews shown on venue detail pages</CardDescription>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={importSamples} disabled={isLoading}>
            <Download className="h-4 w-4 mr-1" /> Import samples
          </Button>
          <Dialog open={isDialogOpen} onOpenChange={setDialogOpen}>
            <DialogTrigger asChild>
              <Button size="sm" onClick={handleAddNew}><PlusCircle className="h-4 w-4 mr-1" /> Add Review</Button>
            </DialogTrigger>
            <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
              <DialogHeader><DialogTitle>{selectedItem ? "Edit Review" : "Add Review"}</DialogTitle></DialogHeader>
              <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                  <FormField control={form.control} name="author" render={({ field }) => (
                    <FormItem><FormLabel>Author</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
                  )} />
                  <FormField control={form.control} name="venue_slug" render={({ field }) => (
                    <FormItem><FormLabel>Venue Slug (empty = global fallback)</FormLabel><FormControl><Input {...field} placeholder="royal-ktv-singapore" /></FormControl><FormMessage /></FormItem>
                  )} />
                  <FormField control={form.control} name="rating" render={({ field }) => (
                    <FormItem><FormLabel>Rating (1-5)</FormLabel><FormControl><Input type="number" min={1} max={5} {...field} /></FormControl><FormMessage /></FormItem>
                  )} />
                  <FormField control={form.control} name="review_text" render={({ field }) => (
                    <FormItem><FormLabel>Review</FormLabel><FormControl><Textarea rows={4} {...field} /></FormControl><FormMessage /></FormItem>
                  )} />
                  <FormField control={form.control} name="source" render={({ field }) => (
                    <FormItem><FormLabel>Source</FormLabel>
                      <Select onValueChange={field.onChange} value={field.value || "verified"}>
                        <FormControl><SelectTrigger><SelectValue /></SelectTrigger></FormControl>
                        <SelectContent>{SOURCE_OPTIONS.map((o) => <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>)}</SelectContent>
                      </Select><FormMessage /></FormItem>
                  )} />
                  <FormField control={form.control} name="status" render={({ field }) => (
                    <FormItem><FormLabel>Status</FormLabel>
                      <Select onValueChange={field.onChange} value={field.value || "published"}>
                        <FormControl><SelectTrigger><SelectValue /></SelectTrigger></FormControl>
                        <SelectContent>{STATUS_OPTIONS.map((o) => <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>)}</SelectContent>
                      </Select><FormMessage /></FormItem>
                  )} />
                  <FormField control={form.control} name="review_date" render={({ field }) => (
                    <FormItem><FormLabel>Review Date</FormLabel><FormControl><Input type="date" {...field} /></FormControl><FormMessage /></FormItem>
                  )} />
                  <DialogFooter>
                    <Button type="submit" disabled={isLoading}>{isLoading ? "Saving..." : "Save"}</Button>
                  </DialogFooter>
                </form>
              </Form>
            </DialogContent>
          </Dialog>
        </div>
      </CardHeader>
      <CardContent>
        <div className="flex gap-2 mb-4">
          <div className="relative flex-1">
            <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input placeholder="Search author, text, venue..." className="pl-8" value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} />
          </div>
          <Select value={statusFilter || "all"} onValueChange={(v) => setStatusFilter(v === "all" ? "" : v)}>
            <SelectTrigger className="w-[140px]"><SelectValue placeholder="Status" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All status</SelectItem>
              {STATUS_OPTIONS.map((o) => <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Author</TableHead>
              <TableHead>Venue</TableHead>
              <TableHead>Rating</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Date</TableHead>
              <TableHead className="w-[50px]" />
            </TableRow>
          </TableHeader>
          <TableBody>
            {data.length === 0 ? (
              <TableRow><TableCell colSpan={6} className="text-center text-muted-foreground">No reviews found</TableCell></TableRow>
            ) : data.map((item) => (
              <TableRow key={item.id}>
                <TableCell className="font-medium">{item.author}</TableCell>
                <TableCell>{item.venue_slug || <span className="text-muted-foreground">Global</span>}</TableCell>
                <TableCell>{item.rating} ★</TableCell>
                <TableCell><Badge variant={item.status === "published" ? "default" : "secondary"}>{item.status}</Badge></TableCell>
                <TableCell>{item.review_date || "—"}</TableCell>
                <TableCell>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild><Button variant="ghost" size="icon"><MoreHorizontal className="h-4 w-4" /></Button></DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuLabel>Actions</DropdownMenuLabel>
                      <DropdownMenuItem onClick={() => handleEdit(item)}>Edit</DropdownMenuItem>
                      <DropdownMenuItem className="text-destructive" onClick={() => { setItemToDelete(item.id); setAlertOpen(true); }}>Delete</DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
        {totalPages > 1 && (
          <Pagination className="mt-4">
            <PaginationContent>
              <PaginationItem><PaginationPrevious onClick={() => setCurrentPage((p) => Math.max(1, p - 1))} className={currentPage === 1 ? "pointer-events-none opacity-50" : "cursor-pointer"} /></PaginationItem>
              <PaginationItem><PaginationLink isActive>{currentPage}</PaginationLink></PaginationItem>
              <PaginationItem><PaginationNext onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))} className={currentPage === totalPages ? "pointer-events-none opacity-50" : "cursor-pointer"} /></PaginationItem>
            </PaginationContent>
          </Pagination>
        )}
      </CardContent>
      <AlertDialog open={isAlertOpen} onOpenChange={setAlertOpen}>
        <AlertDialogContent>
          <AlertDialogHeader><AlertDialogTitle>Delete review?</AlertDialogTitle><AlertDialogDescription>This cannot be undone.</AlertDialogDescription></AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete} className={buttonVariants({ variant: "destructive" })}>Delete</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </Card>
  );
}
