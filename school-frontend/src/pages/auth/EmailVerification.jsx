// src/pages/auth/EmailVerification.jsx
import React, { useState, useEffect } from 'react';
import { Link, useSearchParams, useNavigate } from 'react-router-dom';
import { Mail, CheckCircle, XCircle, Clock } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

const EmailVerification = () => {
  const [searchParams] = useSearchParams();
  const [status, setStatus] = useState('loading'); // loading, success, error
  const [message, setMessage] = useState('');
  const { verifyEmail } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    const token = searchParams.get('token');
    
    if (!token) {
      setStatus('error');
      setMessage('Invalid verification link. Please check your email and try again.');
      return;
    }

    const verifyToken = async () => {
      const result = await verifyEmail(token);
      
      if (result.success) {
        setStatus('success');
        setMessage('Your email has been successfully verified! You can now sign in to your account.');
        
        // Redirect to login after 3 seconds
        setTimeout(() => {
          navigate('/login');
        }, 3000);
      } else {
        setStatus('error');
        setMessage(result.error || 'Email verification failed. Please try again.');
      }
    };

    verifyToken();
  }, [searchParams, verifyEmail, navigate]);

  const renderIcon = () => {
    switch (status) {
      case 'loading':
        return <Clock className="h-16 w-16 text-primary-600 animate-spin" />;
      case 'success':
        return <CheckCircle className="h-16 w-16 text-success-600" />;
      case 'error':
        return <XCircle className="h-16 w-16 text-red-600" />;
      default:
        return <Mail className="h-16 w-16 text-primary-600" />;
    }
  };

  const renderMessage = () => {
    switch (status) {
      case 'loading':
        return 'Verifying your email address...';
      case 'success':
        return message;
      case 'error':
        return message;
      default:
        return 'Processing your request...';
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8">
        <div className="text-center">
          <div className="mx-auto flex justify-center">
            {renderIcon()}
          </div>
          <h2 className="mt-6 text-3xl font-bold text-gray-900">
            {status === 'loading' && 'Verifying Email'}
            {status === 'success' && 'Email Verified!'}
            {status === 'error' && 'Verification Failed'}
          </h2>
          <p className="mt-4 text-lg text-gray-600">
            {renderMessage()}
          </p>
          
          {status === 'success' && (
            <div className="mt-4 p-4 bg-success-50 border border-success-200 rounded-lg">
              <p className="text-success-800 text-sm">
                Redirecting you to login page...
              </p>
            </div>
          )}

          {status === 'error' && (
            <div className="mt-6 space-y-4">
              <Link
                to="/login"
                className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-primary-600 hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500"
              >
                Go to Login
              </Link>
              <div className="text-sm text-gray-600">
                <p>Need help? Contact our support team.</p>
                <a
                  href="mailto:support@jipangelearn.com"
                  className="text-primary-600 hover:text-primary-500"
                >
                  support@jipangelearn.com
                </a>
              </div>
            </div>
          )}

          {status === 'loading' && (
            <div className="mt-6">
              <div className="animate-pulse text-sm text-gray-500">
                Please wait while we verify your email address...
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default EmailVerification;