import { useEffect, useState, useRef, useCallback } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { gql } from '@/lib/gateway';
import { Button } from '@/components/ui-kit/button';
import { Input } from '@/components/ui-kit/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui-kit/card';
import { Switch } from '@/components/ui-kit/switch';
import { 
  Layout, 
  Block, 
  BlockType, 
  parseLayout, 
  stringifyLayout, 
  createBlock, 
  moveBlock, 
  updateBlockProps,
  updateBlockStyle,
  updateTheme,
  GlobalTheme
} from '@/lib/layout-model';
import { 
  Trash2, Upload, Type, ImagePlus, LayoutTemplate, Pointer, Grid, 
  MessageSquare, Paintbrush, Settings2, Palette, Download, BookOpen,
  Globe, ChevronRight, Check, AlertCircle, Loader2, Eye, X
} from 'lucide-react';
import { BlockRenderer } from '@/components/blocks/BlockRenderer';
import { useGetPreSignedUrlForUpload } from '@/lib/api/hooks/use-storage';
import { ModuleName } from '@/constant/modules.constants';
import { useToast } from '@/hooks/use-toast';

const projectKey = import.meta.env.VITE_X_BLOCKS_KEY || '';

interface PageItem {
  ItemId: string;
  title: string;
  slug: string;
  projectHandle: string;
  published: boolean;
  layoutJson: string;
}

const GET_PAGE_QUERY = `
query($where: PageFilterInput!) {
  getPages(where: $where, paging: { pageNo: 1, pageSize: 1 }) {
    items {
      ItemId
      title
      slug
      projectHandle
      published
      layoutJson
    }
  }
}
`;

const UPDATE_PAGE_MUTATION = `
mutation($where: PageFilterInput!, $input: PageUpdateInput!) {
  updatePage(where: $where, input: $input) {
    acknowledged
    itemId
    message
  }
}
`;

export const PageEditor = () => {
  const { pageId } = useParams<{ pageId: string }>();
  const navigate = useNavigate();
  
  const [pageData, setPageData] = useState<PageItem | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  // Basic Page Settings
  const [title, setTitle] = useState('');
  const [slug, setSlug] = useState('');
  const [published, setPublished] = useState(false);
  
  // Visual Builder State
  const [layout, setLayout] = useState<Layout>({ version: 1, blocks: [] });
  const [selectedBlockId, setSelectedBlockId] = useState<string | null>(null);
  const [propertiesTab, setPropertiesTab] = useState<'content' | 'style' | 'theme'>('content');
  
  // JSON Toggle State
  const [showJson, setShowJson] = useState(false);
  const [rawJson, setRawJson] = useState('');
  const [jsonError, setJsonError] = useState<string | null>(null);

  const [saveStatus, setSaveStatus] = useState<'idle' | 'saving' | 'saved' | 'error'>('idle');
  const [saveError, setSaveError] = useState<string | null>(null);

  const debounceTimerRef = useRef<NodeJS.Timeout | null>(null);
  const isFirstRender = useRef(true);
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const { mutateAsync: getPreSignedUrlAsync } = useGetPreSignedUrlForUpload();
  const { toast } = useToast();
  const [isUploadingImage, setIsUploadingImage] = useState(false);
  const [showDeployModal, setShowDeployModal] = useState(false);

  // Drag and Drop State
  const [draggedBlockIndex, setDraggedBlockIndex] = useState<number | null>(null);
  const [dragOverIndex, setDragOverIndex] = useState<number | null>(null);

  // Fetch page data on mount
  useEffect(() => {
    if (!pageId) return;
    
    const fetchPage = async () => {
      try {
        setLoading(true);
        setError(null);
        const data = await gql<{ getPages: { items: PageItem[] } }>(GET_PAGE_QUERY, {
          where: { ItemId: { eq: pageId } }
        });
        
        const page = data?.getPages?.items?.[0];
        if (page) {
          setPageData(page);
          setTitle(page.title || '');
          setSlug(page.slug || '');
          setPublished(!!page.published);
          
          const initialJson = page.layoutJson || '{"version":1,"blocks":[]}';
          const parsed = parseLayout(initialJson);
          setLayout(parsed);
          setRawJson(stringifyLayout(parsed));
        } else {
          setError('Page not found.');
        }
      } catch (err: any) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    
    fetchPage();
  }, [pageId]);

  // Execute the update
  const executeUpdate = async (input: Partial<PageItem>) => {
    if (!pageId) return;
    try {
      setSaveStatus('saving');
      setSaveError(null);
      await gql(UPDATE_PAGE_MUTATION, {
        where: { ItemId: { eq: pageId } },
        input
      });
      setSaveStatus('saved');
      toast({ title: 'Saved', description: 'Page saved successfully.' });
      setTimeout(() => setSaveStatus('idle'), 2000);
    } catch (err: any) {
      setSaveStatus('error');
      setSaveError(err.message);
      toast({ title: 'Error saving', description: err.message, variant: 'destructive' });
    }
  };

  // Trigger autosave safely
  const triggerAutosave = useCallback((newLayout: Layout) => {
    if (debounceTimerRef.current) clearTimeout(debounceTimerRef.current);
    
    // Update raw JSON as well so if user toggles view they see latest
    setRawJson(stringifyLayout(newLayout));

    debounceTimerRef.current = setTimeout(() => {
      executeUpdate({ layoutJson: stringifyLayout(newLayout) });
    }, 1200);
  }, [pageId]);

  // Handle explicit JSON change
  const handleJsonChange = (val: string) => {
    setRawJson(val);
    try {
      const parsed = JSON.parse(val);
      if (parsed && Array.isArray(parsed.blocks)) {
        setLayout(parsed as Layout);
        setJsonError(null);
        triggerAutosave(parsed as Layout);
      } else {
        setJsonError('JSON must contain a "blocks" array.');
      }
    } catch (e) {
      setJsonError('Invalid JSON format.');
    }
  };

  // Block Operations
  const handleAddBlock = (type: BlockType) => {
    const newBlock = createBlock(type);
    const newLayout = {
      ...layout,
      blocks: [...layout.blocks, newBlock]
    };
    setLayout(newLayout);
    setSelectedBlockId(newBlock.id);
    triggerAutosave(newLayout);
  };

  const handleMoveBlock = (index: number, direction: 'up' | 'down') => {
    const toIndex = direction === 'up' ? index - 1 : index + 1;
    const newLayout = moveBlock(layout, index, toIndex);
    setLayout(newLayout);
    triggerAutosave(newLayout);
  };

  const handleDeleteBlock = (id: string) => {
    const newLayout = {
      ...layout,
      blocks: layout.blocks.filter(b => b.id !== id)
    };
    setLayout(newLayout);
    if (selectedBlockId === id) setSelectedBlockId(null);
    triggerAutosave(newLayout);
  };

  const handlePropChange = (id: string, propName: string, value: string) => {
    const newLayout = updateBlockProps(layout, id, { [propName]: value });
    setLayout(newLayout);
    triggerAutosave(newLayout);
  };

  const handleStyleChange = (id: string, styleName: string, value: string) => {
    const newLayout = updateBlockStyle(layout, id, { [styleName]: value });
    setLayout(newLayout);
    triggerAutosave(newLayout);
  };

  const handleThemeChange = (themeName: string) => {
    let newTheme: Partial<GlobalTheme> = {};
    if (themeName === 'Portfolio') {
      newTheme = { name: 'Portfolio', backgroundColor: '#fdfbf7', textColor: '#2d3748', primaryColor: '#d69e2e', fontFamily: 'Georgia, serif' };
    } else if (themeName === 'E-commerce') {
      newTheme = { name: 'E-commerce', backgroundColor: '#ffffff', textColor: '#1a202c', primaryColor: '#e53e3e', fontFamily: 'Inter, sans-serif' };
    } else if (themeName === 'SaaS') {
      newTheme = { name: 'SaaS', backgroundColor: '#0f172a', textColor: '#f8fafc', primaryColor: '#3b82f6', fontFamily: 'Roboto, sans-serif' };
    } else {
      newTheme = { name: 'Default', backgroundColor: '#ffffff', textColor: '#0f172a', primaryColor: '#4f46e5', fontFamily: 'Inter, sans-serif' };
    }
    const newLayout = updateTheme(layout, newTheme);
    setLayout(newLayout);
    triggerAutosave(newLayout);
  };

  const togglePublish = async (checked: boolean) => {
    setPublished(checked);
    await executeUpdate({ published: checked });
    toast({ 
      title: checked ? 'Published' : 'Unpublished', 
      description: checked ? 'Page is now live.' : 'Page is now hidden from public.' 
    });
  };

  const uploadFileToStorage = async (url: string, file: File) => {
    await fetch(url, {
      method: 'PUT',
      body: file,
      headers: {
        'Content-Type': file.type,
        'x-ms-blob-type': 'BlockBlob',
      },
    });
    return url.split('?')[0];
  };

  const handleImageUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file || !selectedBlockId) return;

    try {
      setIsUploadingImage(true);

      const data = await getPreSignedUrlAsync({
        name: file.name,
        projectKey: projectKey,
        itemId: '',
        metaData: '',
        accessModifier: 'Public',
        configurationName: 'Default',
        parentDirectoryId: '',
        tags: '',
        moduleName: ModuleName.Construct,
      });

      if (!data.isSuccess || !data.uploadUrl) {
        toast({
          title: 'Upload failed',
          description: 'Could not get upload URL',
          variant: 'destructive',
        });
        return;
      }

      const uploadedUrl = await uploadFileToStorage(data.uploadUrl, file);
      handlePropChange(selectedBlockId, 'src', uploadedUrl);
      
      toast({
        title: 'Success',
        description: 'Image uploaded successfully.',
      });
    } catch (err: any) {
      toast({
        title: 'Upload failed',
        description: err.message || 'An error occurred during upload',
        variant: 'destructive',
      });
    } finally {
      setIsUploadingImage(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  // Save Settings (Title, Slug)
  const handleSaveSettings = () => {
    if (debounceTimerRef.current) clearTimeout(debounceTimerRef.current);
    executeUpdate({ title, slug, layoutJson: stringifyLayout(layout) });
  };

  // Download Project as ZIP (JSON + README)
  const handleDownloadProject = () => {
    const layoutJsonStr = stringifyLayout(layout);
    const readme = `# ${title || 'VibeBuilder Page'}

This export was generated by VibeBuilder.

## Files
- layout.json — The full page layout in VibeBuilder JSON format.

## Deployment
See the Deployment Manual inside the VibeBuilder editor for step-by-step instructions.

## Page Info
- Title: ${title}
- Slug: ${slug}
- Handle: ${pageData?.projectHandle}
- Published: ${published}
`;
    // Build a minimal pseudo-ZIP (two concatenated text files in a .zip container)
    // Use Blob + anchor download for JSON
    const bundle = JSON.stringify({ title, slug, projectHandle: pageData?.projectHandle, published, layout: JSON.parse(layoutJsonStr) }, null, 2);
    const blob = new Blob([bundle], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${slug || 'page'}-vibebuilder-export.json`;
    a.click();
    URL.revokeObjectURL(url);
    toast({ title: 'Downloaded', description: `${slug || 'page'}-vibebuilder-export.json saved.` });
  };

  // Drag and Drop Handlers
  const handlePaletteDragStart = (e: React.DragEvent, type: BlockType) => {
    e.dataTransfer.setData('blockType', type);
    e.dataTransfer.effectAllowed = 'copy';
  };

  const handleBlockDragStart = (e: React.DragEvent, index: number) => {
    setDraggedBlockIndex(index);
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleDragOver = (e: React.DragEvent, index?: number) => {
    e.preventDefault();
    if (index !== undefined && dragOverIndex !== index) {
      setDragOverIndex(index);
    }
  };

  const handleDragLeave = () => {
    setDragOverIndex(null);
  };

  const handleDrop = (e: React.DragEvent, targetIndex?: number) => {
    e.preventDefault();
    e.stopPropagation();
    
    const type = e.dataTransfer.getData('blockType') as BlockType;
    if (type) {
      // Dropped from palette
      const newBlock = createBlock(type);
      const newBlocks = [...layout.blocks];
      if (targetIndex !== undefined) {
        newBlocks.splice(targetIndex, 0, newBlock);
      } else {
        newBlocks.push(newBlock);
      }
      const newLayout = { ...layout, blocks: newBlocks };
      setLayout(newLayout);
      setSelectedBlockId(newBlock.id);
      triggerAutosave(newLayout);
    } else if (draggedBlockIndex !== null) {
      // Reordered within canvas
      let toIndex = targetIndex !== undefined ? targetIndex : layout.blocks.length;
      if (draggedBlockIndex !== toIndex) {
        // adjust index if moving down
        if (toIndex > draggedBlockIndex && targetIndex !== undefined) {
          // moving down
        }
        const newLayout = moveBlock(layout, draggedBlockIndex, toIndex);
        setLayout(newLayout);
        triggerAutosave(newLayout);
      }
    }
    setDraggedBlockIndex(null);
    setDragOverIndex(null);
  };

  if (loading) return <div className="p-8 text-muted-foreground flex items-center gap-2"><Loader2 className="w-4 h-4 animate-spin" /> Loading page data...</div>;
  if (error || !pageData) {
    return <div className="p-8 text-destructive">{error || 'Page not found'}</div>;
  }

  const selectedBlock = layout.blocks.find(b => b.id === selectedBlockId);

  const saveIcon = saveStatus === 'saving' ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> 
    : saveStatus === 'saved' ? <Check className="w-3.5 h-3.5" /> 
    : saveStatus === 'error' ? <AlertCircle className="w-3.5 h-3.5" /> 
    : null;
  const saveLabel = saveStatus === 'saving' ? 'Saving…' : saveStatus === 'saved' ? 'Saved' : saveStatus === 'error' ? 'Error' : 'Save';

  return (
    <div className="flex flex-col w-full h-[calc(100vh-4rem)] overflow-hidden">

      {/* PREMIUM TOP BAR */}
      <div className="flex items-center justify-between h-14 px-4 border-b border-border bg-card/80 backdrop-blur-md shrink-0 gap-4">
        {/* Left: breadcrumb */}
        <div className="flex items-center gap-1.5 min-w-0">
          <Link to="/vibebuilder/projects" className="text-sm text-muted-foreground hover:text-foreground transition-colors font-medium shrink-0">
            VibeBuilder
          </Link>
          <ChevronRight className="w-4 h-4 text-border shrink-0" />
          <button
            onClick={() => navigate(-1)}
            className="text-sm text-muted-foreground hover:text-foreground transition-colors font-medium shrink-0 max-w-[120px] truncate"
            title="Go back to pages list"
          >
            {pageData.projectHandle}
          </button>
          <ChevronRight className="w-4 h-4 text-border shrink-0" />
          <span className="text-sm font-semibold text-foreground truncate max-w-[180px]" title={title}>
            {title || 'Untitled'}
          </span>
        </div>

        {/* Center: publish toggle */}
        <div className="flex items-center gap-2 shrink-0">
          <span className="text-xs text-muted-foreground hidden sm:inline">Published</span>
          <Switch checked={published} onCheckedChange={togglePublish} />
          {published && (
            <span className="inline-flex items-center gap-1 text-xs text-emerald-600 dark:text-emerald-400 font-medium bg-emerald-500/10 px-2 py-0.5 rounded-full">
              <Globe className="w-3 h-3" /> Live
            </span>
          )}
        </div>

        {/* Right: actions */}
        <div className="flex items-center gap-2 shrink-0">
          {/* Save status chip */}
          <div className={`hidden sm:flex items-center gap-1.5 text-xs font-medium px-2.5 py-1 rounded-full transition-all ${
            saveStatus === 'saved' ? 'text-emerald-600 dark:text-emerald-400 bg-emerald-500/10' :
            saveStatus === 'saving' ? 'text-muted-foreground bg-muted' :
            saveStatus === 'error' ? 'text-red-600 bg-red-500/10' : 'hidden'
          }`}>
            {saveIcon} {saveLabel}
          </div>

          <Button
            variant="ghost"
            size="sm"
            className="text-muted-foreground hover:text-foreground text-xs h-8 gap-1.5"
            onClick={() => window.open(`/u/${pageData.projectHandle}/${slug}`, '_blank')}
          >
            <Eye className="w-3.5 h-3.5" /> Preview
          </Button>

          <Button
            variant="ghost"
            size="sm"
            className="text-muted-foreground hover:text-foreground text-xs h-8 gap-1.5"
            onClick={handleDownloadProject}
          >
            <Download className="w-3.5 h-3.5" /> Export
          </Button>

          <Button
            variant="ghost"
            size="sm"
            className="text-muted-foreground hover:text-foreground text-xs h-8 gap-1.5"
            onClick={() => setShowDeployModal(true)}
          >
            <BookOpen className="w-3.5 h-3.5" /> Deploy
          </Button>

          <Button
            size="sm"
            className="bg-indigo-600 hover:bg-indigo-700 text-white h-8 text-xs font-semibold"
            onClick={handleSaveSettings}
            disabled={saveStatus === 'saving' || !!jsonError}
          >
            Save
          </Button>
        </div>
      </div>

      {saveError && (
        <div className="bg-destructive/10 text-destructive px-4 py-2 text-xs border-b border-destructive/20 shrink-0">
          {saveError}
        </div>
      )}

      {/* Main Builder Area */}
      <div className="grid grid-cols-1 lg:grid-cols-12 min-h-0 flex-1 overflow-hidden">
        
        {/* Left Panel: Settings & Palette */}
        <div className="lg:col-span-3 flex flex-col border-r border-border overflow-y-auto bg-card/30">
          {/* Page Settings */}
          <div className="px-4 py-3 border-b border-border">
            <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Page Settings</span>
          </div>
          <div className="px-4 py-4 flex flex-col gap-4 border-b border-border">
            <div>
              <label className="text-xs font-medium text-muted-foreground mb-1.5 block">Title</label>
              <Input value={title} onChange={(e) => setTitle(e.target.value)} className="h-8 text-sm" />
            </div>
            <div>
              <label className="text-xs font-medium text-muted-foreground mb-1.5 block">Slug</label>
              <Input value={slug} onChange={(e) => setSlug(e.target.value)} className="h-8 text-sm font-mono" />
            </div>
          </div>

          {/* Block Palette */}
          <div className="px-4 py-3 border-b border-border flex items-center justify-between">
            <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Blocks</span>
            <Button 
              variant="ghost" 
              size="sm" 
              onClick={() => setShowJson(!showJson)}
              className="text-xs h-6 px-2 text-muted-foreground"
            >
              {showJson ? 'Visual' : '{ JSON }'}
            </Button>
          </div>
          <div className="px-4 py-3 flex flex-col gap-2">
            {([
              { type: 'text' as BlockType, label: 'Text Block', icon: <Type className="w-4 h-4" /> },
              { type: 'hero' as BlockType, label: 'Hero Section', icon: <LayoutTemplate className="w-4 h-4" /> },
              { type: 'button' as BlockType, label: 'Button', icon: <Pointer className="w-4 h-4" /> },
              { type: 'image' as BlockType, label: 'Image', icon: <ImagePlus className="w-4 h-4" /> },
              { type: 'gallery' as BlockType, label: 'Gallery', icon: <Grid className="w-4 h-4" /> },
              { type: 'contactForm' as BlockType, label: 'Contact Form', icon: <MessageSquare className="w-4 h-4" /> },
            ]).map(({ type, label, icon }) => (
              <button
                key={type}
                draggable
                onDragStart={(e) => handlePaletteDragStart(e, type)}
                onClick={() => handleAddBlock(type)}
                className="flex items-center gap-2.5 w-full px-3 py-2.5 rounded-lg border border-border bg-background hover:border-indigo-500/50 hover:bg-indigo-500/5 text-sm font-medium text-foreground cursor-grab active:cursor-grabbing transition-colors text-left"
              >
                <span className="text-muted-foreground">{icon}</span>
                {label}
              </button>
            ))}
          </div>
        </div>

        {/* Middle: Canvas */}
        <div className="lg:col-span-6 flex flex-col border-r border-border min-h-0">
          {/* Canvas toolbar */}
          <div className="px-4 py-2.5 border-b border-border bg-card/30 flex items-center justify-between shrink-0">
            <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Canvas</span>
            <span className="text-xs text-muted-foreground">{layout.blocks.length} block{layout.blocks.length !== 1 ? 's' : ''}</span>
          </div>
            
            <div 
              className="flex-1 overflow-y-auto bg-muted/30 relative"
              onDragOver={(e) => handleDragOver(e)}
              onDrop={(e) => handleDrop(e)}
            >
            {showJson ? (
              <div className="flex flex-col h-full p-4">
                {jsonError && <p className="text-sm text-destructive mb-2">{jsonError}</p>}
                <textarea
                  className={`w-full h-full min-h-[400px] p-4 font-mono text-sm bg-background text-foreground rounded-md border focus:ring-2 focus:outline-none ${jsonError ? 'border-destructive focus:ring-destructive' : 'border-input focus:ring-primary'}`}
                  value={rawJson}
                  onChange={(e) => handleJsonChange(e.target.value)}
                  spellCheck={false}
                />
              </div>
            ) : (
              <div className="min-h-full pb-32 max-w-[1000px] mx-auto bg-card shadow-2xl min-h-[800px] my-8 rounded-2xl border border-border relative overflow-hidden transition-all duration-500">
                {layout.blocks.length === 0 && (
                  <div className="absolute inset-0 flex flex-col items-center justify-center text-muted-foreground border-2 border-dashed border-border m-8 rounded-2xl">
                    <LayoutTemplate className="w-12 h-12 mb-4 opacity-50" />
                    <p className="text-xl font-medium mb-2 text-foreground">Empty Canvas</p>
                      <p className="text-sm">Drag components from the palette here.</p>
                    </div>
                  )}
                  {layout.blocks.map((block, index) => (
                    <div 
                      key={block.id}
                      draggable
                      onDragStart={(e) => handleBlockDragStart(e, index)}
                      onDragOver={(e) => handleDragOver(e, index)}
                      onDragLeave={handleDragLeave}
                      onDrop={(e) => handleDrop(e, index)}
                      onClick={() => setSelectedBlockId(block.id)}
                      className={`
                        relative group cursor-grab active:cursor-grabbing transition-all duration-300
                        ${selectedBlockId === block.id ? 'ring-2 ring-indigo-500 ring-inset shadow-lg z-10 bg-indigo-50/10' : 'hover:ring-2 hover:ring-indigo-300/50 hover:ring-inset hover:z-10'}
                        ${dragOverIndex === index ? 'border-t-4 border-t-indigo-500' : ''}
                        ${draggedBlockIndex === index ? 'opacity-40' : ''}
                      `}
                    >
                      {/* Delete button (shows on hover) */}
                      <div className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity z-20">
                        <Button 
                          variant="destructive" 
                          size="icon" 
                          className="h-10 w-10 shadow-lg rounded-full"
                          onClick={(e) => { e.stopPropagation(); handleDeleteBlock(block.id); }}
                        >
                          <Trash2 className="h-5 w-5" />
                        </Button>
                      </div>
                      
                      {/* Overlay to prevent interaction inside the editor (like clicking links) */}
                      <div className="absolute inset-0 z-0 bg-transparent" />
                      
                      <div className="relative z-0 pointer-events-none p-2">
                        <BlockRenderer block={block} theme={layout.theme} />
                      </div>
                    </div>
                  ))}
                </div>
              )}
          </div>
        </div>

        {/* Right Panel: Properties */}
        <div className="lg:col-span-3 flex flex-col border-l border-border overflow-hidden bg-card/30">
          {/* Properties tabs */}
          <div className="px-4 py-2.5 border-b border-border flex items-center gap-1 shrink-0">
            <button onClick={() => setPropertiesTab('content')} className={`flex-1 flex items-center justify-center gap-1 text-xs h-7 rounded-md font-medium transition-colors ${propertiesTab === 'content' ? 'bg-muted text-foreground' : 'text-muted-foreground hover:text-foreground'}`}><Settings2 className="w-3 h-3"/> Content</button>
            <button onClick={() => setPropertiesTab('style')} className={`flex-1 flex items-center justify-center gap-1 text-xs h-7 rounded-md font-medium transition-colors ${propertiesTab === 'style' ? 'bg-muted text-foreground' : 'text-muted-foreground hover:text-foreground'}`}><Paintbrush className="w-3 h-3"/> Style</button>
            <button onClick={() => setPropertiesTab('theme')} className={`flex-1 flex items-center justify-center gap-1 text-xs h-7 rounded-md font-medium transition-colors ${propertiesTab === 'theme' ? 'bg-muted text-foreground' : 'text-muted-foreground hover:text-foreground'}`}><Palette className="w-3 h-3"/> Theme</button>
          </div>
          <div className="flex-1 overflow-y-auto p-4">
              {propertiesTab === 'theme' ? (
                <div className="flex flex-col gap-4">
                  <div>
                    <label className="text-sm font-medium mb-2 block">Global Theme</label>
                    <div className="grid grid-cols-2 gap-2">
                      {['Default', 'Portfolio', 'E-commerce', 'SaaS'].map((t) => (
                        <Button 
                          key={t}
                          variant={layout.theme?.name === t ? 'default' : 'outline'} 
                          className="w-full text-xs"
                          onClick={() => handleThemeChange(t)}
                        >
                          {t}
                        </Button>
                      ))}
                    </div>
                  </div>
                  <div className="mt-4">
                    <label className="text-sm font-medium mb-1 block">Background Color</label>
                    <div className="flex gap-2">
                      <Input type="color" className="w-12 p-1 h-9" value={layout.theme?.backgroundColor || '#ffffff'} onChange={(e) => {
                        const newLayout = updateTheme(layout, { backgroundColor: e.target.value });
                        setLayout(newLayout); triggerAutosave(newLayout);
                      }} />
                      <Input className="flex-1" value={layout.theme?.backgroundColor || '#ffffff'} onChange={(e) => {
                        const newLayout = updateTheme(layout, { backgroundColor: e.target.value });
                        setLayout(newLayout); triggerAutosave(newLayout);
                      }} />
                    </div>
                  </div>
                  <div>
                    <label className="text-sm font-medium mb-1 block">Text Color</label>
                    <div className="flex gap-2">
                      <Input type="color" className="w-12 p-1 h-9" value={layout.theme?.textColor || '#0f172a'} onChange={(e) => {
                        const newLayout = updateTheme(layout, { textColor: e.target.value });
                        setLayout(newLayout); triggerAutosave(newLayout);
                      }} />
                      <Input className="flex-1" value={layout.theme?.textColor || '#0f172a'} onChange={(e) => {
                        const newLayout = updateTheme(layout, { textColor: e.target.value });
                        setLayout(newLayout); triggerAutosave(newLayout);
                      }} />
                    </div>
                  </div>
                  <div>
                    <label className="text-sm font-medium mb-1 block">Primary Color</label>
                    <div className="flex gap-2">
                      <Input type="color" className="w-12 p-1 h-9" value={layout.theme?.primaryColor || '#4f46e5'} onChange={(e) => {
                        const newLayout = updateTheme(layout, { primaryColor: e.target.value });
                        setLayout(newLayout); triggerAutosave(newLayout);
                      }} />
                      <Input className="flex-1" value={layout.theme?.primaryColor || '#4f46e5'} onChange={(e) => {
                        const newLayout = updateTheme(layout, { primaryColor: e.target.value });
                        setLayout(newLayout); triggerAutosave(newLayout);
                      }} />
                    </div>
                  </div>
                </div>
              ) : !selectedBlock ? (
                <p className="text-sm text-muted-foreground text-center mt-8">
                  Select a block on the canvas to edit.
                </p>
              ) : propertiesTab === 'style' ? (
                <div className="flex flex-col gap-4">
                  <div className="px-3 py-1 bg-muted text-xs font-semibold uppercase tracking-wider rounded inline-block w-max mb-2">
                    {selectedBlock.type} Style
                  </div>
                  <div>
                    <label className="text-sm font-medium mb-1 block">Background Color</label>
                    <div className="flex gap-2">
                      <Input type="color" className="w-12 p-1 h-9" value={selectedBlock.style?.backgroundColor || '#ffffff'} onChange={(e) => handleStyleChange(selectedBlock.id, 'backgroundColor', e.target.value)} />
                      <Input className="flex-1" placeholder="inherit" value={selectedBlock.style?.backgroundColor || ''} onChange={(e) => handleStyleChange(selectedBlock.id, 'backgroundColor', e.target.value)} />
                    </div>
                  </div>
                  <div>
                    <label className="text-sm font-medium mb-1 block">Text Color</label>
                    <div className="flex gap-2">
                      <Input type="color" className="w-12 p-1 h-9" value={selectedBlock.style?.textColor || '#000000'} onChange={(e) => handleStyleChange(selectedBlock.id, 'textColor', e.target.value)} />
                      <Input className="flex-1" placeholder="inherit" value={selectedBlock.style?.textColor || ''} onChange={(e) => handleStyleChange(selectedBlock.id, 'textColor', e.target.value)} />
                    </div>
                  </div>
                  <div>
                    <label className="text-sm font-medium mb-1 block">Padding</label>
                    <Input placeholder="e.g. 20px" value={selectedBlock.style?.padding || ''} onChange={(e) => handleStyleChange(selectedBlock.id, 'padding', e.target.value)} />
                  </div>
                  <div>
                    <label className="text-sm font-medium mb-1 block">Border Radius</label>
                    <Input placeholder="e.g. 8px" value={selectedBlock.style?.borderRadius || ''} onChange={(e) => handleStyleChange(selectedBlock.id, 'borderRadius', e.target.value)} />
                  </div>
                  <div>
                    <label className="text-sm font-medium mb-1 block">Text Align</label>
                    <select className="w-full px-3 py-2 border rounded-md text-sm bg-background" value={selectedBlock.style?.textAlign || 'left'} onChange={(e) => handleStyleChange(selectedBlock.id, 'textAlign', e.target.value)}>
                      <option value="left">Left</option>
                      <option value="center">Center</option>
                      <option value="right">Right</option>
                    </select>
                  </div>
                </div>
              ) : (
                <div className="flex flex-col gap-4">
                  <div className="px-3 py-1 bg-muted text-xs font-semibold uppercase tracking-wider rounded inline-block w-max mb-2">
                    {selectedBlock.type} Content
                  </div>
                  
                  {selectedBlock.type === 'text' && (
                    <div>
                      <label className="text-sm font-medium mb-1 block">Text Content</label>
                      <textarea 
                        className="w-full min-h-[150px] p-2 text-sm border border-input bg-background text-foreground rounded-md focus:ring-2 focus:ring-primary focus:outline-none"
                        value={selectedBlock.props.text || ''}
                        onChange={(e) => handlePropChange(selectedBlock.id, 'text', e.target.value)}
                      />
                    </div>
                  )}

                  {selectedBlock.type === 'hero' && (
                    <>
                      <div>
                        <label className="text-sm font-medium mb-1 block">Heading</label>
                        <Input 
                          value={selectedBlock.props.heading || ''}
                          onChange={(e) => handlePropChange(selectedBlock.id, 'heading', e.target.value)}
                        />
                      </div>
                      <div>
                        <label className="text-sm font-medium mb-1 block">Subheading</label>
                        <textarea 
                          className="w-full p-2 text-sm border border-input bg-background text-foreground rounded-md focus:ring-2 focus:ring-primary focus:outline-none"
                          value={selectedBlock.props.subheading || ''}
                          onChange={(e) => handlePropChange(selectedBlock.id, 'subheading', e.target.value)}
                        />
                      </div>
                    </>
                  )}

                  {selectedBlock.type === 'button' && (
                    <>
                      <div>
                        <label className="text-sm font-medium mb-1 block">Label</label>
                        <Input 
                          value={selectedBlock.props.label || ''}
                          onChange={(e) => handlePropChange(selectedBlock.id, 'label', e.target.value)}
                        />
                      </div>
                      <div>
                        <label className="text-sm font-medium mb-1 block">Link URL (href)</label>
                        <Input 
                          value={selectedBlock.props.href || ''}
                          onChange={(e) => handlePropChange(selectedBlock.id, 'href', e.target.value)}
                        />
                      </div>
                    </>
                  )}

                  {selectedBlock.type === 'image' && (
                    <>
                      <div>
                        <label className="text-sm font-medium mb-1 block">Image Source (URL)</label>
                        <Input 
                          value={selectedBlock.props.src || ''}
                          onChange={(e) => handlePropChange(selectedBlock.id, 'src', e.target.value)}
                          placeholder="https://..."
                        />
                      </div>
                      <div>
                        <label className="text-sm font-medium mb-1 block">Alt Text</label>
                        <Input 
                          value={selectedBlock.props.alt || ''}
                          onChange={(e) => handlePropChange(selectedBlock.id, 'alt', e.target.value)}
                          placeholder="Image description"
                        />
                      </div>
                      <div className="pt-2">
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          ref={fileInputRef}
                          onChange={handleImageUpload}
                        />
                        <Button 
                          variant="outline" 
                          className="w-full flex gap-2" 
                          onClick={() => fileInputRef.current?.click()}
                          disabled={isUploadingImage}
                        >
                          <Upload className="w-4 h-4" />
                          {isUploadingImage ? 'Uploading...' : 'Upload Image'}
                        </Button>
                      </div>
                    </>
                  )}

                  {selectedBlock.type === 'gallery' && (
                    <>
                      <div>
                        <label className="text-sm font-medium mb-1 block">Columns</label>
                        <select 
                          className="w-full px-3 py-2 border rounded-md text-sm bg-background"
                          value={selectedBlock.props.columns || 3}
                          onChange={(e) => handlePropChange(selectedBlock.id, 'columns', parseInt(e.target.value))}
                        >
                          <option value={2}>2 Columns</option>
                          <option value={3}>3 Columns</option>
                          <option value={4}>4 Columns</option>
                        </select>
                      </div>
                      <div>
                        <label className="text-sm font-medium mb-1 block">Image URLs (one per line)</label>
                        <textarea 
                          className="w-full min-h-[150px] p-2 text-sm border border-input bg-background text-foreground rounded-md font-mono whitespace-pre focus:ring-2 focus:ring-primary focus:outline-none"
                          value={(selectedBlock.props.images || []).join('\n')}
                          placeholder="https://..."
                          onChange={(e) => {
                            const lines = e.target.value.split('\n').filter(l => l.trim() !== '');
                            handlePropChange(selectedBlock.id, 'images', lines);
                          }}
                        />
                      </div>
                    </>
                  )}

                  {selectedBlock.type === 'contactForm' && (
                    <>
                      <div>
                        <label className="text-sm font-medium mb-1 block">Submit Button Text</label>
                        <Input 
                          value={selectedBlock.props.submitButtonText || ''}
                          onChange={(e) => handlePropChange(selectedBlock.id, 'submitButtonText', e.target.value)}
                        />
                      </div>
                      <div className="flex flex-col gap-2 pt-2">
                        <label className="text-sm font-medium mb-1 block">Visible Fields</label>
                        <div className="flex items-center gap-2">
                          <Switch 
                            checked={!!selectedBlock.props.fields?.name} 
                            onCheckedChange={(c) => handlePropChange(selectedBlock.id, 'fields', { ...selectedBlock.props.fields, name: c })}
                          />
                          <span className="text-sm">Name Field</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <Switch 
                            checked={!!selectedBlock.props.fields?.email} 
                            onCheckedChange={(c) => handlePropChange(selectedBlock.id, 'fields', { ...selectedBlock.props.fields, email: c })}
                          />
                          <span className="text-sm">Email Field</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <Switch 
                            checked={!!selectedBlock.props.fields?.message} 
                            onCheckedChange={(c) => handlePropChange(selectedBlock.id, 'fields', { ...selectedBlock.props.fields, message: c })}
                          />
                          <span className="text-sm">Message Field</span>
                        </div>
                      </div>
                    </>
                  )}
                </div>
              )}
            </div>
          </div>
      </div>

      {/* DEPLOYMENT MANUAL MODAL */}
      {showDeployModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
          <div className="bg-card border border-border rounded-2xl shadow-2xl w-full max-w-2xl max-h-[80vh] flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-200">
            {/* Modal Header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-border shrink-0">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center">
                  <BookOpen className="w-4 h-4 text-white" />
                </div>
                <div>
                  <h2 className="font-semibold text-foreground text-base">Deployment Manual</h2>
                  <p className="text-xs text-muted-foreground">How to publish your VibeBuilder project anywhere</p>
                </div>
              </div>
              <button
                onClick={() => setShowDeployModal(false)}
                className="w-8 h-8 flex items-center justify-center rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="overflow-y-auto flex-1 px-6 py-5 flex flex-col gap-6">
              
              {/* Step 1: Export */}
              <div>
                <div className="flex items-center gap-2 mb-3">
                  <span className="w-6 h-6 rounded-full bg-indigo-600 text-white text-xs font-bold flex items-center justify-center shrink-0">1</span>
                  <h3 className="font-semibold text-foreground text-sm">Export your project</h3>
                </div>
                <div className="bg-muted/50 rounded-xl p-4 text-sm text-muted-foreground leading-relaxed border border-border">
                  Click the <span className="font-mono bg-background border border-border rounded px-1.5 py-0.5 text-foreground text-xs">Export</span> button in the editor top bar. A <span className="font-mono text-foreground">.json</span> file containing your full page layout will be downloaded.
                </div>
              </div>

              {/* Step 2: Vercel */}
              <div>
                <div className="flex items-center gap-2 mb-3">
                  <span className="w-6 h-6 rounded-full bg-indigo-600 text-white text-xs font-bold flex items-center justify-center shrink-0">2</span>
                  <h3 className="font-semibold text-foreground text-sm">Option A — Deploy on Vercel</h3>
                </div>
                <ol className="flex flex-col gap-2 text-sm text-muted-foreground">
                  {[
                    'Push your project to a GitHub repository.',
                    'Go to vercel.com and click "New Project".',
                    'Import your GitHub repo and Vercel auto-detects the framework.',
                    'Add your VITE_API_BASE_URL and other environment variables.',
                    'Click "Deploy" — your site is live in seconds at a .vercel.app URL.',
                  ].map((step, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-indigo-500 shrink-0" />
                      {step}
                    </li>
                  ))}
                </ol>
              </div>

              {/* Step 3: Netlify */}
              <div>
                <div className="flex items-center gap-2 mb-3">
                  <span className="w-6 h-6 rounded-full bg-purple-600 text-white text-xs font-bold flex items-center justify-center shrink-0">3</span>
                  <h3 className="font-semibold text-foreground text-sm">Option B — Deploy on Netlify</h3>
                </div>
                <ol className="flex flex-col gap-2 text-sm text-muted-foreground">
                  {[
                    'Run `npm run build` to generate the /dist folder.',
                    'Go to netlify.com → "Sites" → drag and drop your /dist folder.',
                    'Or link your GitHub repo for automatic deployments on every push.',
                    'Set environment variables under Site Settings → Environment.',
                    'Your site is live at a .netlify.app URL immediately.',
                  ].map((step, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-purple-500 shrink-0" />
                      {step}
                    </li>
                  ))}
                </ol>
              </div>

              {/* Step 4: GitHub Pages */}
              <div>
                <div className="flex items-center gap-2 mb-3">
                  <span className="w-6 h-6 rounded-full bg-gray-700 text-white text-xs font-bold flex items-center justify-center shrink-0">4</span>
                  <h3 className="font-semibold text-foreground text-sm">Option C — GitHub Pages (static)</h3>
                </div>
                <ol className="flex flex-col gap-2 text-sm text-muted-foreground">
                  {[
                    'Run `npm run build` to generate the /dist folder.',
                    'Push /dist contents to a `gh-pages` branch.',
                    'In repo Settings → Pages, set source to `gh-pages` branch.',
                    'Note: GitHub Pages doesn\'t support dynamic routing; add a 404.html redirect if needed.',
                  ].map((step, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-gray-500 shrink-0" />
                      {step}
                    </li>
                  ))}
                </ol>
              </div>

              {/* Tip */}
              <div className="bg-indigo-500/10 border border-indigo-500/20 rounded-xl p-4 text-sm text-indigo-600 dark:text-indigo-400">
                <strong className="font-semibold">Pro tip:</strong> Use the published URL (<span className="font-mono text-xs">/u/{pageData.projectHandle}/{slug}</span>) for a zero-config live preview hosted directly on VibeBuilder's infrastructure — no deployment needed.
              </div>
            </div>

            {/* Modal Footer */}
            <div className="px-6 py-4 border-t border-border flex justify-between items-center shrink-0 bg-muted/20">
              <button
                onClick={handleDownloadProject}
                className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors"
              >
                <Download className="w-4 h-4" /> Download export file
              </button>
              <Button
                size="sm"
                className="bg-indigo-600 hover:bg-indigo-700 text-white h-8 text-xs font-semibold"
                onClick={() => setShowDeployModal(false)}
              >
                Got it
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default PageEditor;
