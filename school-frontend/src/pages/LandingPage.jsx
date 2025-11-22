// src/pages/LandingPage.jsx
import React from 'react';
import { Link } from 'react-router-dom';
import { 
  BookOpen, 
  Users, 
  BarChart3, 
  Shield, 
  CheckCircle, 
  Star,
  ArrowRight,
  GraduationCap
} from 'lucide-react';

const LandingPage = () => {
  const features = [
    {
      icon: BookOpen,
      title: 'Interactive Learning',
      description: 'Access comprehensive study materials, quizzes, and assignments tailored to your curriculum.'
    },
    {
      icon: BarChart3,
      title: 'Progress Tracking',
      description: 'Monitor your academic progress with detailed analytics and performance insights.'
    },
    {
      icon: Users,
      title: 'Parent Portal',
      description: 'Stay informed about your child\'s academic journey and communicate with teachers.'
    },
    {
      icon: Shield,
      title: 'Secure Platform',
      description: 'Enterprise-grade security ensuring your data privacy and safe learning environment.'
    }
  ];

  const testimonials = [
    {
      name: 'Sarah M.',
      role: 'Student',
      content: 'Jipange Learn made studying enjoyable and helped me improve my grades significantly.',
      avatar: 'SM'
    },
    {
      name: 'John K.',
      role: 'Parent',
      content: 'Being able to track my child\'s progress in real-time gives me peace of mind.',
      avatar: 'JK'
    },
    {
      name: 'Dr. Wanjiku',
      role: 'Teacher',
      content: 'The platform streamlined my teaching process and improved student engagement.',
      avatar: 'DW'
    }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-50 via-white to-success-50">
      {/* Navigation */}
      <nav className="bg-white/80 backdrop-blur-md border-b border-gray-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-gradient-to-r from-primary-600 to-success-600 rounded-lg flex items-center justify-center">
                <GraduationCap className="h-6 w-6 text-white" />
              </div>
              <span className="text-xl font-bold text-dark-900">Jipange Learn</span>
            </div>
            <div className="flex items-center space-x-4">
              <Link 
                to="/login" 
                className="text-dark-600 hover:text-dark-900 font-medium"
              >
                Sign In
              </Link>
              <Link 
                to="/register" 
                className="bg-primary-600 text-white px-6 py-2 rounded-lg font-medium hover:bg-primary-700 transition-colors"
              >
                Get Started
              </Link>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto text-center">
          <h1 className="text-4xl md:text-6xl font-bold text-dark-900 mb-6">
            Transform Your{' '}
            <span className="bg-gradient-to-r from-primary-600 to-success-600 bg-clip-text text-transparent">
              Learning Experience
            </span>
          </h1>
          <p className="text-xl text-dark-600 mb-8 max-w-3xl mx-auto">
            Jipange Learn connects students, teachers, and parents in a comprehensive educational ecosystem. 
            Track progress, access resources, and achieve academic excellence together.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
            <Link 
              to="/register" 
              className="bg-primary-600 text-white px-8 py-4 rounded-lg font-semibold hover:bg-primary-700 transition-colors flex items-center space-x-2"
            >
              <span>Start Learning Today</span>
              <ArrowRight className="h-5 w-5" />
            </Link>
            <Link 
              to="/agreement" 
              className="border border-dark-300 text-dark-700 px-8 py-4 rounded-lg font-semibold hover:bg-dark-50 transition-colors"
            >
              Learn More
            </Link>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-dark-900 mb-4">
              Everything You Need to Succeed
            </h2>
            <p className="text-xl text-dark-600 max-w-2xl mx-auto">
              Comprehensive tools and features designed to enhance the educational journey for everyone involved.
            </p>
          </div>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {features.map((feature, index) => (
              <div key={index} className="bg-gray-50 rounded-xl p-6 hover:shadow-lg transition-shadow">
                <div className="w-12 h-12 bg-primary-100 rounded-lg flex items-center justify-center mb-4">
                  <feature.icon className="h-6 w-6 text-primary-600" />
                </div>
                <h3 className="text-xl font-semibold text-dark-900 mb-2">
                  {feature.title}
                </h3>
                <p className="text-dark-600">
                  {feature.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-dark-900 mb-4">
              Trusted by Our Community
            </h2>
            <p className="text-xl text-dark-600">
              Hear from students, parents, and teachers who transformed their educational experience.
            </p>
          </div>
          
          <div className="grid md:grid-cols-3 gap-8">
            {testimonials.map((testimonial, index) => (
              <div key={index} className="bg-white rounded-xl p-6 shadow-sm">
                <div className="flex items-center space-x-4 mb-4">
                  <div className="w-12 h-12 bg-primary-100 rounded-full flex items-center justify-center">
                    <span className="font-semibold text-primary-600">{testimonial.avatar}</span>
                  </div>
                  <div>
                    <h4 className="font-semibold text-dark-900">{testimonial.name}</h4>
                    <p className="text-primary-600 text-sm">{testimonial.role}</p>
                  </div>
                </div>
                <p className="text-dark-600 italic">"{testimonial.content}"</p>
                <div className="flex mt-4">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className="h-4 w-4 text-yellow-400 fill-current" />
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-gradient-to-r from-primary-600 to-success-600">
        <div className="max-w-4xl mx-auto text-center px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">
            Ready to Transform Education?
          </h2>
          <p className="text-xl text-primary-100 mb-8">
            Join thousands of students, parents, and teachers already using Jipange Learn.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link 
              to="/register" 
              className="bg-white text-primary-600 px-8 py-4 rounded-lg font-semibold hover:bg-gray-100 transition-colors"
            >
              Create Free Account
            </Link>
            <Link 
              to="/agreement" 
              className="border border-white text-white px-8 py-4 rounded-lg font-semibold hover:bg-white/10 transition-colors"
            >
              Read Documentation
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-dark-900 text-white py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-4 gap-8">
            <div>
              <div className="flex items-center space-x-3 mb-4">
                <div className="w-8 h-8 bg-gradient-to-r from-primary-600 to-success-600 rounded-lg flex items-center justify-center">
                  <GraduationCap className="h-5 w-5 text-white" />
                </div>
                <span className="text-xl font-bold">Jipange Learn</span>
              </div>
              <p className="text-dark-300">
                Empowering education through technology and innovation.
              </p>
            </div>
            
            <div>
              <h4 className="font-semibold mb-4">Platform</h4>
              <ul className="space-y-2 text-dark-300">
                <li><Link to="/agreement" className="hover:text-white">For Students</Link></li>
                <li><Link to="/agreement" className="hover:text-white">For Teachers</Link></li>
                <li><Link to="/agreement" className="hover:text-white">For Parents</Link></li>
              </ul>
            </div>
            
            <div>
              <h4 className="font-semibold mb-4">Support</h4>
              <ul className="space-y-2 text-dark-300">
                <li><Link to="/agreement" className="hover:text-white">Help Center</Link></li>
                <li><Link to="/agreement" className="hover:text-white">Privacy Policy</Link></li>
                <li><Link to="/agreement" className="hover:text-white">Terms of Service</Link></li>
              </ul>
            </div>
            
            <div>
              <h4 className="font-semibold mb-4">Contact</h4>
              <ul className="space-y-2 text-dark-300">
                <li>Email: kipkoechlamartine@gmail.com</li>
                <li>Phone: +254 797428075</li>
                <li>Kakamega, Kenya</li>
              </ul>
            </div>
          </div>
          
          <div className="border-t border-dark-800 mt-8 pt-8 text-center text-dark-300">
            <p>&copy; 2025 Jipange Learn. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default LandingPage;