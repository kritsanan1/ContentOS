import React, { useState, useEffect } from 'react';
import { Crown, AlertTriangle, CheckCircle } from 'lucide-react';
import { getUserSubscription } from '../services/stripe';
import { getProductByPriceId } from '../stripe-config';

const SubscriptionStatus = () => {
  const [subscription, setSubscription] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchSubscription = async () => {
      try {
        const data = await getUserSubscription();
        setSubscription(data);
      } catch (error) {
        console.error('Error fetching subscription:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchSubscription();
  }, []);

  if (loading) {
    return (
      <div className="bg-white rounded-xl p-4 shadow-soft border border-neutral-100">
        <div className="animate-pulse">
          <div className="h-4 bg-neutral-200 rounded w-3/4 mb-2"></div>
          <div className="h-3 bg-neutral-200 rounded w-1/2"></div>
        </div>
      </div>
    );
  }

  if (!subscription || !subscription.subscription_id) {
    return (
      <div className="bg-amber-50 border border-amber-200 rounded-xl p-4">
        <div className="flex items-center space-x-3">
          <AlertTriangle className="w-5 h-5 text-amber-600" />
          <div>
            <h3 className="font-medium text-amber-900">No Active Subscription</h3>
            <p className="text-sm text-amber-700">Upgrade to unlock all features</p>
          </div>
        </div>
      </div>
    );
  }

  const product = getProductByPriceId(subscription.price_id);
  const isActive = subscription.subscription_status === 'active';

  return (
    <div className={`rounded-xl p-4 shadow-soft border ${
      isActive 
        ? 'bg-green-50 border-green-200' 
        : 'bg-amber-50 border-amber-200'
    }`}>
      <div className="flex items-center space-x-3">
        {isActive ? (
          <CheckCircle className="w-5 h-5 text-green-600" />
        ) : (
          <AlertTriangle className="w-5 h-5 text-amber-600" />
        )}
        <div className="flex-1">
          <div className="flex items-center space-x-2">
            <Crown className="w-4 h-4 text-sage" />
            <h3 className="font-medium text-neutral-900">
              {product?.name || 'Subscription'} Plan
            </h3>
          </div>
          <p className={`text-sm ${
            isActive ? 'text-green-700' : 'text-amber-700'
          }`}>
            Status: {subscription.subscription_status.replace('_', ' ')}
          </p>
        </div>
      </div>
    </div>
  );
};

export default SubscriptionStatus;