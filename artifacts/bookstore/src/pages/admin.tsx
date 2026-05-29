import { useState } from "react";
import { Link, useLocation } from "wouter";
import {
  useGetBookStats,
  useAdminListBooks,
  useDeleteBook,
  useAdminLogout,
  getGetBookStatsQueryKey,
  getAdminListBooksQueryKey,
  getAdminMeQueryKey,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { BookForm } from "@/components/book/BookForm";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { BookOpen, Files, Loader2, Library, Edit, Trash2, LogOut, Home } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import type { Book } from "@workspace/api-client-react";

export default function Admin() {
  const [page, setPage] = useState(1);
  const limit = 10;

  const [, setLocation] = useLocation();
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const { data: stats, isLoading: statsLoading } = useGetBookStats({
    query: { queryKey: getGetBookStatsQueryKey() },
  });

  const { data: bookList, isLoading: booksLoading } = useAdminListBooks(
    { page, limit },
    { query: { queryKey: getAdminListBooksQueryKey({ page, limit }) } },
  );

  const deleteBook = useDeleteBook();
  const logoutMutation = useAdminLogout();

  const handleDelete = (id: number) => {
    deleteBook.mutate(
      { id },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getAdminListBooksQueryKey() });
          queryClient.invalidateQueries({ queryKey: getGetBookStatsQueryKey() });
          toast({ title: "سەرکەوتوو بوو", description: "کتێبەکە سڕدرایەوە" });
        },
      },
    );
  };

  const handleLogout = () => {
    logoutMutation.mutate(undefined, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getAdminMeQueryKey() });
        setLocation("/admin/login");
      },
    });
  };

  const totalPages = bookList ? Math.ceil(bookList.total / limit) : 1;

  return (
    <div className="min-h-screen flex flex-col bg-muted/20">
      {/* Admin-only header — never shown on public store */}
      <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container mx-auto flex h-16 items-center justify-between px-4">
          <div className="flex items-center gap-3">
            <BookOpen className="h-5 w-5 text-primary" />
            <span className="text-lg font-bold font-serif text-primary">کتێبخانەی کوردی</span>
            <span className="text-xs bg-primary/10 text-primary px-2 py-0.5 rounded-full font-medium">
              پانێلی بەڕێوەبردن
            </span>
          </div>
          <div className="flex items-center gap-2">
            <Link href="/">
              <Button variant="ghost" size="sm" className="gap-2 text-muted-foreground">
                <Home className="w-4 h-4" />
                کتێبخانەکە
              </Button>
            </Link>
            <Button
              variant="outline"
              size="sm"
              className="gap-2 text-destructive hover:text-destructive hover:bg-destructive/10"
              onClick={handleLogout}
              disabled={logoutMutation.isPending}
              data-testid="button-logout"
            >
              <LogOut className="w-4 h-4" />
              دەرچوون
            </Button>
          </div>
        </div>
      </header>

      <main className="flex-grow container mx-auto px-4 py-8">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-bold font-serif text-foreground">پانێلی بەڕێوەبردن</h1>
          <BookForm />
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">کۆی گشتی کتێبەکان</CardTitle>
              <Library className="w-4 h-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              {statsLoading ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <div className="text-3xl font-bold">{stats?.total ?? 0}</div>
              )}
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">کتێبی فیزیکی</CardTitle>
              <BookOpen className="w-4 h-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              {statsLoading ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <div className="text-3xl font-bold">{stats?.physical ?? 0}</div>
              )}
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">کتێبی بەخۆڕایی (PDF)</CardTitle>
              <Files className="w-4 h-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              {statsLoading ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <div className="text-3xl font-bold">{stats?.pdf ?? 0}</div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Books Table */}
        <Card>
          <CardHeader>
            <CardTitle>لیستی کتێبەکان</CardTitle>
          </CardHeader>
          <CardContent>
            {booksLoading ? (
              <div className="flex justify-center py-8 text-primary">
                <Loader2 className="w-8 h-8 animate-spin" />
              </div>
            ) : !bookList?.books.length ? (
              <div className="text-center py-8 text-muted-foreground">هیچ کتێبێک نەدۆزرایەوە</div>
            ) : (
              <div className="overflow-x-auto">
                <Table dir="rtl">
                  <TableHeader>
                    <TableRow>
                      <TableHead className="text-right">ناونیشان</TableHead>
                      <TableHead className="text-right">نووسەر</TableHead>
                      <TableHead className="text-right">جۆری کتێب</TableHead>
                      <TableHead className="text-right">کردارەکان</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {bookList.books.map((book: Book) => (
                      <TableRow key={book.id}>
                        <TableCell
                          className="font-medium max-w-[200px] truncate"
                          title={book.title}
                        >
                          {book.title}
                        </TableCell>
                        <TableCell>{book.author}</TableCell>
                        <TableCell>
                          <span
                            className={`px-2 py-1 text-xs rounded-md ${book.type === "physical" ? "bg-secondary/20 text-secondary-foreground" : "bg-primary/20 text-primary"}`}
                          >
                            {book.type === "physical" ? "کتێبی فیزیکی" : "کتێبی بەخۆڕایی"}
                          </span>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <BookForm
                              book={book}
                              trigger={
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  className="h-8 w-8 text-blue-600 hover:text-blue-700 hover:bg-blue-50"
                                  data-testid={`button-edit-${book.id}`}
                                >
                                  <Edit className="w-4 h-4" />
                                </Button>
                              }
                            />

                            <AlertDialog>
                              <AlertDialogTrigger asChild>
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  className="h-8 w-8 text-destructive hover:text-destructive hover:bg-destructive/10"
                                  data-testid={`button-delete-${book.id}`}
                                >
                                  <Trash2 className="w-4 h-4" />
                                </Button>
                              </AlertDialogTrigger>
                              <AlertDialogContent>
                                <AlertDialogHeader>
                                  <AlertDialogTitle>دڵنیایت لە سڕینەوە؟</AlertDialogTitle>
                                  <AlertDialogDescription>
                                    ئەم کردارە ناتوانرێت پێچەوانە بکرێتەوە. ئایا دەتەوێت کتێبی "
                                    {book.title}" بسڕیتەوە؟
                                  </AlertDialogDescription>
                                </AlertDialogHeader>
                                <AlertDialogFooter className="gap-2 sm:justify-start">
                                  <AlertDialogCancel>هەڵوەشاندنەوە</AlertDialogCancel>
                                  <AlertDialogAction
                                    onClick={() => handleDelete(book.id)}
                                    className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                                  >
                                    سڕینەوە
                                  </AlertDialogAction>
                                </AlertDialogFooter>
                              </AlertDialogContent>
                            </AlertDialog>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>

                {/* Pagination */}
                <div className="flex items-center justify-between mt-4 text-sm text-muted-foreground">
                  <div className="flex items-center gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setPage((p) => Math.max(1, p - 1))}
                      disabled={page <= 1}
                    >
                      پێشتر
                    </Button>
                    <span>
                      لاپەڕە {page} لە {totalPages}
                    </span>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                      disabled={page >= totalPages}
                    >
                      دواتر
                    </Button>
                  </div>
                  <div>کۆی گشتی: {bookList.total}</div>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
