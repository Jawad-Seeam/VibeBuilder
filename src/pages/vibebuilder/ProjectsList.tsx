import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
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

const GET_PROJECTS_QUERY = `
query($where: ProjectFilterInput!) {
  getProjects(where: $where, paging: { pageNo: 1, pageSize: 50 }) {
    items {
      ItemId
      name
      ownerId
      handle
    }
  }
}
`;

const INSERT_PROJECT_MUTATION = `
mutation($input: ProjectInsertInput!) {
  insertProject(input: $input) {
    acknowledged
    itemId
    message
  }
}
`;

export const ProjectsList = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const ownerId = useOwnerId();
  
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [newName, setNewName] = useState('');
  const [newHandle, setNewHandle] = useState('');
  const [creating, setCreating] = useState(false);
  const [createError, setCreateError] = useState<string | null>(null);

  const fetchProjects = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await gql<{ getProjects: { items: Project[] } }>(GET_PROJECTS_QUERY, {
        where: { ownerId: { eq: ownerId } },
      });
      setProjects(data?.getProjects?.items || []);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (ownerId) {
      fetchProjects();
    }
  }, [ownerId]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName || !newHandle) return;

    try {
      setCreating(true);
      setCreateError(null);
      
      await gql(INSERT_PROJECT_MUTATION, {
        input: {
          name: newName,
          handle: newHandle,
          ownerId: ownerId,
        },
      });
      
      setNewName('');
      setNewHandle('');
      await fetchProjects();
    } catch (err: any) {
      setCreateError(err.message);
    } finally {
      setCreating(false);
    }
  };

  return (
    <div className="flex flex-col gap-8 w-full max-w-5xl mx-auto py-10 px-6 animate-in fade-in duration-300">
      <div className="flex items-center justify-between pb-4 border-b border-border">
        <h1 className="text-3xl font-semibold tracking-tight text-foreground">Projects</h1>
      </div>

      <div className="bg-card rounded-xl border border-border shadow-sm overflow-hidden hover:shadow-md transition-shadow">
        <div className="px-6 py-5 border-b border-border bg-muted/50">
          <h2 className="text-lg font-semibold text-foreground">Create New Project</h2>
        </div>
        <div className="p-6">
          <form onSubmit={handleCreate} className="flex flex-col sm:flex-row gap-4 items-end">
            <div className="flex-1 w-full">
              <label className="text-sm font-medium text-foreground mb-1.5 block">Project Name</label>
              <Input 
                value={newName} 
                onChange={(e) => setNewName(e.target.value)} 
                placeholder="e.g. My Portfolio"
                className="bg-muted/50 focus:bg-background transition-colors"
                required
              />
            </div>
            <div className="flex-1 w-full">
              <label className="text-sm font-medium text-foreground mb-1.5 block">Project Handle</label>
              <Input 
                value={newHandle} 
                onChange={(e) => setNewHandle(e.target.value)} 
                placeholder="e.g. my-portfolio"
                className="bg-muted/50 focus:bg-background transition-colors"
                required
              />
            </div>
            <Button type="submit" disabled={creating || !newName || !newHandle} className="h-10 bg-indigo-600 hover:bg-indigo-700 text-white w-full sm:w-auto">
              {creating ? 'Creating...' : 'Create Project'}
            </Button>
          </form>
          {createError && <p className="text-sm text-red-500 mt-3 bg-red-50 p-2 rounded-md border border-red-100">{createError}</p>}
        </div>
      </div>

      <div className="bg-card rounded-xl border border-border shadow-sm overflow-hidden hover:shadow-md transition-shadow">
        <div className="px-6 py-5 border-b border-border bg-muted/50">
          <h2 className="text-lg font-semibold text-foreground">Your Projects</h2>
        </div>
        <div className="p-0">
          {loading ? (
            <div className="p-8 text-center text-muted-foreground text-sm">Loading projects...</div>
          ) : error ? (
            <div className="m-6 bg-red-50/50 text-red-600 p-4 rounded-lg border border-red-100">
              <p className="font-medium text-sm">Error loading projects</p>
              <pre className="text-xs mt-1 text-red-500">{error}</pre>
            </div>
          ) : projects.length === 0 ? (
            <div className="p-12 text-center flex flex-col items-center justify-center">
              <div className="w-12 h-12 bg-muted/50 rounded-full flex items-center justify-center mb-3">
                <span className="text-muted-foreground">📁</span>
              </div>
              <p className="text-muted-foreground text-sm">No projects found. Create your first one above!</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left whitespace-nowrap">
                <thead className="bg-muted/50 text-muted-foreground border-b border-border">
                  <tr>
                    <th className="px-6 py-3.5 font-medium">Name</th>
                    <th className="px-6 py-3.5 font-medium">Handle</th>
                    <th className="px-6 py-3.5 font-medium text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {projects.map((project) => (
                    <tr key={project.ItemId} className="hover:bg-muted/30 transition-colors group">
                      <td className="px-6 py-4 font-medium text-foreground">{project.name}</td>
                      <td className="px-6 py-4">
                        <span className="inline-flex items-center px-2 py-1 rounded bg-muted text-muted-foreground font-mono text-xs">
                          {project.handle}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <Button 
                          variant="ghost" 
                          size="sm"
                          className="text-indigo-600 hover:text-indigo-500 hover:bg-indigo-500/10 font-medium opacity-0 group-hover:opacity-100 transition-opacity"
                          onClick={() => navigate(`/vibebuilder/projects/${project.ItemId}/pages`)}
                        >
                          Open Project &rarr;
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
    </div>
  );
};

export default ProjectsList;
