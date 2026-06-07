import { useState, useEffect, useRef } from 'react';
import { useSearchParams, useNavigate, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Eye, EyeOff, Mail, Phone, Lock, User, ArrowLeft, CheckCircle } from 'lucide-react';
import { useAuthStore, useAddressStore } from '@/stores';
import { initGoogleSignIn, triggerGoogleSignIn, isGoogleConfigured } from '@/lib/googleAuth';
import { demoUser, demoAddresses } from '@/data/seed';
import { validatePassword, maskEmail, maskPhone } from '@/lib/utils';
import { toast } from 'sonner';

function OTPInput({ length = 6, onComplete }: { length?: number; onComplete: (otp: string) => void }) {
  const [otp, setOtp] = useState(Array(length).fill(''));
  const handleChange = (index: number, value: string) => {
    if (value.length > 1) value = value[0];
    if (!/^\d*$/.test(value)) return;
    const newOtp = [...otp];
    newOtp[index] = value;
    setOtp(newOtp);
    if (value && index < length - 1) {
      document.getElementById(`otp-${index + 1}`)?.focus();
    }
    if (newOtp.every((d) => d !== '')) {
      onComplete(newOtp.join(''));
    }
  };
  const handleKeyDown = (index: number, e: React.KeyboardEvent) => {
    if (e.key === 'Backspace' && !otp[index] && index > 0) {
      document.getElementById(`otp-${index - 1}`)?.focus();
    }
  };
  return (
    <div className="flex gap-2 justify-center">
      {otp.map((digit, i) => (
        <input
          key={i}
          id={`otp-${i}`}
          type="text"
          inputMode="numeric"
          maxLength={1}
          value={digit}
          onChange={(e) => handleChange(i, e.target.value)}
          onKeyDown={(e) => handleKeyDown(i, e)}
          className="w-12 h-14 text-center text-xl font-bold border-2 border-gray-200 rounded-xl focus:border-pink-500 focus:outline-none"
        />
      ))}
    </div>
  );
}

export default function Auth() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { login } = useAuthStore();
  const { addAddress } = useAddressStore();

  const mode = searchParams.get('mode') || 'login';
  const redirect = searchParams.get('redirect') || '/';

  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [step, setStep] = useState<'input' | 'otp' | 'success'>('input');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [googleLoading, setGoogleLoading] = useState(false);

  const clearErrors = () => setErrors({});


  // ── Google Sign-In ──────────────────────────────────────────
  const googleInitDone = useRef(false);

  useEffect(() => {
    if (!isGoogleConfigured() || googleInitDone.current) return;
    googleInitDone.current = true;

    const cleanup = initGoogleSignIn(
      (googleUser) => {
        setGoogleLoading(false);
        login(googleUser);
        demoAddresses.forEach(addAddress);
        toast.success(`Welcome, ${googleUser.name}!`);
        navigate(redirect === '/admin' ? '/' : redirect);
      },
      (msg) => {
        setGoogleLoading(false);
        toast.error(msg);
      }
    );
    return cleanup;
  }, []);

  const handleGoogleSignIn = () => {
    if (!isGoogleConfigured()) {
      toast.info(
        'Google Sign-In not configured yet.\nUse demo login or add Client ID.'
      );
      return;
    }
    setGoogleLoading(true);
    triggerGoogleSignIn();
    // safety: loading off after 8s if popup closed without callback
    setTimeout(() => setGoogleLoading(false), 8000);
  };

  const handleDemoLogin = (role: 'user' | 'admin') => {
    setIsLoading(true);
    setTimeout(() => {
      const user = role === 'admin'
        ? { id: 'u-admin', name: 'Admin User', email: 'admin@chunmun.com', phone: '+91-9876543211', avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=200&h=200&fit=crop', role: 'admin' as const, emailVerified: true, phoneVerified: true, createdAt: '2024-12-01T10:00:00Z' }
        : { ...demoUser };
      login(user);
      if (role === 'user') {
        demoAddresses.forEach(addAddress);
      }
      setIsLoading(false);
      toast.success(`Welcome back, ${user.name}!`);
      navigate(role === 'admin' ? '/admin' : redirect);
    }, 800);
  };

  const handlePasswordLogin = (e: React.FormEvent) => {
    e.preventDefault();
    clearErrors();
    const newErrors: Record<string, string> = {};
    if (!email) newErrors.email = 'Email is required';
    if (!password) newErrors.password = 'Password is required';
    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }
    if (email === 'admin@chunmun.com') {
      handleDemoLogin('admin');
      return;
    }
    handleDemoLogin('user');
  };

  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault();
    clearErrors();
    const newErrors: Record<string, string> = {};
    if (!name.trim()) newErrors.name = 'Name is required';
    if (!email) newErrors.email = 'Email is required';
    if (!password) newErrors.password = 'Password is required';
    if (password !== confirmPassword) newErrors.confirmPassword = 'Passwords do not match';

    const validation = validatePassword(password);
    if (!validation.valid) {
      newErrors.passwordStrength = validation.errors.join(', ');
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }
    handleDemoLogin('user');
  };

  const handleSendOTP = (type: 'email' | 'phone') => {
    clearErrors();
    if (type === 'email' && !email) { setErrors({ email: 'Please enter email' }); return; }
    if (type === 'phone' && !phone) { setErrors({ phone: 'Please enter phone' }); return; }
    setIsLoading(true);
    setTimeout(() => {
      setIsLoading(false);
      setStep('otp');
      toast.success(`OTP sent to ${type === 'email' ? maskEmail(email) : maskPhone(phone)}`);
    }, 1000);
  };

  const handleVerifyOTP = () => {
    setIsLoading(true);
    setTimeout(() => {
      setIsLoading(false);
      setStep('success');
      setTimeout(() => handleDemoLogin('user'), 500);
    }, 1000);
  };

  const handleForgotPassword = (e: React.FormEvent) => {
    e.preventDefault();
    clearErrors();
    if (!email) { setErrors({ email: 'Please enter email' }); return; }
    setIsLoading(true);
    setTimeout(() => {
      setIsLoading(false);
      toast.success('Password reset link sent to your email');
      navigate('/login');
    }, 1000);
  };

  const renderContent = () => {
    if (mode === 'forgot-password') {
      return (
        <form onSubmit={handleForgotPassword} className="space-y-4">
          <p className="text-sm text-gray-500">Enter your email and we will send you a link to reset your password.</p>
          <div className="relative">
            <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
            <input type="email" value={email} onChange={(e) => { setEmail(e.target.value); clearErrors(); }} placeholder="Email address" className={`w-full pl-10 pr-4 py-3 border rounded-xl focus:outline-none focus:ring-2 focus:ring-pink-500 ${errors.email ? 'border-red-300' : 'border-gray-200'}`} />
          </div>
          {errors.email && <p className="text-xs text-red-500">{errors.email}</p>}
          <button type="submit" disabled={isLoading} className="w-full py-3 bg-pink-500 text-white font-semibold rounded-xl hover:bg-pink-600 transition-colors disabled:opacity-50">
            {isLoading ? 'Sending...' : 'Send Reset Link'}
          </button>
          <p className="text-center text-sm">
            <Link to="/login" className="text-pink-600 hover:text-pink-700 font-medium flex items-center justify-center gap-1">
              <ArrowLeft size={14} /> Back to Login
            </Link>
          </p>
        </form>
      );
    }

    if (mode === 'register') {
      return (
        <form onSubmit={handleRegister} className="space-y-4">
          <div className="relative">
            <User className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
            <input type="text" value={name} onChange={(e) => { setName(e.target.value); clearErrors(); }} placeholder="Full Name" className={`w-full pl-10 pr-4 py-3 border rounded-xl focus:outline-none focus:ring-2 focus:ring-pink-500 ${errors.name ? 'border-red-300' : 'border-gray-200'}`} />
          </div>
          {errors.name && <p className="text-xs text-red-500">{errors.name}</p>}
          <div className="relative">
            <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
            <input type="email" value={email} onChange={(e) => { setEmail(e.target.value); clearErrors(); }} placeholder="Email address" className={`w-full pl-10 pr-4 py-3 border rounded-xl focus:outline-none focus:ring-2 focus:ring-pink-500 ${errors.email ? 'border-red-300' : 'border-gray-200'}`} />
          </div>
          {errors.email && <p className="text-xs text-red-500">{errors.email}</p>}
          <div className="relative">
            <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
            <input type={showPassword ? 'text' : 'password'} value={password} onChange={(e) => { setPassword(e.target.value); clearErrors(); }} placeholder="Password (min 8 chars, uppercase, number, special)" className={`w-full pl-10 pr-12 py-3 border rounded-xl focus:outline-none focus:ring-2 focus:ring-pink-500 ${errors.password ? 'border-red-300' : 'border-gray-200'}`} />
            <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400">
              {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>
          {errors.password && <p className="text-xs text-red-500">{errors.password}</p>}
          {errors.passwordStrength && <p className="text-xs text-red-500">{errors.passwordStrength}</p>}
          <div className="relative">
            <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
            <input type={showPassword ? 'text' : 'password'} value={confirmPassword} onChange={(e) => { setConfirmPassword(e.target.value); clearErrors(); }} placeholder="Confirm Password" className={`w-full pl-10 pr-4 py-3 border rounded-xl focus:outline-none focus:ring-2 focus:ring-pink-500 ${errors.confirmPassword ? 'border-red-300' : 'border-gray-200'}`} />
          </div>
          {errors.confirmPassword && <p className="text-xs text-red-500">{errors.confirmPassword}</p>}
          <button type="submit" disabled={isLoading} className="w-full py-3 bg-pink-500 text-white font-semibold rounded-xl hover:bg-pink-600 transition-colors disabled:opacity-50">
            {isLoading ? 'Creating Account...' : 'Create Account'}
          </button>
          <p className="text-center text-sm text-gray-500">
            Already have an account? <Link to="/login" className="text-pink-600 hover:text-pink-700 font-medium">Login</Link>
          </p>
        </form>
      );
    }

    if (mode === 'login') {
      if (step === 'otp') {
        return (
          <div className="space-y-6">
            <p className="text-center text-sm text-gray-500">Enter the 6-digit OTP sent to your {email ? 'email' : 'phone'}</p>
            <OTPInput onComplete={() => {}} />
            <button onClick={handleVerifyOTP} disabled={isLoading} className="w-full py-3 bg-pink-500 text-white font-semibold rounded-xl hover:bg-pink-600 transition-colors disabled:opacity-50">
              {isLoading ? 'Verifying...' : 'Verify OTP'}
            </button>
            <p className="text-center text-sm">
              <button onClick={() => setStep('input')} className="text-pink-600 hover:text-pink-700 font-medium">Change {email ? 'Email' : 'Phone'}</button>
            </p>
          </div>
        );
      }
      if (step === 'success') {
        return (
          <div className="text-center py-8">
            <CheckCircle size={48} className="mx-auto text-green-500 mb-4" />
            <h3 className="text-xl font-bold text-gray-900 mb-2">Verified!</h3>
            <p className="text-gray-500">Redirecting you...</p>
          </div>
        );
      }

      return (
        <div className="space-y-4">
          <button
            onClick={handleGoogleSignIn}
            disabled={isLoading || googleLoading}
            className="w-full flex items-center justify-center gap-3 py-3 border border-gray-200 rounded-xl hover:bg-gray-50 hover:border-gray-300 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {googleLoading ? (
              <span className="inline-block w-5 h-5 border-2 border-pink-500 border-t-transparent rounded-full animate-spin" />
            ) : (
              <svg className="w-5 h-5" viewBox="0 0 24 24"><path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 01-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z"/><path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/><path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/><path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/></svg>
            )}
            {googleLoading ? 'Signing in...' : 'Continue with Google'}
          </button>

          <div className="relative">
            <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-gray-200" /></div>
            <div className="relative flex justify-center text-sm"><span className="px-2 bg-white text-gray-500">or</span></div>
          </div>

          <div className="flex gap-2">
            <div className="relative flex-1">
              <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
              <input type="email" value={email} onChange={(e) => { setEmail(e.target.value); clearErrors(); }} placeholder="Email for OTP" className={`w-full pl-10 pr-4 py-3 border rounded-xl focus:outline-none focus:ring-2 focus:ring-pink-500 ${errors.email ? 'border-red-300' : 'border-gray-200'}`} />
            </div>
            <button onClick={() => handleSendOTP('email')} disabled={isLoading} className="px-4 py-3 bg-gray-900 text-white text-sm font-medium rounded-xl hover:bg-gray-800 disabled:opacity-50">
              {isLoading ? '...' : 'Send OTP'}
            </button>
          </div>
          {errors.email && <p className="text-xs text-red-500">{errors.email}</p>}

          <div className="flex gap-2">
            <div className="relative flex-1">
              <Phone className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
              <input type="tel" value={phone} onChange={(e) => { setPhone(e.target.value); clearErrors(); }} placeholder="Phone for OTP" className={`w-full pl-10 pr-4 py-3 border rounded-xl focus:outline-none focus:ring-2 focus:ring-pink-500 ${errors.phone ? 'border-red-300' : 'border-gray-200'}`} />
            </div>
            <button onClick={() => handleSendOTP('phone')} disabled={isLoading} className="px-4 py-3 bg-gray-900 text-white text-sm font-medium rounded-xl hover:bg-gray-800 disabled:opacity-50">
              {isLoading ? '...' : 'Send OTP'}
            </button>
          </div>
          {errors.phone && <p className="text-xs text-red-500">{errors.phone}</p>}

          <div className="relative">
            <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-gray-200" /></div>
            <div className="relative flex justify-center text-sm"><span className="px-2 bg-white text-gray-500">or use password</span></div>
          </div>

          <form onSubmit={handlePasswordLogin} className="space-y-3">
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
              <input type="email" value={email} onChange={(e) => { setEmail(e.target.value); clearErrors(); }} placeholder="Email" className={`w-full pl-10 pr-4 py-3 border rounded-xl focus:outline-none focus:ring-2 focus:ring-pink-500 ${errors.email ? 'border-red-300' : 'border-gray-200'}`} />
            </div>
            {errors.email && <p className="text-xs text-red-500">{errors.email}</p>}
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
              <input type={showPassword ? 'text' : 'password'} value={password} onChange={(e) => { setPassword(e.target.value); clearErrors(); }} placeholder="Password" className={`w-full pl-10 pr-12 py-3 border rounded-xl focus:outline-none focus:ring-2 focus:ring-pink-500 ${errors.password ? 'border-red-300' : 'border-gray-200'}`} />
              <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400">
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
            {errors.password && <p className="text-xs text-red-500">{errors.password}</p>}
            <div className="flex items-center justify-between text-sm">
              <label className="flex items-center gap-2 text-gray-500">
                <input type="checkbox" className="rounded border-gray-300 accent-pink-500" /> Remember me
              </label>
              <Link to="/forgot-password" className="text-pink-600 hover:text-pink-700">Forgot password?</Link>
            </div>
            <button type="submit" disabled={isLoading} className="w-full py-3 bg-pink-500 text-white font-semibold rounded-xl hover:bg-pink-600 transition-colors disabled:opacity-50">
              {isLoading ? 'Signing in...' : 'Sign In'}
            </button>
          </form>

          <p className="text-center text-sm text-gray-500">
            Don&apos;t have an account? <Link to="/register" className="text-pink-600 hover:text-pink-700 font-medium">Create one</Link>
          </p>
        </div>
      );
    }

    return null;
  };

  const titles: Record<string, { title: string; subtitle: string }> = {
    login: { title: 'Welcome Back', subtitle: 'Sign in to your Chunmun Fashion account' },
    register: { title: 'Create Account', subtitle: 'Join Chunmun Fashion today' },
    'forgot-password': { title: 'Reset Password', subtitle: 'We will help you recover your account' },
  };

  const { title, subtitle } = titles[mode] || titles.login;

  return (
    <div className="min-h-[calc(100vh-200px)] flex items-center justify-center py-12 px-4">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md"
      >
        <div className="bg-white rounded-3xl shadow-xl border border-gray-100 p-8">
          <div className="text-center mb-8">
            <div className="w-14 h-14 bg-gradient-to-br from-pink-400 to-pink-600 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <span className="text-white font-bold text-2xl">C</span>
            </div>
            <h1 className="text-2xl font-bold text-gray-900">{title}</h1>
            <p className="text-sm text-gray-500 mt-1">{subtitle}</p>
          </div>
          {renderContent()}
        </div>
      </motion.div>
    </div>
  );
}
