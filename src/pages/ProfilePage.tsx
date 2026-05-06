import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useGetAccount, useUpdateAccount } from '@/modules/profile/hooks/use-account';
import { useAuthStore } from '@/state/store/auth';
import { useSignoutMutation } from '@/modules/auth/hooks/use-auth';
import { Button } from '@/components/ui-kit/button';
import { Input } from '@/components/ui-kit/input';
import { 
  LogOut, Save, Shield, User, Mail, ShieldAlert, 
  Home, ArrowLeft, Settings, Edit2
} from 'lucide-react';
import DummyProfile from '@/assets/images/dummy_profile.png';

export const ProfilePage = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { data, isLoading } = useGetAccount();
  const { logout } = useAuthStore();
  const { mutateAsync: signout } = useSignoutMutation();
  const { mutate: updateAccount, isPending: isUpdating } = useUpdateAccount({
    onSuccess: () => setIsEditing(false)
  });

  const [isEditing, setIsEditing] = useState(false);
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');

  // Sync state when data loads
  useEffect(() => {
    if (data && !isEditing) {
      setFirstName(data.firstName || '');
      setLastName(data.lastName || '');
    }
  }, [data, isEditing]);

  const handleLogout = async () => {
    try {
      const res = await signout();
      if (res.isSuccess) {
        logout();
        navigate('/');
      }
    } catch (e) {
      /* empty */
    }
  };

  const handleSave = () => {
    if (!firstName.trim() || !lastName.trim()) return;
    updateAccount({ 
      firstName, 
      lastName, 
      profileImageUrl: data?.profileImageUrl,
      memberships: data?.memberships || [] 
    });
  };

  const handleCancel = () => {
    setFirstName(data?.firstName || '');
    setLastName(data?.lastName || '');
    setIsEditing(false);
  };

  if (isLoading) {
    return (
      <div className="max-w-4xl mx-auto w-full flex flex-col gap-8 animate-pulse p-4 sm:p-8">
        <div className="h-10 bg-gray-200 dark:bg-gray-800 rounded w-1/4" />
        <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl p-8 h-64" />
      </div>
    );
  }

  const profileImageUrl = data?.profileImageUrl || DummyProfile;
  const email = data?.email || '';

  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64String = reader.result as string;
        updateAccount({ 
          firstName, 
          lastName, 
          profileImageUrl: base64String,
          memberships: data?.memberships || [] 
        });
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <div className="max-w-3xl mx-auto w-full flex flex-col gap-6 sm:gap-8 pb-12 animate-in fade-in duration-500">
      
      {/* Top Navigation Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-border pb-4 gap-4">
        <div className="flex items-center gap-2 text-sm text-muted-foreground font-medium">
          <Link to="/" className="hover:text-foreground transition-colors flex items-center gap-1.5">
            <Home className="w-4 h-4" /> Home
          </Link>
          <span className="text-border">/</span>
          <span className="text-foreground bg-muted px-2.5 py-1 rounded-md text-xs tracking-wide">
            Profile Settings
          </span>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={() => navigate(-1)} className="text-xs h-8">
            <ArrowLeft className="w-3.5 h-3.5 mr-1.5" /> Back
          </Button>
        </div>
      </div>

      {/* Page Header */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold text-foreground tracking-tight">Account Settings</h1>
        <p className="text-muted-foreground mt-1.5 text-sm sm:text-base">Manage your personal information and security preferences.</p>
      </div>

      {/* Main Profile Card */}
      <div className="bg-card border border-border rounded-xl overflow-hidden shadow-sm transition-all hover:shadow-md">
        <div className="border-b border-border p-6 sm:p-8 bg-muted/50 flex flex-col sm:flex-row items-start sm:items-center gap-6">
          <div className="relative group">
            <img 
              src={profileImageUrl} 
              alt="Profile" 
              className="w-20 h-20 sm:w-24 sm:h-24 rounded-full object-cover border-2 border-background shadow-sm transition-transform group-hover:scale-105"
            />
            <label className="absolute bottom-0 right-0 w-7 h-7 sm:w-8 sm:h-8 bg-card border border-border rounded-full flex items-center justify-center cursor-pointer shadow-sm hover:bg-accent transition-colors">
              <span className="text-xs sm:text-sm">📷</span>
              <input type="file" accept="image/*" className="hidden" onChange={handleAvatarChange} />
            </label>
          </div>
          <div className="flex-1">
            <h2 className="text-xl sm:text-2xl font-bold text-foreground">{data?.firstName} {data?.lastName}</h2>
            <p className="text-sm text-muted-foreground flex items-center gap-1.5 mt-1">
              <Mail className="w-3.5 h-3.5" />
              {email}
            </p>
          </div>
          <div className="inline-flex items-center gap-1.5 bg-indigo-50 dark:bg-indigo-500/10 border border-indigo-100 dark:border-indigo-500/20 text-indigo-700 dark:text-indigo-400 px-3 py-1.5 rounded-full text-xs font-semibold self-start sm:self-auto">
            <Shield className="w-3.5 h-3.5" />
            Pro Plan
          </div>
        </div>

        <div className="p-6 sm:p-8 flex flex-col gap-6">
          <div className="flex items-center justify-between mb-2">
            <h3 className="font-semibold text-foreground flex items-center gap-2">
              <User className="w-4 h-4 text-muted-foreground" />
              Personal Information
            </h3>
            {!isEditing ? (
              <Button variant="ghost" size="sm" onClick={() => setIsEditing(true)} className="text-indigo-500 hover:text-indigo-600 hover:bg-indigo-500/10">
                <Edit2 className="w-3.5 h-3.5 mr-1.5" /> Edit Details
              </Button>
            ) : null}
          </div>

          <div className="grid sm:grid-cols-2 gap-6">
            <div className="flex flex-col gap-2">
              <label className="text-sm font-medium text-foreground">First Name</label>
              <Input 
                value={firstName} 
                onChange={(e) => setFirstName(e.target.value)}
                disabled={!isEditing || isUpdating}
                className={`transition-colors ${!isEditing ? 'bg-muted/50 border-transparent text-muted-foreground' : 'bg-background border-border focus-visible:ring-indigo-500'}`}
              />
            </div>
            <div className="flex flex-col gap-2">
              <label className="text-sm font-medium text-foreground">Last Name</label>
              <Input 
                value={lastName} 
                onChange={(e) => setLastName(e.target.value)}
                disabled={!isEditing || isUpdating}
                className={`transition-colors ${!isEditing ? 'bg-muted/50 border-transparent text-muted-foreground' : 'bg-background border-border focus-visible:ring-indigo-500'}`}
              />
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <label className="text-sm font-medium text-foreground">Email Address</label>
            <Input 
              value={email} 
              disabled 
              className="bg-muted/50 border-transparent text-muted-foreground cursor-not-allowed"
            />
            <p className="text-xs text-muted-foreground mt-1">Your email address is used for authentication and cannot be changed here.</p>
          </div>

          {/* Inline Edit Actions */}
          {isEditing && (
            <div className="flex items-center justify-end gap-3 pt-4 mt-2 border-t border-border">
              <Button variant="ghost" onClick={handleCancel} disabled={isUpdating} className="text-muted-foreground">
                Cancel
              </Button>
              <Button 
                onClick={handleSave} 
                disabled={isUpdating || !firstName.trim() || !lastName.trim()} 
                className="bg-indigo-600 hover:bg-indigo-700 text-white min-w-[100px]"
              >
                {isUpdating ? 'Saving...' : 'Save Changes'}
              </Button>
            </div>
          )}
        </div>
      </div>

      {/* Preferences Card */}
      <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl overflow-hidden shadow-sm transition-all hover:shadow-md">
        <div className="border-b border-gray-100 dark:border-gray-800 p-6 bg-gray-50/50 dark:bg-gray-800/50">
          <h3 className="font-semibold text-gray-900 dark:text-white flex items-center gap-2">
            <Settings className="w-4 h-4 text-indigo-500" />
            Preferences
          </h3>
        </div>
        <div className="p-6 flex flex-col gap-4">
          <div className="flex items-center justify-between py-2">
            <div>
              <div className="font-medium text-sm text-gray-900 dark:text-white">Email Notifications</div>
              <div className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">Receive updates about your projects and account.</div>
            </div>
            <Button variant="outline" size="sm" className="text-xs h-8" disabled>Subscribed</Button>
          </div>
        </div>
      </div>

      {/* Security Preferences Card */}
      <div className="bg-card border border-border rounded-xl overflow-hidden shadow-sm transition-all hover:shadow-md">
        <div className="border-b border-border p-6 bg-muted/50">
          <h3 className="font-semibold text-foreground flex items-center gap-2">
            <ShieldAlert className="w-4 h-4 text-indigo-500" />
            Security & Authentication
          </h3>
        </div>
        <div className="p-6 flex flex-col gap-4">
          <div className="flex items-center justify-between py-2 border-b border-border pb-4">
            <div>
              <div className="font-medium text-sm text-foreground">Change Password</div>
              <div className="text-xs text-muted-foreground mt-0.5">Update your password to keep your account secure.</div>
            </div>
            <Button variant="outline" size="sm" className="text-xs h-8 border-border text-foreground">Update</Button>
          </div>
          <div className="flex items-center justify-between py-2">
            <div>
              <div className="font-medium text-sm text-foreground">Two-Factor Authentication</div>
              <div className="text-xs text-muted-foreground mt-0.5">Add an extra layer of security to your account.</div>
            </div>
            <Button variant="outline" size="sm" className="text-xs h-8 text-muted-foreground border-border cursor-not-allowed">Coming Soon</Button>
          </div>
        </div>
      </div>

      {/* Danger Zone Actions */}
      <div className="flex items-center justify-end pt-4 mb-8 border-t border-border">
        <Button 
          variant="outline" 
          className="text-red-600 hover:text-red-700 hover:bg-red-500/10 border-red-900/20 transition-colors"
          onClick={handleLogout}
        >
          <LogOut className="w-4 h-4 mr-2" />
          Log out everywhere
        </Button>
      </div>
    </div>
  );
};
