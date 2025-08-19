import React, { useState } from 'react';
import { Check, Zap, Crown, Building, Rocket } from 'lucide-react';
import { products } from '../stripe-config';
import { useAuth } from '../hooks/useAuth';
import { createCheckoutSession } from '../services/stripe';

const Pricing = () => {
  const [loading, setLoading] = useState<string | null>(null);
  const { user } = useAuth();

  const handleSubscribe = async (priceId: string, productName: string) => {
    if (!user) {
      window.location.href = '/login';
      return;
    }

    setLoading(priceId);
    
    try {
      const { url } = await createCheckoutSession({
        priceId,
        mode: 'subscription',
        successUrl: `${window.location.origin}/success`,
        cancelUrl: `${window.location.origin}/pricing`
      });

      if (url) {
        window.location.href = url;
      }
    } catch (error) {
      console.error('Error creating checkout session:', error);
      // You could add a toast notification here
    } finally {
      setLoading(null);
    }
  };

  const getProductIcon = (name: string) => {
    switch (name) {
      case 'STARTER':
        return <Zap className="w-8 h-8 text-white" />;
      case 'PROFESSIONAL':
        return <Crown className="w-8 h-8 text-white" />;
      case 'ENTERPRISE':
        return <Building className="w-8 h-8 text-white" />;
      case 'AGENCY':
        return <Rocket className="w-8 h-8 text-white" />;
      default:
        return <Zap className="w-8 h-8 text-white" />;
    }
  };

  const getProductColor = (name: string) => {
    switch (name) {
      case 'STARTER':
        return 'bg-warm-blue';
      case 'PROFESSIONAL':
        return 'bg-sage';
      case 'ENTERPRISE':
        return 'bg-dusty-purple';
      case 'AGENCY':
        return 'bg-warm-amber';
      default:
        return 'bg-sage';
    }
  };

  const isPopular = (name: string) => name === 'PROFESSIONAL';

  return (
    <div className="max-w-7xl mx-auto px-6 py-8">
      <div className="text-center mb-12">
        <h1 className="text-4xl font-bold text-neutral-900 mb-4">
          Choose Your Plan
        </h1>
        <p className="text-xl text-neutral-600 max-w-3xl mx-auto">
          Scale your social media management with our flexible pricing plans. 
          Start with what you need and upgrade as you grow.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
        {products.map((product) => (
          <div
            key={product.id}
            className={`relative bg-white rounded-2xl shadow-soft border border-neutral-100 p-8 hover:shadow-medium transition-all duration-300 ${
              isPopular(product.name) ? 'ring-2 ring-sage/20 scale-105' : ''
            }`}
          >
            {isPopular(product.name) && (
              <div className="absolute -top-4 left-1/2 transform -translate-x-1/2">
                <span className="bg-sage text-white px-4 py-2 rounded-full text-sm font-medium">
                  Most Popular
                </span>
              </div>
            )}

            <div className="text-center mb-8">
              <div className={`w-16 h-16 ${getProductColor(product.name)} rounded-2xl flex items-center justify-center mx-auto mb-4`}>
                {getProductIcon(product.name)}
              </div>
              <h3 className="text-2xl font-bold text-neutral-900 mb-2">{product.name}</h3>
              <div className="text-4xl font-bold text-neutral-900 mb-1">
                ${product.price}
                <span className="text-lg font-normal text-neutral-500">/month</span>
              </div>
            </div>

            <div className="mb-8">
              <div className="text-sm text-neutral-600 leading-relaxed">
                {product.description.split('.').map((sentence, index) => {
                  if (sentence.trim().startsWith('Limits:') || sentence.trim().startsWith('Features:')) {
                    return (
                      <div key={index} className="mb-3">
                        <div className="font-semibold text-neutral-800 mb-2">
                          {sentence.trim().replace(':', '')}:
                        </div>
                      </div>
                    );
                  } else if (sentence.trim()) {
                    return (
                      <div key={index} className="flex items-start space-x-2 mb-2">
                        <Check className="w-4 h-4 text-sage mt-0.5 flex-shrink-0" />
                        <span>{sentence.trim()}</span>
                      </div>
                    );
                  }
                  return null;
                })}
              </div>
            </div>

            <button
              onClick={() => handleSubscribe(product.priceId, product.name)}
              disabled={loading === product.priceId}
              className={`w-full py-3 px-4 rounded-xl font-medium transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed ${
                isPopular(product.name)
                  ? 'bg-sage hover:bg-sage/90 text-white'
                  : 'bg-neutral-100 hover:bg-neutral-200 text-neutral-900'
              }`}
            >
              {loading === product.priceId ? (
                <div className="flex items-center justify-center space-x-2">
                  <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-current"></div>
                  <span>Processing...</span>
                </div>
              ) : (
                `Get ${product.name}`
              )}
            </button>
          </div>
        ))}
      </div>

      <div className="mt-16 text-center">
        <div className="bg-neutral-50 rounded-2xl p-8">
          <h3 className="text-2xl font-bold text-neutral-900 mb-4">
            Need a Custom Solution?
          </h3>
          <p className="text-neutral-600 mb-6 max-w-2xl mx-auto">
            Looking for enterprise features, custom integrations, or have specific requirements? 
            We'd love to discuss a tailored solution for your organization.
          </p>
          <button className="bg-sage hover:bg-sage/90 text-white px-8 py-3 rounded-xl font-medium transition-colors duration-200">
            Contact Sales
          </button>
        </div>
      </div>
    </div>
  );
};

export default Pricing;