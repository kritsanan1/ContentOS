import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle, ArrowRight, Sparkles } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { getUserSubscription } from '../services/stripe';

const Success = () => {
  const [subscriptionData, setSubscriptionData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();

  useEffect(() => {
    const fetchSubscriptionData = async () => {
      if (!user) return;

      try {
        const data = await getUserSubscription();
        setSubscriptionData(data);
      } catch (error) {
        console.error('Error fetching subscription data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchSubscriptionData();
  }, [user]);

  if (loading) {
    return (
      <div className="min-h-screen bg-cream flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-sage"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-cream flex items-center justify-center px-4">
      <div className="max-w-2xl w-full">
        <div className="bg-white rounded-2xl shadow-soft border border-neutral-100 p-8 text-center">
          <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <CheckCircle className="w-12 h-12 text-green-600" />
          </div>

          <h1 className="text-3xl font-bold text-neutral-900 mb-4">
            Welcome to ContentFlow!
          </h1>
          
          <p className="text-lg text-neutral-600 mb-8">
            Your subscription has been successfully activated. You're now ready to start managing your social media content like a pro.
          </p>

          {subscriptionData && (
            <div className="bg-sage/5 border border-sage/20 rounded-xl p-6 mb-8">
              <div className="flex items-center justify-center space-x-3 mb-4">
                <Sparkles className="w-6 h-6 text-sage" />
                <h2 className="text-xl font-semibold text-neutral-900">
                  {subscriptionData.plan_name || 'Your Plan'} Plan Active
                </h2>
              </div>
              <p className="text-neutral-600">
                You now have access to all the features included in your subscription plan.
              </p>
            </div>
          )}

          <div className="space-y-4">
            <Link
              to="/"
              className="w-full bg-sage hover:bg-sage/90 text-white py-3 px-6 rounded-xl font-medium transition-colors duration-200 flex items-center justify-center space-x-2"
            >
              <span>Go to Dashboard</span>
              <ArrowRight className="w-5 h-5" />
            </Link>

            <Link
              to="/calendar"
              className="w-full bg-neutral-100 hover:bg-neutral-200 text-neutral-900 py-3 px-6 rounded-xl font-medium transition-colors duration-200"
            >
              Start Planning Content
            </Link>
          </div>

          <div className="mt-8 pt-8 border-t border-neutral-200">
            <h3 className="text-lg font-semibold text-neutral-900 mb-4">What's Next?</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
              <div className="text-center">
                <div className="w-10 h-10 bg-warm-blue/10 rounded-xl flex items-center justify-center mx-auto mb-2">
                  <span className="text-warm-blue font-bold">1</span>
                </div>
                <p className="font-medium text-neutral-900">Set up your social accounts</p>
                <p className="text-neutral-600">Connect your social media platforms</p>
              </div>
              <div className="text-center">
                <div className="w-10 h-10 bg-dusty-purple/10 rounded-xl flex items-center justify-center mx-auto mb-2">
                  <span className="text-dusty-purple font-bold">2</span>
                </div>
                <p className="font-medium text-neutral-900">Create your first content</p>
                <p className="text-neutral-600">Use our AI tools to generate content</p>
              </div>
              <div className="text-center">
                <div className="w-10 h-10 bg-warm-amber/10 rounded-xl flex items-center justify-center mx-auto mb-2">
                  <span className="text-warm-amber font-bold">3</span>
                </div>
                <p className="font-medium text-neutral-900">Schedule and publish</p>
                <p className="text-neutral-600">Plan your content calendar</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Success;