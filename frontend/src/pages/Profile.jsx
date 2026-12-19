import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  User,
  Mail,
  Calendar,
  Lock,
  Loader2,
  LogOut,
  Moon,
  Sun,
  CheckCircle2,
  ListTodo,
} from 'lucide-react';
import toast from 'react-hot-toast';
import AppLayout from '../components/AppLayout';
import { useAuth } from '../hooks/useAuth';
import { useTheme } from '../context/ThemeContext';
import authService from '../services/authService';
import taskService from '../services/taskService';
import { getErrorMessage } from '../services/api';
import { formatDate } from '../utils/dateUtils';
import { getInitials } from '../utils/taskStyles';

const Profile = () => {
  const { user, updateUser, logout } = useAuth();
  const { isDark, toggleTheme } = useTheme();
  const navigate = useNavigate();

  const [name, setName] = useState(user?.name || '');
  const [nameError, setNameError] = useState('');
  const [savingProfile, setSavingProfile] = useState(false);

  const [passwordForm, setPasswordForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmNewPassword: '',
  });
  const [passwordErrors, setPasswordErrors] = useState({});
  const [savingPassword, setSavingPassword] = useState(false);

  const [summary, setSummary] = useState({ totalTasks: 0, completedTasks: 0, completionPercentage: 0 });

  useEffect(() => {
    setName(user?.name || '');
  }, [user]);

  useEffect(() => {
    const loadSummary = async () => {
      try {
        const data = await taskService.getStats();
        setSummary({
          totalTasks: data.stats.totalTasks,
          completedTasks: data.stats.completedTasks,
          completionPercentage: data.stats.completionPercentage,
        });
      } catch {
        // Keep defaults quietly if stats fail on profile page
      }
    };
    loadSummary();
  }, []);

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    if (!name.trim() || name.trim().length < 2) {
      setNameError('Full name must be at least 2 characters');
      return;
    }

    setNameError('');
    setSavingProfile(true);
    try {
      const data = await authService.updateProfile({ name: name.trim() });
      updateUser(data.user);
      toast.success('Profile updated successfully');
    } catch (error) {
      toast.error(getErrorMessage(error, 'Failed to update profile'));
    } finally {
      setSavingProfile(false);
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    const nextErrors = {};
    if (!passwordForm.currentPassword) {
      nextErrors.currentPassword = 'Current password is required';
    }
    if (!passwordForm.newPassword || passwordForm.newPassword.length < 6) {
      nextErrors.newPassword = 'New password must be at least 6 characters';
    }
    if (passwordForm.newPassword !== passwordForm.confirmNewPassword) {
      nextErrors.confirmNewPassword = 'New passwords do not match';
    }

    setPasswordErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setSavingPassword(true);
    try {
      await authService.changePassword(passwordForm);
      setPasswordForm({ currentPassword: '', newPassword: '', confirmNewPassword: '' });
      toast.success('Password changed successfully');
    } catch (error) {
      toast.error(getErrorMessage(error, 'Failed to change password'));
    } finally {
      setSavingPassword(false);
    }
  };

  const handleLogout = () => {
    logout();
    toast.success('Signed out successfully');
    navigate('/login');
  };

  return (
    <AppLayout
      title="Profile & Settings"
      subtitle="Manage your account details, security, and workspace preferences."
    >
      <div className="mx-auto max-w-4xl space-y-6">
        {/* Account Overview Card */}
        <section className="card p-6">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-4">
              <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-600 to-blue-600 text-xl font-bold text-white shadow-sm">
                {getInitials(user?.name)}
              </div>
              <div>
                <h2 className="text-xl font-bold text-slate-900 dark:text-white">
                  {user?.name}
                </h2>
                <p className="flex items-center gap-1.5 text-sm text-slate-500 dark:text-slate-400">
                  <Mail className="h-3.5 w-3.5" />
                  <span>{user?.email}</span>
                </p>
                <p className="mt-1 flex items-center gap-1.5 text-xs text-slate-400 dark:text-slate-500">
                  <Calendar className="h-3.5 w-3.5" />
                  <span>Member since {formatDate(user?.createdAt)}</span>
                </p>
              </div>
            </div>

            <div className="flex items-center gap-4 rounded-xl bg-slate-50 px-4 py-3 dark:bg-slate-800/60">
              <div className="text-center">
                <div className="flex items-center justify-center gap-1 text-lg font-bold text-slate-900 dark:text-white">
                  <ListTodo className="h-4 w-4 text-indigo-500" />
                  <span>{summary.totalTasks}</span>
                </div>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">Tasks</p>
              </div>
              <div className="h-8 w-px bg-slate-200 dark:bg-slate-700" />
              <div className="text-center">
                <div className="flex items-center justify-center gap-1 text-lg font-bold text-emerald-600 dark:text-emerald-400">
                  <CheckCircle2 className="h-4 w-4" />
                  <span>{summary.completedTasks}</span>
                </div>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">Done</p>
              </div>
              <div className="h-8 w-px bg-slate-200 dark:bg-slate-700" />
              <div className="text-center">
                <p className="text-lg font-bold text-indigo-600 dark:text-indigo-400">
                  {summary.completionPercentage}%
                </p>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">Rate</p>
              </div>
            </div>
          </div>
        </section>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          {/* Edit Profile Form */}
          <section className="card p-6">
            <div className="mb-4 flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 dark:bg-indigo-500/15 dark:text-indigo-400">
                <User className="h-4 w-4" />
              </div>
              <div>
                <h3 className="text-base font-semibold text-slate-900 dark:text-white">
                  Personal Information
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Update your display name
                </p>
              </div>
            </div>

            <form onSubmit={handleSaveProfile} className="space-y-4">
              <div>
                <label
                  htmlFor="profile-name"
                  className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-300"
                >
                  Full Name
                </label>
                <input
                  id="profile-name"
                  type="text"
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value);
                    if (nameError) setNameError('');
                  }}
                  className={`input-field ${nameError ? 'border-rose-500' : ''}`}
                />
                {nameError && (
                  <p className="mt-1 text-xs text-rose-600 dark:text-rose-400">{nameError}</p>
                )}
              </div>

              <div>
                <label
                  htmlFor="profile-email"
                  className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-300"
                >
                  Email Address
                </label>
                <input
                  id="profile-email"
                  type="email"
                  value={user?.email || ''}
                  disabled
                  className="input-field cursor-not-allowed bg-slate-100 opacity-75 dark:bg-slate-800/50"
                />
                <p className="mt-1 text-xs text-slate-400">Email cannot be changed.</p>
              </div>

              <button type="submit" disabled={savingProfile} className="btn-primary">
                {savingProfile && <Loader2 className="h-4 w-4 animate-spin" />}
                <span>Save Changes</span>
              </button>
            </form>
          </section>

          {/* Change Password Form */}
          <section className="card p-6">
            <div className="mb-4 flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-50 text-amber-600 dark:bg-amber-500/15 dark:text-amber-400">
                <Lock className="h-4 w-4" />
              </div>
              <div>
                <h3 className="text-base font-semibold text-slate-900 dark:text-white">
                  Security & Password
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Keep your account protected
                </p>
              </div>
            </div>

            <form onSubmit={handleChangePassword} className="space-y-4">
              <div>
                <label
                  htmlFor="currentPassword"
                  className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-300"
                >
                  Current Password
                </label>
                <input
                  id="currentPassword"
                  type="password"
                  value={passwordForm.currentPassword}
                  onChange={(e) =>
                    setPasswordForm((prev) => ({ ...prev, currentPassword: e.target.value }))
                  }
                  className={`input-field ${passwordErrors.currentPassword ? 'border-rose-500' : ''}`}
                />
                {passwordErrors.currentPassword && (
                  <p className="mt-1 text-xs text-rose-600 dark:text-rose-400">
                    {passwordErrors.currentPassword}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="newPassword"
                  className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-300"
                >
                  New Password
                </label>
                <input
                  id="newPassword"
                  type="password"
                  value={passwordForm.newPassword}
                  onChange={(e) =>
                    setPasswordForm((prev) => ({ ...prev, newPassword: e.target.value }))
                  }
                  className={`input-field ${passwordErrors.newPassword ? 'border-rose-500' : ''}`}
                />
                {passwordErrors.newPassword && (
                  <p className="mt-1 text-xs text-rose-600 dark:text-rose-400">
                    {passwordErrors.newPassword}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="confirmNewPassword"
                  className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-300"
                >
                  Confirm New Password
                </label>
                <input
                  id="confirmNewPassword"
                  type="password"
                  value={passwordForm.confirmNewPassword}
                  onChange={(e) =>
                    setPasswordForm((prev) => ({ ...prev, confirmNewPassword: e.target.value }))
                  }
                  className={`input-field ${passwordErrors.confirmNewPassword ? 'border-rose-500' : ''}`}
                />
                {passwordErrors.confirmNewPassword && (
                  <p className="mt-1 text-xs text-rose-600 dark:text-rose-400">
                    {passwordErrors.confirmNewPassword}
                  </p>
                )}
              </div>

              <button type="submit" disabled={savingPassword} className="btn-primary">
                {savingPassword && <Loader2 className="h-4 w-4 animate-spin" />}
                <span>Update Password</span>
              </button>
            </form>
          </section>
        </div>

        {/* Preferences & Sign Out */}
        <section className="card flex flex-col gap-4 p-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300">
              {isDark ? <Moon className="h-5 w-5" /> : <Sun className="h-5 w-5" />}
            </div>
            <div>
              <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                Appearance
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Currently using {isDark ? 'Dark' : 'Light'} mode
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button type="button" onClick={toggleTheme} className="btn-secondary">
              {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
              <span>Switch to {isDark ? 'Light' : 'Dark'} Mode</span>
            </button>
            <button type="button" onClick={handleLogout} className="btn-danger">
              <LogOut className="h-4 w-4" />
              <span>Sign Out</span>
            </button>
          </div>
        </section>
      </div>
    </AppLayout>
  );
};

export default Profile;
