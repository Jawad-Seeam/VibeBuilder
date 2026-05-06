import { Outlet, useLocation } from 'react-router-dom';
import { SidebarTrigger, useSidebar } from '@/components/ui-kit/sidebar';
import { Menubar, MenubarMenu, MenubarTrigger } from '@/components/ui-kit/menubar';
import { Button } from '@/components/ui-kit/button';
import { Bell } from 'lucide-react';
import {
  AppSidebar,
  Notification,
  useGetNotifications,
  ProfileMenu,
  ThemeSwitcher
} from '@/components/core';
import { ArrowLeft, Home as HomeIcon } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

type NotificationsData = {
  notifications: any[];
  unReadNotificationsCount: number;
  totalNotificationsCount: number;
};

export const MainLayout = () => {
  const { open, isMobile } = useSidebar();
  const { pathname } = useLocation();
  const navigate = useNavigate();

  const { data: notificationsData } = useGetNotifications({
    Page: 0,
    PageSize: 10,
  });

  const notifications: NotificationsData = notificationsData ?? {
    notifications: [],
    unReadNotificationsCount: 0,
    totalNotificationsCount: 0,
  };

  const getMarginClass = () => {
    if (isMobile) return 'ml-0';
    return open ? 'ml-[var(--sidebar-width)]' : 'ml-16';
  };

  const marginClass = getMarginClass();

  return (
    <div className="flex w-full min-h-screen relative">
      <div className="absolute left-0 top-0 h-full">
        <AppSidebar />
      </div>

      <div
        className={`flex flex-col w-full h-full ${marginClass} transition-[margin-left] duration-300 ease-in-out`}
      >
        <div className="sticky bg-card z-20 top-0 border-b py-2 px-4 sm:px-6 md:px-8 flex justify-between items-center w-full">
          <div className="flex items-center gap-2">
            <SidebarTrigger className="pl-0" />
            <div className="hidden sm:flex items-center gap-1 border-l border-border pl-2 ml-2">
              <Button variant="ghost" size="sm" onClick={() => navigate(-1)} className="text-muted-foreground hover:text-foreground">
                <ArrowLeft className="w-4 h-4 mr-1.5" /> Back
              </Button>
              <Button variant="ghost" size="sm" onClick={() => navigate('/')} className="text-muted-foreground hover:text-foreground">
                <HomeIcon className="w-4 h-4 mr-1.5" /> Home
              </Button>
            </div>
          </div>
          <div className="flex justify-between items-center gap-1 sm:gap-2 md:gap-4">
            <Menubar className="border-none p-0">
              <MenubarMenu>
                <MenubarTrigger
                  asChild
                  className="cursor-pointer focus:bg-transparent data-[state=open]:bg-transparent p-0"
                >
                  <div className="relative">
                    <Button variant="ghost" size="icon" className="rounded-full hover:bg-muted">
                      <Bell className="!w-5 !h-5 text-medium-emphasis" />
                    </Button>
                    {notifications.unReadNotificationsCount > 0 && (
                      <div className="w-2 h-2 bg-error rounded-full absolute top-[13px] right-[20px]" />
                    )}
                  </div>
                </MenubarTrigger>
                <Notification />
              </MenubarMenu>
            </Menubar>
            <ThemeSwitcher />
            <ProfileMenu />
          </div>
        </div>
        <div
          className={`flex h-full bg-surface p-4 sm:p-6 md:p-8 ${open && !isMobile ? 'w-[calc(100dvw-var(--sidebar-width))]' : 'w-full'}`}
        >
          <Outlet />
        </div>
      </div>
    </div>
  );
};
