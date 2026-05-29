import { useParams, Link } from "wouter";
import { useGetBook, getGetBookQueryKey } from "@workspace/api-client-react";
import { Navbar } from "@/components/layout/Navbar";
import { Button } from "@/components/ui/button";
import { Loader2, ArrowRight, User, Calendar, BookType } from "lucide-react";
import { format } from "date-fns";
import { SiWhatsapp } from "react-icons/si";

export default function BookDetail() {
  const { id } = useParams();
  const bookId = Number(id);

  const { data: book, isLoading } = useGetBook(bookId, {
    query: {
      enabled: !!bookId,
      queryKey: getGetBookQueryKey(bookId),
    },
  });

  const handlePhysicalBuy = () => {
    if (!book) return;
    const msg = `سڵاو، دەمەوێت ئەم کتێبە بکڕم: ${book.title}`;
    const url = `https://wa.me/9647739790043?text=${encodeURIComponent(msg)}`;
    window.open(url, "_blank");
  };

  const handlePdfRead = () => {
    if (book?.pdfUrl) {
      window.open(book.pdfUrl, "_blank");
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex flex-col">
        <Navbar />
        <div className="flex-grow flex justify-center items-center text-primary">
          <Loader2 className="w-10 h-10 animate-spin" />
        </div>
      </div>
    );
  }

  if (!book) {
    return (
      <div className="min-h-screen flex flex-col">
        <Navbar />
        <div className="flex-grow flex flex-col justify-center items-center text-center p-4">
          <h2 className="text-2xl font-bold mb-4">کتێب نەدۆزرایەوە</h2>
          <Link href="/">
            <Button variant="outline">گەڕانەوە بۆ سەرەتا</Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Navbar />
      
      <main className="flex-grow container mx-auto px-4 py-8 max-w-5xl">
        <Link href="/" className="inline-flex items-center text-muted-foreground hover:text-primary mb-8 transition-colors">
          <ArrowRight className="ml-2 w-4 h-4" />
          گەڕانەوە بۆ کتێبەکان
        </Link>
        
        <div className="grid grid-cols-1 md:grid-cols-[1fr_2fr] gap-10">
          {/* Right Column: Cover */}
          <div className="space-y-6">
            <div className="rounded-xl overflow-hidden shadow-2xl border bg-muted aspect-[3/4]">
              <img 
                src={book.coverImage} 
                alt={book.title} 
                className="w-full h-full object-cover"
              />
            </div>
            
            <div className="hidden md:block">
              {book.type === 'physical' ? (
                <Button 
                  onClick={handlePhysicalBuy}
                  size="lg"
                  className="w-full bg-[#25D366] hover:bg-[#20bd5a] text-white text-lg h-14"
                >
                  <SiWhatsapp className="w-5 h-5 ml-2" />
                  کڕین لەڕێگەی وەتسئەپ
                </Button>
              ) : (
                <Button 
                  onClick={handlePdfRead}
                  size="lg"
                  className="w-full text-lg h-14"
                >
                  خوێندنەوەی بەخۆڕایی
                </Button>
              )}
            </div>
          </div>

          {/* Left Column: Details */}
          <div className="flex flex-col">
            <div className="mb-4">
              <span className={`inline-block px-3 py-1 text-sm font-semibold rounded-full mb-4 ${book.type === 'physical' ? 'bg-secondary text-secondary-foreground' : 'bg-primary text-primary-foreground'}`}>
                {book.type === 'physical' ? 'کتێبی فیزیکی' : 'کتێبی بەخۆڕایی'}
              </span>
              <h1 className="text-3xl md:text-5xl font-bold font-serif leading-tight text-foreground mb-4">
                {book.title}
              </h1>
            </div>

            <div className="flex flex-wrap items-center gap-6 text-muted-foreground mb-8 pb-8 border-b">
              <div className="flex items-center">
                <User className="w-5 h-5 ml-2 text-primary" />
                <span className="font-medium text-foreground">{book.author}</span>
              </div>
              <div className="flex items-center">
                <Calendar className="w-5 h-5 ml-2 text-primary" />
                <span dir="ltr">{format(new Date(book.createdAt), 'MMM d, yyyy')}</span>
              </div>
            </div>

            <div className="prose prose-lg dark:prose-invert max-w-none mb-10">
              <h3 className="text-xl font-semibold mb-4 text-foreground">دەربارەی ئەم کتێبە</h3>
              <p className="text-muted-foreground leading-relaxed whitespace-pre-wrap">
                {book.description}
              </p>
            </div>
            
            <div className="md:hidden mt-auto pt-6">
              {book.type === 'physical' ? (
                <Button 
                  onClick={handlePhysicalBuy}
                  size="lg"
                  className="w-full bg-[#25D366] hover:bg-[#20bd5a] text-white text-lg h-14"
                >
                  <SiWhatsapp className="w-5 h-5 ml-2" />
                  کڕین لەڕێگەی وەتسئەپ
                </Button>
              ) : (
                <Button 
                  onClick={handlePdfRead}
                  size="lg"
                  className="w-full text-lg h-14"
                >
                  خوێندنەوەی بەخۆڕایی
                </Button>
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
