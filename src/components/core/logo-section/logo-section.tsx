import { X, Layout } from 'lucide-react';

interface LogoSectionProps {
  theme: string;
  open: boolean;
  isMobile: boolean;
  onClose: () => void;
}

export const LogoSection = ({ theme, open, isMobile, onClose }: Readonly<LogoSectionProps>) => {
  return (
    <div className="relative h-10 w-full">
      {/* Full logo — text + icon */}
      <div
        className={`absolute left-3 top-1/2 -translate-y-1/2 flex items-center gap-2 transition-all duration-300 ${
          open || isMobile ? 'opacity-100' : 'opacity-0 pointer-events-none'
        }`}
      >
        <div className="w-7 h-7 bg-indigo-600 rounded-lg flex items-center justify-center shrink-0">
          <Layout className="w-3.5 h-3.5 text-white" />
        </div>
        <span className="font-semibold text-base tracking-tight text-foreground whitespace-nowrap">
          VibeBuilder
        </span>
      </div>

      {/* Small icon-only logo */}
      <div
        className={`absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 transition-all duration-300 ${
          open || isMobile ? 'opacity-0 pointer-events-none' : 'opacity-100'
        }`}
      >
        <div className="w-7 h-7 bg-indigo-600 rounded-lg flex items-center justify-center">
          <Layout className="w-3.5 h-3.5 text-white" />
        </div>
      </div>

      {isMobile && (
        <button
          className="absolute right-4 top-1/2 transform -translate-y-1/2"
          onClick={onClose}
          aria-label="Close sidebar"
        >
          <X size={20} />
        </button>
      )}
    </div>
  );
};
