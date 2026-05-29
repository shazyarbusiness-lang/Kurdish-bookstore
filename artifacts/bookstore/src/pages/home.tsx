import { useState, useEffect } from "react";
import { useListBooks, getListBooksQueryKey } from "@workspace/api-client-react";
import { Navbar } from "@/components/layout/Navbar";
import { BookCard } from "@/components/book/BookCard";
import { Input } from "@/components/ui/input";
import { Search, Loader2, BookOpen } from "lucide-react";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { motion } from "framer-motion";

export default function Home() {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState<"all" | "physical" | "pdf">("all");
  
  const [debouncedSearch, setDebouncedSearch] = useState("");
  
  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedSearch(search);
    }, 500);
    return () => clearTimeout(handler);
  }, [search]);

  const { data: books, isLoading } = useListBooks(
    { search: debouncedSearch || undefined, category },
    { query: { queryKey: getListBooksQueryKey({ search: debouncedSearch || undefined, category }) } }
  );

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      
      {/* Hero Section */}
      <section className="bg-primary text-primary-foreground py-20 px-4 relative overflow-hidden">
        <div className="absolute inset-0 opacity-10 bg-[url('https://images.unsplash.com/photo-1481627834876-b7833e8f5570?auto=format&fit=crop&q=80')] bg-cover bg-center mix-blend-overlay"></div>
        <div className="container mx-auto relative z-10 text-center max-w-3xl">
          <motion.h1 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-4xl md:text-6xl font-bold font-serif mb-6 leading-tight"
          >
            دەروازەیەک بۆ جیهانی پەرتووکە کوردییەکان
          </motion.h1>
          <motion.p 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-lg md:text-xl text-primary-foreground/90 mb-10"
          >
            گەورەترین کۆکراوەی کتێبی کوردی بۆ خوێندنەوە و کڕین. بگەڕێ و کتێبی دڵخوازت بدۆزەرەوە.
          </motion.p>
          
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="relative max-w-xl mx-auto"
          >
            <div className="relative">
              <Search className="absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground w-5 h-5" />
              <Input
                type="text"
                placeholder="گەڕان بۆ کتێب، نووسەر..."
                className="w-full pr-4 pl-12 py-6 text-lg rounded-full bg-background text-foreground shadow-lg border-none focus-visible:ring-2 focus-visible:ring-secondary"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
          </motion.div>
        </div>
      </section>

      {/* Main Content */}
      <main className="flex-grow container mx-auto px-4 py-12">
        <div className="flex flex-col md:flex-row justify-between items-center mb-8 gap-4">
          <h2 className="text-2xl font-bold text-foreground">نوێترین کتێبەکان</h2>
          <Tabs value={category} onValueChange={(v) => setCategory(v as any)} dir="rtl">
            <TabsList className="bg-muted">
              <TabsTrigger value="all">هەموو کتێبەکان</TabsTrigger>
              <TabsTrigger value="physical">کتێبی فیزیکی</TabsTrigger>
              <TabsTrigger value="pdf">کتێبی بەخۆڕایی</TabsTrigger>
            </TabsList>
          </Tabs>
        </div>

        {isLoading ? (
          <div className="flex justify-center items-center py-20 text-primary">
            <Loader2 className="w-10 h-10 animate-spin" />
            <span className="mr-3 font-medium text-lg">چاوەڕوانبە...</span>
          </div>
        ) : !books || books.length === 0 ? (
          <div className="text-center py-20 bg-muted/30 rounded-2xl border border-dashed">
            <BookOpen className="w-16 h-16 mx-auto text-muted-foreground mb-4 opacity-50" />
            <h3 className="text-xl font-semibold text-foreground mb-2">هیچ کتێبێک نەدۆزرایەوە</h3>
            <p className="text-muted-foreground">وشەی گەڕانەکەت بگۆڕە یان بەشێکی تر هەڵبژێرە</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {books.map((book, index) => (
              <BookCard key={book.id} book={book} index={index} />
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
