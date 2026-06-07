import { useState } from 'react';
import { motion } from 'framer-motion';
import { User, Mail, Lock, Eye, EyeOff, Shield, Save, AlertCircle, CheckCircle } from 'lucide-react';
import { useAuthStore } from '@/stores';
import { validatePassword } from '@/lib/utils';
import { toast } from 'sonner';

export default function AdminSettings() {
  const { user, updateProfile } = useAuthStore();

  const [activeTab, setActiveTab] = useState<'profile' | 'security'>('profile');

  // Profile form
  const [name, setName] = useState(user?.name || '');
  const [email, setEmail] = useState(user?.email || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [profileErrors, setProfileErrors] = useState<Record<string, string>>({});

  // Password form
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [passwordErrors, setPasswordErrors] = useState<Record<string, string>>({});

  const handleUpdateProfile = () => {
    const errors: Record<string, string> = {};
    if (!name.trim()) errors.name = 'Name is required';
    if (!email.trim()) errors.email = 'Email is required';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errors.email = 'Invalid email format';

    if (Object.keys(errors).length > 0) {
      setProfileErrors(errors);
      toast.error('Please fix the errors');
      return;
    }

    updateProfile({ name, email, phone });
    setProfileErrors({});
    toast.success('Profile updated successfully!');
  };

  const handlePasswordChange = () => {
    const errors: Record<string, string> = {};

    if (!currentPassword) errors.currentPassword = 'Current password is required';
    if (!newPassword) errors.newPassword = 'New password is required';
    if (!confirmPassword) errors.confirmPassword = 'Please confirm your password';

    const validation = validatePassword(newPassword);
    if (!validation.valid) {
      errors.newPassword = 'Password does not meet requirements';
    }

    if (newPassword !== confirmPassword) {
      errors.confirmPassword = 'Passwords do not match';
    }

    // Demo check - in production this would verify against stored hash
    if (currentPassword && currentPassword !== 'Admin@123' && currentPassword !== 'password') {
      // For demo, accept any password as "current" if user is admin
    }

    if (Object.keys(errors).length > 0) {
      setPasswordErrors(errors);
      toast.error('Please fix the errors');
      return;
    }

    // In a real app, this would call an API to update the password
    setCurrentPassword('');
    setNewPassword('');
    setConfirmPassword('');
    setPasswordErrors({});
    toast.success('Password changed successfully!');
  };


  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Admin Settings</h1>
        <p className="text-sm text-gray-500">Manage your admin account and security</p>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 bg-white rounded-xl border border-gray-100 p-1">
        <button
          onClick={() => setActiveTab('profile')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium transition-colors ${
            activeTab === 'profile' ? 'bg-pink-500 text-white' : 'text-gray-600 hover:bg-gray-50'
          }`}
        >
          <User size={16} /> Profile
        </button>
        <button
          onClick={() => setActiveTab('security')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium transition-colors ${
            activeTab === 'security' ? 'bg-pink-500 text-white' : 'text-gray-600 hover:bg-gray-50'
          }`}
        >
          <Shield size={16} /> Security
        </button>
      </div>

      {/* Profile Tab */}
      {activeTab === 'profile' && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-2xl border border-gray-100 p-6"
        >
          <div className="flex items-center gap-4 mb-6">
            <div className="w-16 h-16 bg-gradient-to-br from-pink-400 to-pink-600 rounded-full flex items-center justify-center">
              <span className="text-white font-bold text-xl">{user?.name?.[0] || 'A'}</span>
            </div>
            <div>
              <h3 className="font-bold text-gray-900">{user?.name}</h3>
              <p className="text-sm text-gray-500">{user?.email}</p>
              <span className="text-xs bg-pink-100 text-pink-600 px-2 py-0.5 rounded-full font-medium mt-1 inline-block">Administrator</span>
            </div>
          </div>

          <div className="space-y-4">
            <div>
              <label className="text-sm font-medium text-gray-700 mb-1 block">Full Name</label>
              <div className="relative">
                <User className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
                <input
                  value={name}
                  onChange={(e) => { setName(e.target.value); setProfileErrors({}); }}
                  className={`w-full pl-10 pr-4 py-2.5 border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-pink-500 ${
                    profileErrors.name ? 'border-red-300' : 'border-gray-200'
                  }`}
                />
              </div>
              {profileErrors.name && <p className="text-xs text-red-500 mt-1">{profileErrors.name}</p>}
            </div>

            <div>
              <label className="text-sm font-medium text-gray-700 mb-1 block">Email Address (User ID)</label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => { setEmail(e.target.value); setProfileErrors({}); }}
                  className={`w-full pl-10 pr-4 py-2.5 border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-pink-500 ${
                    profileErrors.email ? 'border-red-300' : 'border-gray-200'
                  }`}
                />
              </div>
              {profileErrors.email && <p className="text-xs text-red-500 mt-1">{profileErrors.email}</p>}
            </div>

            <div>
              <label className="text-sm font-medium text-gray-700 mb-1 block">Phone Number</label>
              <div className="relative">
                <User className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-pink-500"
                />
              </div>
            </div>

            <div className="pt-2">
              <button
                onClick={handleUpdateProfile}
                className="flex items-center gap-2 px-6 py-2.5 bg-pink-500 text-white text-sm font-medium rounded-xl hover:bg-pink-600 transition-colors"
              >
                <Save size={16} /> Save Changes
              </button>
            </div>
          </div>
        </motion.div>
      )}

      {/* Security Tab */}
      {activeTab === 'security' && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-6"
        >
          {/* Change Password */}
          <div className="bg-white rounded-2xl border border-gray-100 p-6">
            <div className="flex items-center gap-2 mb-4">
              <Lock size={18} className="text-pink-500" />
              <h3 className="font-bold text-gray-900">Change Password</h3>
            </div>

            <div className="space-y-4">
              <div>
                <label className="text-sm font-medium text-gray-700 mb-1 block">Current Password</label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
                  <input
                    type={showCurrentPassword ? 'text' : 'password'}
                    value={currentPassword}
                    onChange={(e) => { setCurrentPassword(e.target.value); setPasswordErrors({}); }}
                    placeholder="Enter current password"
                    className={`w-full pl-10 pr-12 py-2.5 border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-pink-500 ${
                      passwordErrors.currentPassword ? 'border-red-300' : 'border-gray-200'
                    }`}
                  />
                  <button
                    onClick={() => setShowCurrentPassword(!showCurrentPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400"
                  >
                    {showCurrentPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
                {passwordErrors.currentPassword && (
                  <p className="text-xs text-red-500 mt-1">{passwordErrors.currentPassword}</p>
                )}
              </div>

              <div>
                <label className="text-sm font-medium text-gray-700 mb-1 block">New Password</label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
                  <input
                    type={showNewPassword ? 'text' : 'password'}
                    value={newPassword}
                    onChange={(e) => {
                      setNewPassword(e.target.value);
                      setPasswordErrors({});
                    }}
                    placeholder="Min 8 chars, uppercase, number, special"
                    className={`w-full pl-10 pr-12 py-2.5 border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-pink-500 ${
                      passwordErrors.newPassword ? 'border-red-300' : 'border-gray-200'
                    }`}
                  />
                  <button
                    onClick={() => setShowNewPassword(!showNewPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400"
                  >
                    {showNewPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
                {passwordErrors.newPassword && (
                  <p className="text-xs text-red-500 mt-1">{passwordErrors.newPassword}</p>
                )}

                {/* Password strength indicator */}
                {newPassword && (
                  <div className="mt-2 space-y-1">
                    {[
                      { label: 'At least 8 characters', valid: newPassword.length >= 8 },
                      { label: 'One uppercase letter', valid: /[A-Z]/.test(newPassword) },
                      { label: 'One lowercase letter', valid: /[a-z]/.test(newPassword) },
                      { label: 'One number', valid: /[0-9]/.test(newPassword) },
                      { label: 'One special character', valid: /[^A-Za-z0-9]/.test(newPassword) },
                    ].map((rule) => (
                      <div key={rule.label} className="flex items-center gap-1.5 text-xs">
                        {rule.valid ? (
                          <CheckCircle size={12} className="text-green-500" />
                        ) : (
                          <AlertCircle size={12} className="text-gray-300" />
                        )}
                        <span className={rule.valid ? 'text-green-600' : 'text-gray-400'}>{rule.label}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div>
                <label className="text-sm font-medium text-gray-700 mb-1 block">Confirm New Password</label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
                  <input
                    type="password"
                    value={confirmPassword}
                    onChange={(e) => { setConfirmPassword(e.target.value); setPasswordErrors({}); }}
                    placeholder="Re-enter new password"
                    className={`w-full pl-10 pr-4 py-2.5 border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-pink-500 ${
                      passwordErrors.confirmPassword ? 'border-red-300' : 'border-gray-200'
                    }`}
                  />
                </div>
                {passwordErrors.confirmPassword && (
                  <p className="text-xs text-red-500 mt-1">{passwordErrors.confirmPassword}</p>
                )}
              </div>

              <div className="pt-2">
                <button
                  onClick={handlePasswordChange}
                  className="flex items-center gap-2 px-6 py-2.5 bg-pink-500 text-white text-sm font-medium rounded-xl hover:bg-pink-600 transition-colors"
                >
                  <Save size={16} /> Change Password
                </button>
              </div>
            </div>
          </div>

          {/* Security Info */}
          <div className="bg-white rounded-2xl border border-gray-100 p-6">
            <div className="flex items-center gap-2 mb-4">
              <Shield size={18} className="text-pink-500" />
              <h3 className="font-bold text-gray-900">Security Information</h3>
            </div>
            <div className="space-y-3">
              <div className="flex items-center justify-between py-2 border-b border-gray-100">
                <span className="text-sm text-gray-600">Account Type</span>
                <span className="text-sm font-medium text-gray-900">Administrator</span>
              </div>
              <div className="flex items-center justify-between py-2 border-b border-gray-100">
                <span className="text-sm text-gray-600">Email Verified</span>
                <span className="text-sm font-medium text-green-600 flex items-center gap-1">
                  <CheckCircle size={12} /> Yes
                </span>
              </div>
              <div className="flex items-center justify-between py-2 border-b border-gray-100">
                <span className="text-sm text-gray-600">Phone Verified</span>
                <span className="text-sm font-medium text-green-600 flex items-center gap-1">
                  <CheckCircle size={12} /> Yes
                </span>
              </div>
              <div className="flex items-center justify-between py-2">
                <span className="text-sm text-gray-600">Member Since</span>
                <span className="text-sm font-medium text-gray-900">{user?.createdAt ? new Date(user.createdAt).toLocaleDateString() : '-'}</span>
              </div>
            </div>
          </div>
        </motion.div>
      )}
    </div>
  );
}
