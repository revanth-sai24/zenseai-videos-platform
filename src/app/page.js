'use client';

import { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { HiEye, HiEyeOff, HiMail, HiKey } from 'react-icons/hi';
import { useRouter } from 'next/navigation';
import toast, { Toaster } from 'react-hot-toast';
import { HiExclamationTriangle } from 'react-icons/hi2';
import { loginUser, clearError, checkAuthStatus } from '@/store/slices/authSlice';
import { getCookie } from '@/lib/cookies';
import {
  generateSecurePassword,
  validateEmail,
  sendPasswordToEmail,
  verifyPassword,
  storeTemporaryCredentials,
  validateTemporaryCredentials,
  clearTemporaryCredentials,
  checkExistingCredentials,
  validateEmailDomain,
  getPasswordTimeRemaining
} from '@/lib/authUtils';

export default function Home() {
  const [formData, setFormData] = useState({
    email: '',
    password: ''
  });
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [isCheckingAuth, setIsCheckingAuth] = useState(true);

  // New state for two-step authentication
  const [authStep, setAuthStep] = useState(1); // 1: Email entry, 2: Password entry
  const [isGeneratingPassword, setIsGeneratingPassword] = useState(false);
  const [isLoggingIn, setIsLoggingIn] = useState(false); // Loading state for login button
  const [generatedPassword, setGeneratedPassword] = useState('');
  const [passwordSent, setPasswordSent] = useState(false);

  const dispatch = useDispatch();
  const router = useRouter();

  // Get auth state from Redux
  const { isLoading, error, isAuthenticated, isInitialized } = useSelector(state => state.auth);

  // Check if user is already authenticated on component mount
  useEffect(() => {
    const checkExistingAuth = async () => {
      // Check cookies/localStorage for existing session
      const userId = getCookie('userId') || localStorage.getItem('userId');
      const isLoggedIn = getCookie('isLoggedIn') || localStorage.getItem('isLoggedIn');
      const loginTime = getCookie('loginTime') || localStorage.getItem('loginTime');

      console.log('Checking existing auth:', { userId, isLoggedIn });

      if (userId && isLoggedIn === 'true' && loginTime) {
        // Check if session is still valid (24 hours)
        const sessionAge = Date.now() - new Date(loginTime).getTime();
        const maxAge = 24 * 60 * 60 * 1000; // 24 hours

        if (sessionAge < maxAge) {
          console.log('User already logged in, redirecting to modules');
          toast.success('You are already logged in!', {
            duration: 2000,
          });
          // router.push('/modules');
          return;
        } else {
          console.log('Session expired, clearing auth data');
          // Clear expired session data
          localStorage.removeItem('userId');
          localStorage.removeItem('isLoggedIn');
          localStorage.removeItem('loginTime');
        }
      }

      setIsCheckingAuth(false);
    };

    checkExistingAuth();
  }, [router]);

  // Handle input changes
  const handleInputChange = (field, value) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));

    // Clear error when user starts typing
    if (errors[field]) {
      setErrors(prev => ({
        ...prev,
        [field]: ''
      }));
    }
  };

  // Generate and send password to email
  const handleGeneratePassword = async () => {
    // Validate email first
    if (!formData.email) {
      setErrors({ email: 'Please enter your email address' });
      return;
    }

    // Enhanced email validation with corporate domain support
    const emailValidation = validateEmail(formData.email);
    if (!emailValidation.isValid) {
      setErrors({ email: emailValidation.error });
      return;
    }

    // Log corporate domain detection
    if (emailValidation.isCorporate) {
      console.log(`🏢 Corporate email detected: ${formData.email} (${emailValidation.domain})`);
    }

    setIsGeneratingPassword(true);
    setErrors({});

    try {
      // Send password generation request to API (password generated server-side)
      console.log(`📧 Calling API to generate password for: ${formData.email}`);
      const emailSent = await sendPasswordToEmail(formData.email);

      if (emailSent) {
        setPasswordSent(true);
        setAuthStep(2);
        toast.success('Password generated successfully! Check the response for your password.', {
          duration: 4000,
        });
      } else {
        toast.error('Failed to generate password. Please try again.');
      }
    } catch (error) {
      console.error('Password generation error:', error);
      toast.error('Error generating password. Please try again.');
    } finally {
      setIsGeneratingPassword(false);
    }
  };

  // Validate entered credentials and login
  const handleLogin = async (e) => {
    e.preventDefault();

    // Step 1: Generate password
    if (authStep === 1) {
      await handleGeneratePassword();
      return;
    }

    // Step 2: Validate and login
    if (authStep === 2) {
      setIsLoggingIn(true); // Show loading state

      // Clear previous errors
      setErrors({});

      try {
        // Basic input validation
        if (!formData.password.trim()) {
          setErrors({ password: 'Please enter the password from your email' });
          return;
        }

        // Verify password with server
        const verification = await verifyPassword(formData.email, formData.password.trim());

        if (!verification.success) {
          setErrors({ password: verification.error });

          // If password expired or invalid, offer to generate new one
          if (verification.error.includes('expired') || verification.error.includes('No password generated')) {
            setTimeout(() => {
              const shouldGenerateNew = confirm('Would you like to generate a new password?');
              if (shouldGenerateNew) {
                handleBackToEmail();
              }
            }, 2000);
          }
          return;
        }

        // If verification passes, redirect to videos page
        try {
          // Store user email in localStorage for the videos page
          localStorage.setItem('userEmail', formData.email);

          toast.success(`Welcome! Login successful.`, {
            duration: 2000,
          });

          // Simple redirect without authentication checks
          router.push('/videos');
        } catch (error) {
          console.error('Redirect error:', error);
          toast.error('Redirect failed. Please try again.');
        }
      } catch (error) {
        console.error('Login error:', error);
        toast.error('Login failed. Please try again.');
      } finally {
        setIsLoggingIn(false); // Hide loading state
      }
    }
  };

  // Reset to step 1
  const handleBackToEmail = () => {
    setAuthStep(1);
    setPasswordSent(false);
    setGeneratedPassword('');
    setFormData({ email: formData.email, password: '' });
    setErrors({});
  };

  // Show loading spinner while checking authentication
  if (isCheckingAuth) {
    return (
      <div className="min-h-screen bg-blue-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Checking authentication...</p>
        </div>
      </div>
    );
  }

  return (
    <>
      <Toaster
        position="top-right"
        toastOptions={{
          duration: 4000,
          style: {
            background: '#363636',
            color: '#fff',
            fontSize: '14px',
          },
          success: {
            duration: 2000,
            style: {
              background: '#10B981',
              color: '#fff',
            },
          },
          error: {
            duration: 5000,
            style: {
              background: '#EF4444',
              color: '#fff',
            },
          },
        }}
      />

      <div className="min-h-screen bg-blue-50">
        <div className="flex items-center justify-center min-h-screen px-4">
          <Card className="w-full max-w-md bg-white border border-blue-100 shadow-xl rounded-2xl p-8">
            <CardHeader>
              <CardTitle className="text-center text-3xl font-bold">
                <span className='text-blue-950'>ZenseAI.Data</span> Platform
              </CardTitle>
              <p className="text-center text-gray-600 mt-2 text-sm">
                {authStep === 1
                  ? "Enter your email to get started"
                  : "Enter the password sent to your email"
                }
              </p>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleLogin} className="space-y-4">
                {/* Step 1: Email Entry */}
                {authStep === 1 && (
                  <>
                    <div className="space-y-2">
                      <Label htmlFor="email" className="flex items-center gap-2">
                        <HiMail className="h-4 w-4" />
                        Email Address
                      </Label>
                      <Input
                        id="email"
                        type="email"
                        placeholder="Enter your email"
                        value={formData.email}
                        onChange={(e) => handleInputChange('email', e.target.value)}
                        className={errors.email ? 'border-red-500' : ''}
                        disabled={isGeneratingPassword}
                      />
                      {errors.email && (
                        <p className="text-red-500 text-sm flex items-center gap-1">
                          <HiExclamationTriangle className="h-4 w-4" />
                          {errors.email}
                        </p>
                      )}
                    </div>

                    <Button
                      type="submit"
                      className="w-full bg-blue-600 hover:bg-blue-700 text-white py-3 rounded-lg font-medium transition-colors"
                      disabled={isGeneratingPassword || !formData.email}
                    >
                      {isGeneratingPassword ? (
                        <div className="flex items-center gap-2">
                          <div className="animate-spin h-4 w-4 border-2 border-white border-t-transparent rounded-full"></div>
                          Generating Password...
                        </div>
                      ) : (
                        "Generate Password"
                      )}
                    </Button>
                  </>
                )}

                {/* Step 2: Password Entry */}
                {authStep === 2 && (
                  <>
                    <div className="space-y-2">
                      <Label htmlFor="email" className="flex items-center gap-2">
                        <HiMail className="h-4 w-4" />
                        Email Address
                      </Label>
                      <Input
                        id="email"
                        type="email"
                        value={formData.email}
                        disabled
                        className="bg-gray-50"
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="password" className="flex items-center gap-2">
                        <HiKey className="h-4 w-4" />
                        Password from Email
                      </Label>
                      <div className="relative">
                        <Input
                          id="password"
                          type={showPassword ? 'text' : 'password'}
                          placeholder="Enter password from your email"
                          value={formData.password}
                          onChange={(e) => handleInputChange('password', e.target.value)}
                          className={errors.password ? 'border-red-500 pr-10' : 'pr-10'}
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword(!showPassword)}
                          className="absolute inset-y-0 right-0 flex items-center pr-3 text-gray-400 hover:text-gray-600"
                        >
                          {showPassword ? <HiEyeOff className="h-5 w-5" /> : <HiEye className="h-5 w-5" />}
                        </button>
                      </div>
                      {errors.password && (
                        <p className="text-red-500 text-sm flex items-center gap-1">
                          <HiExclamationTriangle className="h-4 w-4" />
                          {errors.password}
                        </p>
                      )}
                    </div>

                    <div className="space-y-3">
                      <Button
                        type="submit"
                        className="w-full bg-blue-600 hover:bg-blue-700 text-white py-3 rounded-lg font-medium transition-colors"
                        disabled={!formData.password || isLoggingIn}
                      >
                        {isLoggingIn ? (
                          <div className="flex items-center gap-2">
                            <div className="animate-spin h-4 w-4 border-2 border-white border-t-transparent rounded-full"></div>
                            Logging in...
                          </div>
                        ) : (
                          "Login"
                        )}
                      </Button>

                      <div className="text-center">
                        <Button
                          type="button"
                          variant="outline"
                          onClick={handleBackToEmail}
                          className="text-sm text-gray-600 hover:text-gray-800 border-gray-300 hover:border-gray-400"
                        >
                          ← Back to Email Entry
                        </Button>
                      </div>

                      <div className="text-center">
                        <Button
                          type="button"
                          variant="ghost"
                          onClick={handleGeneratePassword}
                          className="text-sm text-blue-600 hover:text-blue-800"
                          disabled={isGeneratingPassword}
                        >
                          {isGeneratingPassword ? 'Generating...' : 'Resend Password'}
                        </Button>
                      </div>
                    </div>
                  </>
                )}
              </form>
            </CardContent>
          </Card>
        </div>
      </div>
    </>
  );
}