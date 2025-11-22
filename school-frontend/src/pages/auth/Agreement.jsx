// src/pages/auth/Agreement.jsx
import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { FileText, Check, ArrowRight, Shield, Lock, Users } from 'lucide-react';

const Agreement = () => {
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [acceptedPrivacy, setAcceptedPrivacy] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  const { email, role } = location.state || {};

  const handleContinue = () => {
    if (acceptedTerms && acceptedPrivacy) {
      // Redirect to email verification page or login
      navigate('/verify-email', { 
        state: { email, message: 'Please check your email to verify your account.' } 
      });
    }
  };

  const allAccepted = acceptedTerms && acceptedPrivacy;

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="text-center mb-12">
          <div className="mx-auto w-16 h-16 bg-gradient-to-r from-primary-600 to-success-600 rounded-2xl flex items-center justify-center">
            <FileText className="h-8 w-8 text-white" />
          </div>
          <h1 className="mt-6 text-3xl font-bold text-gray-900">
            Terms & Agreements
          </h1>
          <p className="mt-4 text-lg text-gray-600">
            Please review and accept our terms to continue
          </p>
        </div>

        <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
          {/* Tabs */}
          <div className="border-b border-gray-200">
            <nav className="flex -mb-px">
              <button className="flex-1 py-4 px-6 text-center border-b-2 border-primary-500 text-primary-600 font-medium">
                Terms of Service
              </button>
              <button className="flex-1 py-4 px-6 text-center border-b-2 border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300 font-medium">
                Privacy Policy
              </button>
            </nav>
          </div>

          {/* Content */}
          <div className="p-8">
            <div className="prose prose-lg max-w-none">
              <h2>Jipange Learn Terms of Service</h2>
              
              <div className="grid md:grid-cols-3 gap-6 my-8">
                <div className="text-center p-6 bg-primary-50 rounded-lg">
                  <Shield className="h-8 w-8 text-primary-600 mx-auto mb-3" />
                  <h3 className="font-semibold text-gray-900 mb-2">Secure Platform</h3>
                  <p className="text-sm text-gray-600">Your data is protected with enterprise-grade security</p>
                </div>
                <div className="text-center p-6 bg-success-50 rounded-lg">
                  <Lock className="h-8 w-8 text-success-600 mx-auto mb-3" />
                  <h3 className="font-semibold text-gray-900 mb-2">Privacy First</h3>
                  <p className="text-sm text-gray-600">We respect your privacy and protect your personal information</p>
                </div>
                <div className="text-center p-6 bg-purple-50 rounded-lg">
                  <Users className="h-8 w-8 text-purple-600 mx-auto mb-3" />
                  <h3 className="font-semibold text-gray-900 mb-2">Community Guidelines</h3>
                  <p className="text-sm text-gray-600">Maintain a respectful and productive learning environment</p>
                </div>
              </div>

              <h3>1. Account Terms</h3>
              <ul className="list-disc pl-6 space-y-2">
                <li>You must be at least 13 years old to use this service</li>
                <li>You are responsible for maintaining the security of your account</li>
                <li>You are responsible for all content posted and activity that occurs under your account</li>
              </ul>

              <h3>2. Acceptable Use</h3>
              <ul className="list-disc pl-6 space-y-2">
                <li>Use the platform for educational purposes only</li>
                <li>Respect intellectual property rights</li>
                <li>Do not harass, bully, or discriminate against other users</li>
                <li>Do not attempt to compromise the platform's security</li>
              </ul>

              <h3>3. Content Ownership</h3>
              <p>You retain ownership of the content you create and share. By posting content, you grant us license to display and distribute that content through our platform.</p>

              <h3>4. Privacy</h3>
              <p>We collect and use personal information as described in our Privacy Policy. We are committed to protecting your privacy and securing your data.</p>

              <h3>5. Termination</h3>
              <p>We may suspend or terminate accounts that violate these terms or engage in harmful behavior.</p>

              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mt-6">
                <p className="text-blue-800 text-sm">
                  <strong>Note:</strong> As a {role}, you'll have access to features specific to your role. 
                  Students can access learning materials and track progress, teachers can manage classes and assignments, 
                  and parents can monitor their children's academic journey.
                </p>
              </div>
            </div>

            {/* Agreement Checkboxes */}
            <div className="mt-8 space-y-4 p-6 bg-gray-50 rounded-lg">
              <div className="flex items-start space-x-3">
                <input
                  id="terms"
                  type="checkbox"
                  checked={acceptedTerms}
                  onChange={(e) => setAcceptedTerms(e.target.checked)}
                  className="mt-1 h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded"
                />
                <label htmlFor="terms" className="text-sm text-gray-700">
                  I have read and agree to the <strong>Terms of Service</strong> and understand that I am 
                  responsible for complying with all the rules and guidelines outlined above.
                </label>
              </div>

              <div className="flex items-start space-x-3">
                <input
                  id="privacy"
                  type="checkbox"
                  checked={acceptedPrivacy}
                  onChange={(e) => setAcceptedPrivacy(e.target.checked)}
                  className="mt-1 h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded"
                />
                <label htmlFor="privacy" className="text-sm text-gray-700">
                  I have read and agree to the <strong>Privacy Policy</strong> and understand how my 
                  personal information will be collected, used, and protected.
                </label>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="mt-8 flex flex-col sm:flex-row gap-4 justify-between items-center">
              <Link
                to="/register"
                className="text-primary-600 hover:text-primary-500 font-medium"
              >
                ← Back to registration
              </Link>
              
              <button
                onClick={handleContinue}
                disabled={!allAccepted}
                className="inline-flex items-center px-6 py-3 border border-transparent text-base font-medium rounded-lg text-white bg-primary-600 hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <Check className="h-5 w-5 mr-2" />
                Accept & Continue
                <ArrowRight className="h-5 w-5 ml-2" />
              </button>
            </div>

            {email && (
              <div className="mt-4 text-center">
                <p className="text-sm text-gray-500">
                  Account will be created for: <strong>{email}</strong> as <strong>{role}</strong>
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Support Info */}
        <div className="mt-8 text-center text-sm text-gray-500">
          <p>
            Need help? Contact our support team at{' '}
            <a href="mailto:support@jipangelearn.com" className="text-primary-600 hover:text-primary-500">
              support@jipangelearn.com
            </a>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Agreement;