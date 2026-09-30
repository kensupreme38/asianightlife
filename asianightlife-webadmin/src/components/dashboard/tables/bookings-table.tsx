"use client";

import * as React from "react";
import { Calendar, MoreHorizontal, Search } from "lucide-react";
import { useRouter } from "next/navigation";

import { Button, buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Pagination, PaginationContent, PaginationItem, PaginationLink, PaginationNext, PaginationPrevious } from "@/components/ui/pagination";
import { useToast } from "@/hooks/use-toast";
import type { Booking } from "@/lib/types";

interface BookingsTableProps {
  initialData: Booking[];
  initialTotal: number;
}

const STATUS_OPTIONS = [
  { value: "pending", label: "Pending" },
  { value: "confirmed", label: "Confirmed" },
  { value: "cancelled", label: "Cancelled" },
  { value: "completed", label: "Completed" },
];

export function BookingsTable({ initialData, initialTotal }: BookingsTableProps) {
  const { toast } = useToast();
  const router = useRouter();
  const [data, setData] = React.useState(initialData);
  const [totalItems, setTotalItems] = React.useState(initialTotal);
  const [searchTerm, setSearchTerm] = React.useState("");
  const [debouncedSearch, setDebouncedSearch] = React.useState("");
  const [statusFilter, setStatusFilter] = React.useState("");
  const [selectedItem, setSelectedItem] = React.useState<Booking | null>(null);
  const [editStatus, setEditStatus] = React.useState("");
  const [editNotes, setEditNotes] = React.useState("");
  const [isDialogOpen, setDialogOpen] = React.useState(false);
  const [isAlertOpen, setAlertOpen] = React.useState(false);
  const [itemToDelete, setItemToDelete] = React.useState<string | null>(null);
  const [isLoading, setIsLoading] = React.useState(false);
  const [currentPage, setCurrentPage] = React.useState(1);
  const itemsPerPage = 10;

  const fetchData = React.useCallback(async (page: number, search: string, status: string) => {
    const params = new URLSearchParams({ page: String(page), limit: String(itemsPerPage), search });
    if (status) params.set("status", status);
    const res = await fetch(`/api/admin/bookings?${params}`);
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

  const openEdit = (item: Booking) => {
    setSelectedItem(item);
    setEditStatus(item.status || "pending");
    setEditNotes(item.notes || "");
    setDialogOpen(true);
  };

  const saveEdit = async () => {
    if (!selectedItem) return;
    setIsLoading(true);
    try {
      const res = await fetch(`/api/admin/bookings/${selectedItem.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: editStatus, notes: editNotes }),
      });
      if (!res.ok) throw new Error("Update failed");
      toast({ title: "Booking updated" });
      setDialogOpen(false);
      fetchData(currentPage, debouncedSearch, statusFilter);
      router.refresh();
    } catch (e: unknown) {
      toast({ title: "Error", description: e instanceof Error ? e.message : "Update failed", variant: "destructive" });
    } finally {
      setIsLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!itemToDelete) return;
    setIsLoading(true);
    try {
      const res = await fetch(`/api/admin/bookings/${itemToDelete}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Delete failed");
      toast({ title: "Booking deleted" });
      setAlertOpen(false);
      fetchData(currentPage, debouncedSearch, statusFilter);
    } catch (e: unknown) {
      toast({ title: "Error", description: e instanceof Error ? e.message : "Delete failed", variant: "destructive" });
    } finally {
      setIsLoading(false);
      setItemToDelete(null);
    }
  };

  const statusVariant = (s: string) => {
    if (s === "confirmed" || s === "completed") return "default";
    if (s === "cancelled") return "destructive";
    return "secondary";
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2"><Calendar className="h-5 w-5" /> Bookings</CardTitle>
        <CardDescription>Booking requests submitted from the web client</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="flex gap-2 mb-4">
          <div className="relative flex-1">
            <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input placeholder="Search name, venue, city..." className="pl-8" value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} />
          </div>
          <Select value={statusFilter || "all"} onValueChange={(v) => setStatusFilter(v === "all" ? "" : v)}>
            <SelectTrigger className="w-[140px]"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All status</SelectItem>
              {STATUS_OPTIONS.map((o) => <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>City / Venue</TableHead>
              <TableHead>Date & Time</TableHead>
              <TableHead>Pax</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Submitted</TableHead>
              <TableHead className="w-[50px]" />
            </TableRow>
          </TableHeader>
          <TableBody>
            {data.length === 0 ? (
              <TableRow><TableCell colSpan={6} className="text-center text-muted-foreground">No bookings yet</TableCell></TableRow>
            ) : data.map((item) => (
              <TableRow key={item.id}>
                <TableCell>
                  <div className="font-medium">{item.venue_name || "—"}</div>
                  <div className="text-xs text-muted-foreground">{item.city_name}</div>
                </TableCell>
                <TableCell>{item.booking_date || "—"} {item.booking_time}</TableCell>
                <TableCell>{item.pax ?? "—"}</TableCell>
                <TableCell><Badge variant={statusVariant(item.status)}>{item.status}</Badge></TableCell>
                <TableCell className="text-xs text-muted-foreground">{item.created_at ? new Date(item.created_at).toLocaleString() : "—"}</TableCell>
                <TableCell>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild><Button variant="ghost" size="icon"><MoreHorizontal className="h-4 w-4" /></Button></DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuLabel>Actions</DropdownMenuLabel>
                      <DropdownMenuItem onClick={() => openEdit(item)}>Update status</DropdownMenuItem>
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
      <Dialog open={isDialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>Update Booking</DialogTitle></DialogHeader>
          {selectedItem && (
            <div className="space-y-4 text-sm">
              <p><strong>Venue:</strong> {selectedItem.venue_name}</p>
              <p><strong>Date:</strong> {selectedItem.booking_date} {selectedItem.booking_time}</p>
              <div>
                <label className="text-sm font-medium">Status</label>
                <Select value={editStatus} onValueChange={setEditStatus}>
                  <SelectTrigger className="mt-1"><SelectValue /></SelectTrigger>
                  <SelectContent>{STATUS_OPTIONS.map((o) => <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <div>
                <label className="text-sm font-medium">Notes</label>
                <Textarea className="mt-1" rows={3} value={editNotes} onChange={(e) => setEditNotes(e.target.value)} />
              </div>
            </div>
          )}
          <DialogFooter><Button onClick={saveEdit} disabled={isLoading}>Save</Button></DialogFooter>
        </DialogContent>
      </Dialog>
      <AlertDialog open={isAlertOpen} onOpenChange={setAlertOpen}>
        <AlertDialogContent>
          <AlertDialogHeader><AlertDialogTitle>Delete booking?</AlertDialogTitle><AlertDialogDescription>This cannot be undone.</AlertDialogDescription></AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete} className={buttonVariants({ variant: "destructive" })}>Delete</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </Card>
  );
}
