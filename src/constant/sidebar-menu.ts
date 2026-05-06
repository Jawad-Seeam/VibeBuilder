import { MenuItem } from '../models/sidebar';

const createMenuItem = (
  id: string,
  name: string,
  path: string,
  icon?: MenuItem['icon'],
  options: Partial<Omit<MenuItem, 'id' | 'name' | 'path' | 'icon'>> = {}
): MenuItem => ({
  id,
  name,
  path,
  icon,
  ...options,
});

export const menuItems: MenuItem[] = [
  createMenuItem('vibebuilder', 'VibeBuilder', '/vibebuilder/projects', 'Server', {
    isIntegrated: true,
  }),
  createMenuItem('iam', 'Team', '/identity-management', 'Users', {
    isIntegrated: true,
  }),
  createMenuItem('debug-gateway', 'Debug Gateway', '/debug/gateway', 'Plug', {
    isIntegrated: true,
  }),
];
