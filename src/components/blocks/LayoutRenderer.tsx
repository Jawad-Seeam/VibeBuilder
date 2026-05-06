import React from 'react';
import { Layout } from '@/lib/layout-model';
import { BlockRenderer } from './BlockRenderer';

interface LayoutRendererProps {
  layout: Layout;
}

export const LayoutRenderer: React.FC<LayoutRendererProps> = ({ layout }) => {
  if (!layout || !layout.blocks || layout.blocks.length === 0) {
    return (
      <div className="py-12 text-center text-muted-foreground border-2 border-dashed rounded-lg">
        This page is empty.
      </div>
    );
  }

  // Apply Global Theme
  const theme = layout.theme || {
    name: 'Default',
    backgroundColor: '#ffffff',
    textColor: '#0f172a',
    fontFamily: 'Inter, sans-serif',
    primaryColor: '#4f46e5'
  };

  return (
    <div 
      className="flex flex-col w-full min-h-screen"
      style={{
        backgroundColor: theme.backgroundColor,
        color: theme.textColor,
        fontFamily: theme.fontFamily,
      }}
    >
      <div className="flex flex-col w-full mx-auto" style={{ maxWidth: '100%' }}>
        {layout.blocks.map((block) => (
          <BlockRenderer key={block.id} block={block} theme={theme} />
        ))}
      </div>
    </div>
  );
};
