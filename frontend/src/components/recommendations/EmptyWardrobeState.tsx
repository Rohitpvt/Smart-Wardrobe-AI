import Link from "next/link";
import { Sparkles, Shirt } from "lucide-react";
import { m } from "framer-motion";

interface EmptyWardrobeStateProps {
  message?: string;
}

export function EmptyWardrobeState({ message = "Your AI Stylist is Ready" }: EmptyWardrobeStateProps) {
  return (
    <m.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex flex-col items-center justify-center py-14 sm:py-24 px-4 sm:px-6 bg-[#EFEDE8] rounded-none border border-[rgba(16,16,16,0.14)] text-center relative overflow-hidden"
    >
      <div className="w-20 h-20 mb-6 rounded-none bg-[#E4E1DC] flex items-center justify-center border border-[rgba(16,16,16,0.14)] relative group">
        <div className="absolute -top-2 -right-2 text-[#101010]">
          <Sparkles className="w-5 h-5" />
        </div>
        <Shirt className="w-10 h-10 text-[#101010] group-hover:scale-110 transition-transform duration-500" />
      </div>
      
      <h2 className="text-2xl font-extrabold uppercase tracking-[-0.03em] mb-3 text-[#101010]">{message}</h2>
      <p className="text-[#4A4741] mb-8 max-w-md leading-relaxed">
        Upload clothing items to your digital wardrobe to unlock personalized AI outfit recommendations tailored to your style and the weather.
      </p>
      
      <Link 
        href="/wardrobe/upload" 
        className="ds-btn-primary px-8 py-4 text-[11px] uppercase tracking-[0.18em] transition-colors"
      >
        Upload First Item
      </Link>
    </m.div>
  );
}
