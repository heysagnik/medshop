import React, { useState, useRef, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { Eye, EyeOff } from 'lucide-react';
import Input from '../components/ui/Input';
import { Toast, ToastProvider, ToastViewport } from '../components/ui/Toast';

export default function Login() {
  const navigate = useNavigate();
  const { signIn } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showErrorToast, setShowErrorToast] = useState(false);
  
  const emailRef = useRef<HTMLInputElement>(null);

  // Focus email input on mount
  useEffect(() => {
    emailRef.current?.focus();
  }, []);

  // Show custom error toast when error state changes
  useEffect(() => {
    if (error) {
      setShowErrorToast(true);
      const timer = setTimeout(() => {
        setShowErrorToast(false);
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [error]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!email || !email.includes('@')) {
      setError('Please enter a valid email address');
      return;
    }

    if (!password) {
      setError('Please enter your password');
      return;
    }

    setLoading(true);
    
    try {
      await signIn(email, password);
      navigate('/');
    } catch (err: any) {
      const errorMessage = err?.message || 'Invalid email or password';
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    // In a real application, this might navigate back or close a modal
    navigate('/');
  };

  return (
    <ToastProvider swipeDirection="right">
      <div className="min-h-screen bg-white">
        <div className="flex justify-between items-center p-4 border-b border-gray-100">
        <div className="w-12 h-12 relative group-hover:scale-110 transition-transform duration-200">
            <div className="absolute inset-0 bg-blue-500 rounded-md"></div>
            <div className="absolute left-1/2 top-1/4 w-1/4 h-1/2 bg-white"></div>
            <div className="absolute left-1/4 top-1/2 w-1/3 h-1/6 bg-white"></div>
        </div>
         
        </div>

        <div className="max-w-md mx-auto px-4 py-8">
          <h1 className="text-3xl font-bold text-center text-black mb-2">Welcome back.</h1>
          
          <div className="text-center mb-6">
            <span className="text-gray-700">New to Wise?</span>{' '}
            <Link to="/register" className="text-green-700 font-semibold">Sign up</Link>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1">
                Your email address
              </label>
              <Input
                ref={emailRef}
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="w-full border border-gray-300 rounded-md p-3 text-black"
                variant="default"
              />
            </div>

            <div>
              <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-1">
                Your password
              </label>
              <div className="relative">
                <Input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  className="w-full border border-gray-300 rounded-md p-3 text-black"
                  variant="default"
                  trailingIcon={
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      tabIndex={-1}
                    >
                      {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  }
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-[#9fe870] hover:bg-[#8dd95f] text-black font-medium py-3 px-4 rounded-md transition-colors"
            >
              {loading ? "Logging in..." : "Log in"}
            </button>
          </form>


         
        </div>
      </div>
      
      {/* Error Toast */}
      <Toast 
        open={showErrorToast}
        onOpenChange={setShowErrorToast}
        variant="error"
        title="Error"
        description={error}
      />
      <ToastViewport />
    </ToastProvider>
  );
}
