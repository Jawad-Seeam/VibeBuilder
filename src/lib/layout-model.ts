export type BlockType = 'text' | 'hero' | 'button' | 'image' | 'gallery' | 'contactForm';

export interface BlockStyle {
  backgroundColor?: string;
  textColor?: string;
  fontSize?: string;
  padding?: string;
  margin?: string;
  borderRadius?: string;
  textAlign?: 'left' | 'center' | 'right';
  maxWidth?: string;
  fontFamily?: string;
}

export interface Block {
  id: string;
  type: BlockType;
  props: any;
  style?: BlockStyle;
}

export interface GlobalTheme {
  name: string;
  backgroundColor: string;
  textColor: string;
  fontFamily: string;
  primaryColor: string;
}

export interface Layout {
  version: number;
  blocks: Block[];
  theme?: GlobalTheme;
}

const DEFAULT_THEME: GlobalTheme = {
  name: 'Default',
  backgroundColor: '#ffffff',
  textColor: '#0f172a',
  fontFamily: 'Inter, sans-serif',
  primaryColor: '#4f46e5',
};

const DEFAULT_LAYOUT: Layout = {
  version: 1,
  blocks: [],
  theme: DEFAULT_THEME,
};

export const parseLayout = (layoutJson: string): Layout => {
  try {
    const parsed = JSON.parse(layoutJson);
    if (parsed && typeof parsed === 'object' && Array.isArray(parsed.blocks)) {
      return parsed as Layout;
    }
    return DEFAULT_LAYOUT;
  } catch (error) {
    return DEFAULT_LAYOUT;
  }
};

export const stringifyLayout = (layout: Layout): string => {
  return JSON.stringify(layout, null, 2);
};

export const createBlock = (type: BlockType): Block => {
  const id = crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  let props: any = {};
  
  switch (type) {
    case 'text':
      props = { text: 'New text' };
      break;
    case 'hero':
      props = { heading: 'Hero heading', subheading: 'Hero subheading' };
      break;
    case 'button':
      props = { label: 'Click me', href: '/u/jawad/home' };
      break;
    case 'image':
      props = { src: '', alt: 'Image description' };
      break;
    case 'gallery':
      props = { images: [], columns: 3 };
      break;
    case 'contactForm':
      props = { 
        fields: { name: true, email: true, message: true }, 
        submitButtonText: 'Send Message' 
      };
      break;
  }
  
  return { id, type, props, style: {} };
};

export const moveBlock = (layout: Layout, fromIndex: number, toIndex: number): Layout => {
  if (fromIndex < 0 || fromIndex >= layout.blocks.length || toIndex < 0 || toIndex >= layout.blocks.length) {
    return layout;
  }
  const newBlocks = [...layout.blocks];
  const [movedItem] = newBlocks.splice(fromIndex, 1);
  newBlocks.splice(toIndex, 0, movedItem);
  return { ...layout, blocks: newBlocks };
};

export const updateBlockProps = (layout: Layout, blockId: string, nextProps: any): Layout => {
  const newBlocks = layout.blocks.map(block => 
    block.id === blockId ? { ...block, props: { ...block.props, ...nextProps } } : block
  );
  return { ...layout, blocks: newBlocks };
};

export const updateBlockStyle = (layout: Layout, blockId: string, nextStyle: any): Layout => {
  const newBlocks = layout.blocks.map(block => 
    block.id === blockId ? { ...block, style: { ...block.style, ...nextStyle } } : block
  );
  return { ...layout, blocks: newBlocks };
};

export const updateTheme = (layout: Layout, nextTheme: Partial<GlobalTheme>): Layout => {
  return { ...layout, theme: { ...(layout.theme || DEFAULT_THEME), ...nextTheme } };
};
