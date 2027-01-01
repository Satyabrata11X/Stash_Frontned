import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  User,
  Lock,
  AlertTriangle,
  LogOut,
  Loader2,
  Save,
  Shield,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { userService } from '../../services/userService';
import { ConfirmDialog } from '../../components/common/Modal';
import {
  extractFieldErrors,
  formatDate,
  getErrorMessage,
  getInitials,
} from '../../utils/format';

export function SettingsPage() {
  const { user, updateUser, logout, refreshProfile } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();

  const [profileForm, setProfileForm] = useState({
    firstName: user?.firstName || '',
    lastName: user?.lastName || '',
  });
  const [profileSaving, setProfileSaving] = useState(false);
  const [profileError, setProfileError] = useState('');
  const [profileFieldErrors, setProfileFieldErrors] = useState({});

  const [passwordForm, setPasswordForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [passwordSaving, setPasswordSaving] = useState(false);
  const [passwordError, setPasswordError] = useState('');
  const [passwordFieldErrors, setPasswordFieldErrors] = useState({});

  const [deactivateOpen, setDeactivateOpen] = useState(false);
  const [deactivating, setDeactivating] = useState(false);

  useEffect(() => {
    refreshProfile()
      .then((fresh) => {
        setProfileForm({
          firstName: fresh.firstName || '',
          lastName: fresh.lastName || '',
        });
      })
      .catch(() => {
        // Keep existing state if offline
      });
  }, [refreshProfile]);

  const handleProfileSave = async (e) => {
    e.preventDefault();
    setProfileError('');
    setProfileFieldErrors({});

    const errors = {};
    if (!profileForm.firstName.trim()) errors.firstName = 'First name is required.';
    if (!profileForm.lastName.trim()) errors.lastName = 'Last name is required.';
    if (Object.keys(errors).length > 0) {
      setProfileFieldErrors(errors);
      return;
    }

    setProfileSaving(true);
    try {
      const updated = await userService.updateMyProfile(profileForm);
      updateUser(updated);
      toast.success('Profile updated successfully.');
    } catch (err) {
      setProfileFieldErrors(extractFieldErrors(err));
      setProfileError(getErrorMessage(err, 'Could not update profile.'));
    } finally {
      setProfileSaving(false);
    }
  };

  const handlePasswordSave = async (e) => {
    e.preventDefault();
    setPasswordError('');
    setPasswordFieldErrors({});

    const errors = {};
    if (!passwordForm.currentPassword) {
      errors.currentPassword = 'Current password is required.';
    }
    if (!passwordForm.newPassword) {
      errors.newPassword = 'New password is required.';
    } else if (
      passwordForm.newPassword.length < 8 ||
      passwordForm.newPassword.length > 72
    ) {
      errors.newPassword = 'New password must contain 8–72 characters.';
    }
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      errors.confirmPassword = 'Passwords do not match.';
    }
    if (Object.keys(errors).length > 0) {
      setPasswordFieldErrors(errors);
      return;
    }

    setPasswordSaving(true);
    try {
      await userService.changePassword({
        currentPassword: passwordForm.currentPassword,
        newPassword: passwordForm.newPassword,
      });
      setPasswordForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
      toast.success('Password changed successfully.');
    } catch (err) {
      setPasswordFieldErrors(extractFieldErrors(err));
      setPasswordError(getErrorMessage(err, 'Could not change password.'));
    } finally {
      setPasswordSaving(false);
    }
  };

  const handleDeactivate = async () => {
    setDeactivating(true);
    try {
      await userService.deactivateMyAccount();
      toast.info('Your account has been deactivated.');
      logout('Your account has been deactivated.');
      navigate('/login', { replace: true });
    } catch (err) {
      toast.error(getErrorMessage(err, 'Could not deactivate account.'));
      setDeactivating(false);
      setDeactivateOpen(false);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login', { replace: true });
  };

  const fullName =
    [user?.firstName, user?.lastName].filter(Boolean).join(' ') || user?.email;

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-[#0F172A]">
          Account &amp; Settings
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Manage your STASH profile, password, and account status.
        </p>
      </div>

      {/* Profile Overview */}
      <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4">
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-[#CCFBF1] text-lg font-bold text-[#0F766E]">
              {getInitials(user?.firstName, user?.lastName, user?.email)}
            </div>
            <div className="min-w-0">
              <h2 className="truncate text-lg font-semibold text-[#0F172A]">
                {fullName}
              </h2>
              <p className="truncate text-sm text-slate-500">{user?.email}</p>
              <div className="mt-1.5 flex flex-wrap items-center gap-2 text-xs text-slate-500">
                <span className="inline-flex items-center gap-1 rounded-full bg-[#CCFBF1]/70 px-2 py-0.5 font-semibold text-[#0F766E]">
                  <Shield className="h-3 w-3" />
                  {user?.role || 'USER'}
                </span>
                {user?.createdAt && (
                  <span>Member since {formatDate(user.createdAt)}</span>
                )}
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            <LogOut className="h-4 w-4" />
            Log out
          </button>
        </div>
      </section>

      {/* Edit Profile */}
      <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs">
        <div className="flex items-center gap-2 border-b border-slate-100 pb-4">
          <User className="h-5 w-5 text-[#0D9488]" />
          <div>
            <h2 className="text-base font-semibold text-[#0F172A]">Profile details</h2>
            <p className="text-xs text-slate-500">Update your display name.</p>
          </div>
        </div>

        <form onSubmit={handleProfileSave} className="mt-5 space-y-4">
          {profileError && (
            <div className="rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm text-rose-700">
              {profileError}
            </div>
          )}

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="profile-first-name"
                className="block text-sm font-medium text-[#0F172A]"
              >
                First name
              </label>
              <input
                id="profile-first-name"
                type="text"
                value={profileForm.firstName}
                onChange={(e) =>
                  setProfileForm((prev) => ({ ...prev, firstName: e.target.value }))
                }
                maxLength={100}
                required
                className="mt-1.5 w-full rounded-lg border border-slate-200 px-3.5 py-2.5 text-sm text-[#0F172A] focus:border-[#0D9488] focus:outline-none focus:ring-2 focus:ring-[#0D9488]/15"
              />
              {profileFieldErrors.firstName && (
                <p className="mt-1 text-xs text-rose-600">
                  {profileFieldErrors.firstName}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="profile-last-name"
                className="block text-sm font-medium text-[#0F172A]"
              >
                Last name
              </label>
              <input
                id="profile-last-name"
                type="text"
                value={profileForm.lastName}
                onChange={(e) =>
                  setProfileForm((prev) => ({ ...prev, lastName: e.target.value }))
                }
                maxLength={100}
                required
                className="mt-1.5 w-full rounded-lg border border-slate-200 px-3.5 py-2.5 text-sm text-[#0F172A] focus:border-[#0D9488] focus:outline-none focus:ring-2 focus:ring-[#0D9488]/15"
              />
              {profileFieldErrors.lastName && (
                <p className="mt-1 text-xs text-rose-600">
                  {profileFieldErrors.lastName}
                </p>
              )}
            </div>
          </div>

          <div>
            <label
              htmlFor="profile-email-readonly"
              className="block text-sm font-medium text-[#0F172A]"
            >
              Email address
            </label>
            <input
              id="profile-email-readonly"
              type="email"
              value={user?.email || ''}
              disabled
              className="mt-1.5 w-full rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-500"
            />
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={profileSaving}
              className="inline-flex items-center gap-2 rounded-lg bg-[#0D9488] px-4 py-2 text-sm font-semibold text-white hover:bg-[#0F766E] disabled:opacity-60"
            >
              {profileSaving ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Save className="h-4 w-4" />
              )}
              Save Profile
            </button>
          </div>
        </form>
      </section>

      {/* Change Password */}
      <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs">
        <div className="flex items-center gap-2 border-b border-slate-100 pb-4">
          <Lock className="h-5 w-5 text-[#0D9488]" />
          <div>
            <h2 className="text-base font-semibold text-[#0F172A]">Change password</h2>
            <p className="text-xs text-slate-500">
              Choose a strong password between 8 and 72 characters.
            </p>
          </div>
        </div>

        <form onSubmit={handlePasswordSave} className="mt-5 space-y-4">
          {passwordError && (
            <div className="rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm text-rose-700">
              {passwordError}
            </div>
          )}

          <div>
            <label
              htmlFor="current-password"
              className="block text-sm font-medium text-[#0F172A]"
            >
              Current password
            </label>
            <input
              id="current-password"
              type="password"
              value={passwordForm.currentPassword}
              onChange={(e) =>
                setPasswordForm((prev) => ({
                  ...prev,
                  currentPassword: e.target.value,
                }))
              }
              autoComplete="current-password"
              required
              className="mt-1.5 w-full rounded-lg border border-slate-200 px-3.5 py-2.5 text-sm text-[#0F172A] focus:border-[#0D9488] focus:outline-none focus:ring-2 focus:ring-[#0D9488]/15"
            />
            {passwordFieldErrors.currentPassword && (
              <p className="mt-1 text-xs text-rose-600">
                {passwordFieldErrors.currentPassword}
              </p>
            )}
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="new-password"
                className="block text-sm font-medium text-[#0F172A]"
              >
                New password
              </label>
              <input
                id="new-password"
                type="password"
                value={passwordForm.newPassword}
                onChange={(e) =>
                  setPasswordForm((prev) => ({ ...prev, newPassword: e.target.value }))
                }
                autoComplete="new-password"
                required
                className="mt-1.5 w-full rounded-lg border border-slate-200 px-3.5 py-2.5 text-sm text-[#0F172A] focus:border-[#0D9488] focus:outline-none focus:ring-2 focus:ring-[#0D9488]/15"
              />
              {passwordFieldErrors.newPassword && (
                <p className="mt-1 text-xs text-rose-600">
                  {passwordFieldErrors.newPassword}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="confirm-password"
                className="block text-sm font-medium text-[#0F172A]"
              >
                Confirm new password
              </label>
              <input
                id="confirm-password"
                type="password"
                value={passwordForm.confirmPassword}
                onChange={(e) =>
                  setPasswordForm((prev) => ({
                    ...prev,
                    confirmPassword: e.target.value,
                  }))
                }
                autoComplete="new-password"
                required
                className="mt-1.5 w-full rounded-lg border border-slate-200 px-3.5 py-2.5 text-sm text-[#0F172A] focus:border-[#0D9488] focus:outline-none focus:ring-2 focus:ring-[#0D9488]/15"
              />
              {passwordFieldErrors.confirmPassword && (
                <p className="mt-1 text-xs text-rose-600">
                  {passwordFieldErrors.confirmPassword}
                </p>
              )}
            </div>
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={passwordSaving}
              className="inline-flex items-center gap-2 rounded-lg bg-[#0F172A] px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800 disabled:opacity-60"
            >
              {passwordSaving && <Loader2 className="h-4 w-4 animate-spin" />}
              Update Password
            </button>
          </div>
        </form>
      </section>

      {/* Danger Zone */}
      <section className="rounded-xl border border-rose-200 bg-rose-50/40 p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-rose-600" />
            <div>
              <h2 className="text-base font-semibold text-rose-900">
                Deactivate account
              </h2>
              <p className="mt-0.5 text-sm text-rose-700/90">
                Deactivating your account disables sign-in and prevents other users from
                sharing new snippets with you.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setDeactivateOpen(true)}
            className="shrink-0 rounded-lg border border-rose-300 bg-white px-4 py-2 text-sm font-semibold text-rose-700 transition-colors hover:bg-rose-600 hover:text-white"
          >
            Deactivate
          </button>
        </div>
      </section>

      <ConfirmDialog
        open={deactivateOpen}
        onClose={() => setDeactivateOpen(false)}
        onConfirm={handleDeactivate}
        title="Deactivate your account?"
        message="You will be signed out immediately and will not be able to log back in until an administrator reactivates your account."
        confirmLabel="Deactivate account"
        loading={deactivating}
      />
    </div>
  );
}
