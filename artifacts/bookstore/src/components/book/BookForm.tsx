import { useState, useEffect } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  useCreateBook,
  useUpdateBook,
  getAdminListBooksQueryKey,
} from "@workspace/api-client-react";
import type { Book, BookInput } from "@workspace/api-client-react";
import { useToast } from "@/hooks/use-toast";
import { Plus } from "lucide-react";

const bookSchema = z.object({
  title: z.string().min(1, "ناونیشان پێویستە"),
  author: z.string().min(1, "نووسەر پێویستە"),
  description: z.string().min(1, "وەسف پێویستە"),
  type: z.enum(["physical", "pdf"]),
  coverImage: z.string().url("بەستەری وێنە دروست نییە"),
  pdfUrl: z.string().url("بەستەری PDF دروست نییە").optional().or(z.literal("")),
});

type FormValues = z.infer<typeof bookSchema>;

interface BookFormProps {
  book?: Book;
  trigger?: React.ReactNode;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
}

export function BookForm({ book, trigger, open: externalOpen, onOpenChange }: BookFormProps) {
  const [internalOpen, setInternalOpen] = useState(false);
  const isControlled = externalOpen !== undefined;
  const open = isControlled ? externalOpen : internalOpen;
  const setOpen = isControlled ? onOpenChange! : setInternalOpen;
  
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const createBook = useCreateBook();
  const updateBook = useUpdateBook();

  const form = useForm<FormValues>({
    resolver: zodResolver(bookSchema),
    defaultValues: {
      title: "",
      author: "",
      description: "",
      type: "physical",
      coverImage: "",
      pdfUrl: "",
    },
  });

  const watchType = form.watch("type");

  useEffect(() => {
    if (open) {
      if (book) {
        form.reset({
          title: book.title,
          author: book.author,
          description: book.description,
          type: book.type,
          coverImage: book.coverImage,
          pdfUrl: book.pdfUrl || "",
        });
      } else {
        form.reset({
          title: "",
          author: "",
          description: "",
          type: "physical",
          coverImage: "",
          pdfUrl: "",
        });
      }
    }
  }, [open, book, form]);

  const onSubmit = (values: FormValues) => {
    const data: BookInput = {
      ...values,
      pdfUrl: values.type === "pdf" ? values.pdfUrl || null : null,
    };

    if (book) {
      updateBook.mutate(
        { id: book.id, data },
        {
          onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: getAdminListBooksQueryKey() });
            toast({ title: "سەرکەوتوو بوو", description: "کتێبەکە بە سەرکەوتوویی نوێکرایەوە" });
            setOpen(false);
          },
        }
      );
    } else {
      createBook.mutate(
        { data },
        {
          onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: getAdminListBooksQueryKey() });
            toast({ title: "سەرکەوتوو بوو", description: "کتێبەکە بە سەرکەوتوویی زیادکرا" });
            setOpen(false);
          },
        }
      );
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      {trigger ? (
        <DialogTrigger asChild>{trigger}</DialogTrigger>
      ) : !isControlled ? (
        <DialogTrigger asChild>
          <Button>
            <Plus className="ml-2 w-4 h-4" />
            زیادکردنی کتێب
          </Button>
        </DialogTrigger>
      ) : null}
      
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>{book ? "دەستکاریکردنی کتێب" : "زیادکردنی کتێب"}</DialogTitle>
        </DialogHeader>
        
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="title"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>ناونیشان</FormLabel>
                  <FormControl>
                    <Input placeholder="ناونیشانی کتێب..." {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            
            <FormField
              control={form.control}
              name="author"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>نووسەر</FormLabel>
                  <FormControl>
                    <Input placeholder="ناوی نووسەر..." {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="type"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>جۆری کتێب</FormLabel>
                  <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <FormControl>
                      <SelectTrigger dir="rtl">
                        <SelectValue placeholder="جۆرێک هەڵبژێرە" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent dir="rtl">
                      <SelectItem value="physical">کتێبی فیزیکی</SelectItem>
                      <SelectItem value="pdf">کتێبی بەخۆڕایی</SelectItem>
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="coverImage"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>بەستەری بەرگی کتێب</FormLabel>
                  <FormControl>
                    <Input placeholder="https://..." dir="ltr" className="text-left" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {watchType === "pdf" && (
              <FormField
                control={form.control}
                name="pdfUrl"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>بەستەری PDF</FormLabel>
                    <FormControl>
                      <Input placeholder="https://..." dir="ltr" className="text-left" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            )}

            <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>وەسف</FormLabel>
                  <FormControl>
                    <Textarea placeholder="کورتەیەک دەربارەی کتێبەکە..." className="resize-none" rows={4} {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="flex justify-end gap-3 pt-4">
              <Button type="button" variant="outline" onClick={() => setOpen(false)}>
                هەڵوەشاندنەوە
              </Button>
              <Button type="submit" disabled={createBook.isPending || updateBook.isPending}>
                {book ? "پاشەکەوتکردن" : "زیادکردنی کتێب"}
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
