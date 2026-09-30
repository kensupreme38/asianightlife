"use client";

import * as React from "react";
import { MoreHorizontal, Search, ThumbsUp, RotateCcw } from "lucide-react";

import { Button, buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { Pagination, PaginationContent, PaginationItem, PaginationLink, PaginationNext, PaginationPrevious } from "@/components/ui/pagination";
import { useToast } from "@/hooks/use-toast";
import type { DJVote } from "@/lib/types";

interface VotesTableProps {
  initialData: DJVote[];
  initialTotal: number;
}

export function VotesTable({ initialData, initialTotal }: VotesTableProps) {
  const { toast } = useToast();
  const [data, setData] = React.useState(initialData);
  const [totalItems, setTotalItems] = React.useState(initialTotal);
  const [searchTerm, setSearchTerm] = React.useState("");
  const [debouncedSearch, setDebouncedSearch] = React.useState("");
  const [itemToDelete, setItemToDelete] = React.useState<string | null>(null);
  const [resetDjId, setResetDjId] = React.useState<number | null>(null);
  const [resetAll, setResetAll] = React.useState(false);
  const [isAlertOpen, setAlertOpen] = React.useState(false);
  const [isLoading, setIsLoading] = React.useState(false);
  const [currentPage, setCurrentPage] = React.useState(1);
  const itemsPerPage = 10;

  const fetchData = React.useCallback(async (page: number, search: string) => {
    const params = new URLSearchParams({ page: String(page), limit: String(itemsPerPage), search });
    const res = await fetch(`/api/admin/votes?${params}`);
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
    fetchData(currentPage, debouncedSearch).catch((e) =>
      toast({ title: "Error", description: e.message, variant: "destructive" })
    );
  }, [currentPage, debouncedSearch, fetchData, toast]);

  React.useEffect(() => setCurrentPage(1), [debouncedSearch]);

  const totalPages = Math.max(1, Math.ceil(totalItems / itemsPerPage));

  const handleDelete = async () => {
    if (!itemToDelete) return;
    setIsLoading(true);
    try {
      const res = await fetch(`/api/admin/votes/${itemToDelete}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Delete failed");
      toast({ title: "Vote removed" });
      setAlertOpen(false);
      fetchData(currentPage, debouncedSearch);
    } catch (e: unknown) {
      toast({ title: "Error", description: e instanceof Error ? e.message : "Delete failed", variant: "destructive" });
    } finally {
      setIsLoading(false);
      setItemToDelete(null);
    }
  };

  const handleReset = async () => {
    setIsLoading(true);
    try {
      const res = await fetch("/api/admin/votes/reset", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ dj_id: resetAll ? null : resetDjId }),
      });
      const result = await res.json();
      if (!res.ok) throw new Error(result.error || "Reset failed");
      toast({ title: "Votes reset", description: result.message });
      setAlertOpen(false);
      fetchData(1, debouncedSearch);
    } catch (e: unknown) {
      toast({ title: "Error", description: e instanceof Error ? e.message : "Reset failed", variant: "destructive" });
    } finally {
      setIsLoading(false);
      setResetAll(false);
      setResetDjId(null);
    }
  };

  const confirmReset = (djId?: number) => {
    if (djId) {
      setResetDjId(djId);
      setResetAll(false);
    } else {
      setResetAll(true);
      setResetDjId(null);
    }
    setItemToDelete(null);
    setAlertOpen(true);
  };

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <div>
          <CardTitle className="flex items-center gap-2"><ThumbsUp className="h-5 w-5" /> DJ Votes</CardTitle>
          <CardDescription>View and manage user votes for DJ rankings</CardDescription>
        </div>
        <Button variant="destructive" size="sm" onClick={() => confirmReset()} disabled={isLoading}>
          <RotateCcw className="h-4 w-4 mr-1" /> Reset all votes
        </Button>
      </CardHeader>
      <CardContent>
        <div className="relative mb-4">
          <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input placeholder="Search DJ name or user ID..." className="pl-8" value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} />
        </div>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>DJ</TableHead>
              <TableHead>User ID</TableHead>
              <TableHead>Voted At</TableHead>
              <TableHead className="w-[50px]" />
            </TableRow>
          </TableHeader>
          <TableBody>
            {data.length === 0 ? (
              <TableRow><TableCell colSpan={4} className="text-center text-muted-foreground">No votes found</TableCell></TableRow>
            ) : data.map((item) => (
              <TableRow key={item.id}>
                <TableCell className="font-medium">{item.dj_name}</TableCell>
                <TableCell className="text-xs font-mono truncate max-w-[200px]">{item.user_id}</TableCell>
                <TableCell className="text-sm text-muted-foreground">{item.created_at ? new Date(item.created_at).toLocaleString() : "—"}</TableCell>
                <TableCell>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild><Button variant="ghost" size="icon"><MoreHorizontal className="h-4 w-4" /></Button></DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuLabel>Actions</DropdownMenuLabel>
                      <DropdownMenuItem className="text-destructive" onClick={() => { setItemToDelete(item.id); setResetAll(false); setResetDjId(null); setAlertOpen(true); }}>Remove vote</DropdownMenuItem>
                      <DropdownMenuItem onClick={() => confirmReset(item.dj_id)}>Reset all for this DJ</DropdownMenuItem>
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
          <AlertDialogHeader>
            <AlertDialogTitle>
              {itemToDelete ? "Remove this vote?" : resetAll ? "Reset ALL votes?" : `Reset votes for DJ #${resetDjId}?`}
            </AlertDialogTitle>
            <AlertDialogDescription>This action cannot be undone.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={itemToDelete ? handleDelete : handleReset}
              className={buttonVariants({ variant: "destructive" })}
            >
              Confirm
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </Card>
  );
}
