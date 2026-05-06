import React from 'react';
import { Block, GlobalTheme } from '@/lib/layout-model';
import { Button } from '@/components/ui-kit/button';

interface BlockRendererProps {
  block: Block;
  theme?: GlobalTheme;
}

export const BlockRenderer: React.FC<BlockRendererProps> = ({ block, theme }) => {
  // Compute merged inline styles
  const styleObj: React.CSSProperties = {
    backgroundColor: block.style?.backgroundColor,
    color: block.style?.textColor,
    fontSize: block.style?.fontSize,
    padding: block.style?.padding,
    margin: block.style?.margin,
    borderRadius: block.style?.borderRadius,
    textAlign: block.style?.textAlign,
    maxWidth: block.style?.maxWidth,
    fontFamily: block.style?.fontFamily || theme?.fontFamily,
  };

  switch (block.type) {
    case 'text':
      return (
        <div style={styleObj} className="py-6 px-4">
          <p className="text-lg leading-relaxed whitespace-pre-wrap max-w-3xl mx-auto" style={{ color: block.style?.textColor || 'inherit' }}>
            {typeof block.props?.text === 'string' ? block.props.text : ''}
          </p>
        </div>
      );
      
    case 'hero':
      return (
        <section 
          style={styleObj} 
          className={`py-20 md:py-32 px-6 flex flex-col items-center text-center rounded-2xl my-8 shadow-sm border border-slate-100 dark:border-slate-800 ${!block.style?.backgroundColor ? 'bg-gradient-to-br from-indigo-50 via-white to-teal-50 dark:from-slate-900 dark:via-slate-900 dark:to-indigo-950' : ''}`}
        >
          <h1 className="text-5xl md:text-7xl font-extrabold tracking-tight mb-6 max-w-4xl leading-tight" style={{ color: block.style?.textColor || 'inherit' }}>
            {typeof block.props?.heading === 'string' ? block.props.heading : ''}
          </h1>
          <p className="text-xl md:text-2xl opacity-80 max-w-[700px] leading-relaxed" style={{ color: block.style?.textColor || 'inherit' }}>
            {typeof block.props?.subheading === 'string' ? block.props.subheading : ''}
          </p>
        </section>
      );
      
    case 'button':
      return (
        <div style={styleObj} className="py-6 flex justify-center w-full">
          <a href={typeof block.props?.href === 'string' ? block.props.href : '#'}>
            <Button 
              size="lg" 
              className="rounded-full px-8 py-6 text-lg font-medium shadow-lg hover:shadow-xl transition-all hover:-translate-y-1 text-white"
              style={{ backgroundColor: block.style?.backgroundColor || theme?.primaryColor || '#4f46e5' }}
            >
              {typeof block.props?.label === 'string' ? block.props.label : 'Button'}
            </Button>
          </a>
        </div>
      );
      
    case 'image':
      return (
        <div style={styleObj} className="py-8 flex justify-center px-4">
          {block.props?.src ? (
            <img 
              src={block.props.src} 
              alt={block.props.alt || 'Image'} 
              className="max-w-full h-auto shadow-xl hover:shadow-2xl transition-shadow duration-500 border border-slate-100 dark:border-slate-800"
              style={{ borderRadius: block.style?.borderRadius || '1rem' }}
            />
          ) : (
            <div className="w-full max-w-3xl h-64 bg-slate-50 dark:bg-slate-900 flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-200 dark:border-slate-800 text-slate-400">
              <span className="text-lg font-medium">Image Placeholder</span>
            </div>
          )}
        </div>
      );
      
    case 'gallery': {
      const cols = block.props?.columns || 3;
      const colClass = cols === 2 ? 'md:grid-cols-2' : cols === 4 ? 'md:grid-cols-4' : 'md:grid-cols-3';
      return (
        <div style={styleObj} className="py-12 px-4 max-w-7xl mx-auto w-full">
          {(!Array.isArray(block.props?.images) || block.props.images.length === 0) ? (
            <div className="w-full h-64 bg-slate-50 dark:bg-slate-900 flex items-center justify-center rounded-2xl border-2 border-dashed border-slate-200 dark:border-slate-800 text-slate-400 font-medium">
              Gallery has no images
            </div>
          ) : (
            <div className={`grid grid-cols-1 sm:grid-cols-2 ${colClass} gap-6`}>
              {block.props.images.map((src: string, i: number) => (
                <div key={i} className="group aspect-square w-full overflow-hidden bg-slate-100 dark:bg-slate-800 shadow-md" style={{ borderRadius: block.style?.borderRadius || '1rem' }}>
                  <img 
                    src={src} 
                    alt={`Gallery image ${i+1}`} 
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700 ease-in-out" 
                  />
                </div>
              ))}
            </div>
          )}
        </div>
      );
    }
    
    case 'contactForm':
      return (
        <div style={styleObj} className="py-16 px-4 w-full max-w-2xl mx-auto">
          <form className="flex flex-col gap-5 p-8 rounded-3xl border shadow-xl" 
                style={{ 
                  backgroundColor: block.style?.backgroundColor || (theme?.backgroundColor === '#ffffff' ? '#ffffff' : 'rgba(255,255,255,0.05)'),
                  color: block.style?.textColor || theme?.textColor,
                  borderColor: 'rgba(150,150,150,0.1)'
                }}
                onSubmit={(e) => e.preventDefault()}>
            <h2 className="text-3xl font-bold mb-4 text-center">Contact Us</h2>
            {block.props?.fields?.name && (
              <div className="flex flex-col gap-2">
                <label className="text-sm font-semibold opacity-80">Name</label>
                <input type="text" className="px-4 py-3 border rounded-xl focus:outline-none focus:ring-2 transition-shadow" 
                       style={{ borderColor: 'rgba(150,150,150,0.2)', backgroundColor: 'transparent' }} placeholder="Your name" />
              </div>
            )}
            {block.props?.fields?.email && (
              <div className="flex flex-col gap-2">
                <label className="text-sm font-semibold opacity-80">Email</label>
                <input type="email" className="px-4 py-3 border rounded-xl focus:outline-none focus:ring-2 transition-shadow" 
                       style={{ borderColor: 'rgba(150,150,150,0.2)', backgroundColor: 'transparent' }} placeholder="you@example.com" />
              </div>
            )}
            {block.props?.fields?.message && (
              <div className="flex flex-col gap-2">
                <label className="text-sm font-semibold opacity-80">Message</label>
                <textarea rows={5} className="px-4 py-3 border rounded-xl focus:outline-none focus:ring-2 transition-shadow resize-none" 
                          style={{ borderColor: 'rgba(150,150,150,0.2)', backgroundColor: 'transparent' }} placeholder="How can we help?" />
              </div>
            )}
            <Button type="submit" size="lg" className="mt-4 w-full rounded-xl text-white font-medium text-lg py-6 shadow-md transition-all"
                    style={{ backgroundColor: theme?.primaryColor || '#4f46e5' }}>
              {typeof block.props?.submitButtonText === 'string' ? block.props.submitButtonText : 'Send Message'}
            </Button>
          </form>
        </div>
      );
      
    default:
      return (
        <div className="p-4 border border-dashed border-destructive text-destructive bg-destructive/10 rounded">
          Unknown block type: {block.type}
        </div>
      );
  }
};
