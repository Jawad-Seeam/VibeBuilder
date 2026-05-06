import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { gql } from '@/lib/gateway';
import { useOwnerId } from '@/lib/currentUser';
import { Button } from '@/components/ui-kit/button';
import { Input } from '@/components/ui-kit/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui-kit/card';

interface Project {
  ItemId: string;
  name: string;
  ownerId: string;
  handle: string;
}

interface PageItem {
  ItemId: string;
  title: string;
  slug: string;
  projectHandle: string;
  published: boolean;
}

const GET_PROJECT_QUERY = `
query($where: ProjectFilterInput!) {
  getProjects(where: $where, paging: { pageNo: 1, pageSize: 1 }) {
    items {
      ItemId
      name
      ownerId
      handle
    }
  }
}
`;

const GET_PAGES_QUERY = `
query($where: PageFilterInput!) {
  getPages(where: $where, paging: { pageNo: 1, pageSize: 50 }) {
    items {
      ItemId
      title
      slug
      projectHandle
      published
    }
  }
}
`;

const INSERT_PAGE_MUTATION = `
mutation($input: PageInsertInput!) {
  insertPage(input: $input) {
    acknowledged
    itemId
    message
  }
}
`;

export const ProjectPages = () => {
  const { projectId } = useParams<{ projectId: string }>();
  const navigate = useNavigate();
  const ownerId = useOwnerId();

  const [project, setProject] = useState<Project | null>(null);
  const [pages, setPages] = useState<PageItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [newTitle, setNewTitle] = useState('');
  const [newSlug, setNewSlug] = useState('');
  const [creating, setCreating] = useState(false);
  const [createError, setCreateError] = useState<string | null>(null);

  const fetchProjectAndPages = async () => {
    if (!projectId || !ownerId) return;
    try {
      setLoading(true);
      setError(null);
      
      // 1. Fetch Project to verify ownership and get projectHandle
      const projData = await gql<{ getProjects: { items: Project[] } }>(GET_PROJECT_QUERY, {
        where: { 
          ItemId: { eq: projectId },
          ownerId: { eq: ownerId }
        },
      });
      
      const foundProject = projData?.getProjects?.items?.[0];
      if (!foundProject) {
        setError('Project not found or you do not have permission to view it.');
        return;
      }
      setProject(foundProject);

      // 2. Fetch Pages for this project
      const pagesData = await gql<{ getPages: { items: PageItem[] } }>(GET_PAGES_QUERY, {
        where: {
          projectHandle: { eq: foundProject.handle },
          // Include ownerId if the schema requires it for isolation (assuming it does)
          ownerId: { eq: ownerId }
        },
      });
      setPages(pagesData?.getPages?.items || []);

    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProjectAndPages();
  }, [projectId, ownerId]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle || !newSlug || !project) return;

    try {
      setCreating(true);
      setCreateError(null);
      
      await gql(INSERT_PAGE_MUTATION, {
        input: {
          title: newTitle,
          slug: newSlug,
          projectHandle: project.handle,
          ownerId: ownerId,
          projectId: project.ItemId, // Including just in case schema needs it
          published: false,
          layoutJson: JSON.stringify({ version: 1, blocks: [] }),
        },
      });
      
      setNewTitle('');
      setNewSlug('');
      await fetchProjectAndPages();
    } catch (err: any) {
      setCreateError(err.message);
    } finally {
      setCreating(false);
    }
  };

  return (
    <div className="flex flex-col gap-8 w-full max-w-5xl mx-auto py-10 px-6 animate-in fade-in duration-300">
      <div className="flex items-center gap-4 pb-4 border-b border-border">
        <Button variant="ghost" className="text-muted-foreground hover:text-foreground -ml-2" onClick={() => navigate('/vibebuilder/projects')}>
          &larr; Back
        </Button>
        <h1 className="text-3xl font-semibold tracking-tight text-foreground">
          {project ? `Pages for ${project.name}` : 'Project Pages'}
        </h1>
      </div>

      {loading ? (
        <p className="text-muted-foreground italic">Loading...</p>
      ) : error ? (
        <div className="bg-destructive/10 text-destructive p-4 rounded-md">
          <p className="font-semibold">Error</p>
          <pre className="text-sm mt-2 whitespace-pre-wrap">{error}</pre>
        </div>
      ) : project ? (
        <>
          <div className="bg-card rounded-xl border border-border shadow-sm overflow-hidden hover:shadow-md transition-shadow">
            <div className="px-6 py-5 border-b border-border bg-muted/50">
              <h2 className="text-lg font-semibold text-foreground">Create New Page</h2>
            </div>
            <div className="p-6">
              <form onSubmit={handleCreate} className="flex flex-col sm:flex-row gap-4 items-end">
                <div className="flex-1 w-full">
                  <label className="text-sm font-medium text-foreground mb-1.5 block">Page Title</label>
                  <Input 
                    value={newTitle} 
                    onChange={(e) => setNewTitle(e.target.value)} 
                    placeholder="e.g. About Us"
                    className="bg-muted/50 focus:bg-background transition-colors"
                    required
                  />
                </div>
                <div className="flex-1 w-full">
                  <label className="text-sm font-medium text-foreground mb-1.5 block">Page Slug</label>
                  <Input 
                    value={newSlug} 
                    onChange={(e) => setNewSlug(e.target.value)} 
                    placeholder="e.g. about"
                    className="bg-muted/50 focus:bg-background transition-colors"
                    required
                  />
                </div>
                <Button type="submit" disabled={creating || !newTitle || !newSlug} className="h-10 bg-indigo-600 hover:bg-indigo-700 text-white w-full sm:w-auto">
                  {creating ? 'Creating...' : 'Create Page'}
                </Button>
              </form>
              {createError && <p className="text-sm text-red-500 mt-3 bg-red-50 p-2 rounded-md border border-red-100">{createError}</p>}
            </div>
          </div>

          <div className="bg-card rounded-xl border border-border shadow-sm overflow-hidden hover:shadow-md transition-shadow">
            <div className="px-6 py-5 border-b border-border bg-muted/50">
              <h2 className="text-lg font-semibold text-foreground">Pages List</h2>
            </div>
            <div className="p-0">
              {pages.length === 0 ? (
                <div className="p-12 text-center flex flex-col items-center justify-center">
                  <div className="w-12 h-12 bg-muted/50 rounded-full flex items-center justify-center mb-3">
                    <span className="text-muted-foreground">📄</span>
                  </div>
                  <p className="text-muted-foreground text-sm">No pages found in this project. Create one above!</p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm text-left whitespace-nowrap">
                    <thead className="bg-muted/50 text-muted-foreground border-b border-border">
                      <tr>
                        <th className="px-6 py-3.5 font-medium">Title</th>
                        <th className="px-6 py-3.5 font-medium">Slug</th>
                        <th className="px-6 py-3.5 font-medium">Status</th>
                        <th className="px-6 py-3.5 font-medium text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border">
                      {pages.map((page) => (
                        <tr key={page.ItemId} className="hover:bg-muted/30 transition-colors group">
                          <td className="px-6 py-4 font-medium text-foreground">{page.title}</td>
                          <td className="px-6 py-4">
                            <span className="inline-flex items-center px-2 py-1 rounded bg-muted text-muted-foreground font-mono text-xs">
                              {page.slug}
                            </span>
                          </td>
                          <td className="px-6 py-4">
                            <span className={`inline-flex items-center px-2 py-1 rounded-md text-xs font-medium border ${page.published ? 'bg-green-50 text-green-700 border-green-200' : 'bg-yellow-50 text-yellow-700 border-yellow-200'}`}>
                              {page.published ? 'Published' : 'Draft'}
                            </span>
                          </td>
                          <td className="px-6 py-4 text-right flex justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                            <Button 
                              variant="outline" 
                              size="sm"
                              className="text-muted-foreground hover:text-foreground hover:border-border border-border bg-card"
                              onClick={() => navigate(`/vibebuilder/pages/${page.ItemId}/edit`)}
                            >
                              Edit Design
                            </Button>
                            <Button 
                              variant="ghost" 
                              size="sm"
                              className="text-muted-foreground hover:text-foreground hover:bg-muted/50"
                              onClick={() => window.open(`/u/${project.handle}/${page.slug}`, '_blank')}
                            >
                              Public View &nearr;
                            </Button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        </>
      ) : null}
    </div>
  );
};

export default ProjectPages;
