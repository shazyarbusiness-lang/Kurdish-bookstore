import { Link } from "wouter";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { AspectRatio } from "@/components/ui/aspect-ratio";
import { motion } from "framer-motion";
import type { Book } from "@workspace/api-client-react";
import { SiWhatsapp } from "react-icons/si";
import { FileText } from "lucide-react";

interface BookCardProps {
  book: Book;
  index: number;
}

export function BookCard({ book, index }: BookCardProps) {
  const handlePhysicalBuy = (e: React.MouseEvent) => {
    e.preventDefault();
    const msg = `سڵاو، دەمەوێت ئەم کتێبە بکڕم: ${book.title}`;
    const url = `https://wa.me/9647739790043?text=${encodeURIComponent(msg)}`;
    window.open(url, "_blank");
  };

  const handlePdfRead = (e: React.MouseEvent) => {
    e.preventDefault();
    if (book.pdfUrl) {
      window.open(book.pdfUrl, "_blank");
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: index * 0.05 }}
    >
      <Link href={`/book/${book.id}`}>
        <Card className="h-full flex flex-col overflow-hidden hover:shadow-lg transition-all border-border/50 bg-card group cursor-pointer">
          <div className="relative overflow-hidden bg-muted">
            <AspectRatio ratio={3 / 4}>
              <img
                src={book.coverImage}
                alt={book.title}
                className="object-cover w-full h-full group-hover:scale-105 transition-transform duration-500"
                loading="lazy"
              />
            </AspectRatio>
            <div className="absolute top-2 right-2">
              <span className={`px-2 py-1 text-xs font-semibold rounded-full shadow-sm ${book.type === 'physical' ? 'bg-secondary text-secondary-foreground' : 'bg-primary text-primary-foreground'}`}>
                {book.type === 'physical' ? 'کتێبی فیزیکی' : 'کتێبی بەخۆڕایی'}
              </span>
            </div>
          </div>
          <CardContent className="p-4 flex-grow">
            <h3 className="font-bold text-lg leading-tight mb-1 text-foreground line-clamp-2">{book.title}</h3>
            <p className="text-sm text-muted-foreground mb-3">{book.author}</p>
            <p className="text-sm line-clamp-3 text-card-foreground/80 leading-relaxed">{book.description}</p>
          </CardContent>
          <CardFooter className="p-4 pt-0 mt-auto">
            {book.type === 'physical' ? (
              <Button 
                onClick={handlePhysicalBuy}
                className="w-full bg-[#25D366] hover:bg-[#20bd5a] text-white"
              >
                <SiWhatsapp className="w-4 h-4 ml-2" />
                کڕین لەڕێگەی وەتسئەپ
              </Button>
            ) : (
              <Button 
                onClick={handlePdfRead}
                variant="default"
                className="w-full"
              >
                <FileText className="w-4 h-4 ml-2" />
                خوێندنەوەی بەخۆڕایی
              </Button>
            )}
          </CardFooter>
        </Card>
      </Link>
    </motion.div>
  );
}
