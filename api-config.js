// API Configuration and Integration Functions
// This file contains the backend API integrations for Stripe and SendGrid

const API_CONFIG = {
    STRIPE_SECRET_KEY: process.env.STRIPE_SECRET_KEY || 'sk_test_your_stripe_secret_key',
    SENDGRID_API_KEY: process.env.SENDGRID_API_KEY || 'your_sendgrid_api_key',
    WEBHOOK_SECRET: process.env.STRIPE_WEBHOOK_SECRET || 'whsec_your_webhook_secret'
};

// Stripe Price IDs for different plans
const STRIPE_PRICES = {
    starter: 'price_1234567890_starter',
    professional: 'price_1234567890_professional', 
    enterprise: 'price_1234567890_enterprise'
};

/**
 * Create Stripe Checkout Session
 * This function creates a new checkout session for the selected plan
 */
async function createCheckoutSession(plan, successUrl, cancelUrl) {
    const stripe = require('stripe')(API_CONFIG.STRIPE_SECRET_KEY);
    
    try {
        const session = await stripe.checkout.sessions.create({
            payment_method_types: ['card'],
            line_items: [{
                price: STRIPE_PRICES[plan],
                quantity: 1,
            }],
            mode: 'subscription',
            success_url: successUrl,
            cancel_url: cancelUrl,
            allow_promotion_codes: true,
            billing_address_collection: 'required',
            customer_creation: 'always',
            metadata: {
                plan: plan,
                source: 'sales_page'
            },
            subscription_data: {
                trial_period_days: 14,
                metadata: {
                    plan: plan,
                    source: 'sales_page'
                }
            }
        });
        
        return { url: session.url, sessionId: session.id };
    } catch (error) {
        console.error('Stripe checkout error:', error);
        throw new Error('Failed to create checkout session');
    }
}

/**
 * Handle Stripe Webhooks
 * Process webhook events from Stripe for subscription management
 */
async function handleStripeWebhook(request) {
    const stripe = require('stripe')(API_CONFIG.STRIPE_SECRET_KEY);
    const sig = request.headers['stripe-signature'];
    
    let event;
    
    try {
        event = stripe.webhooks.constructEvent(request.body, sig, API_CONFIG.WEBHOOK_SECRET);
    } catch (err) {
        console.error('Webhook signature verification failed:', err);
        throw new Error('Invalid webhook signature');
    }
    
    switch (event.type) {
        case 'checkout.session.completed':
            await handleSuccessfulPayment(event.data.object);
            break;
        case 'customer.subscription.created':
            await handleSubscriptionCreated(event.data.object);
            break;
        case 'customer.subscription.updated':
            await handleSubscriptionUpdated(event.data.object);
            break;
        case 'customer.subscription.deleted':
            await handleSubscriptionCanceled(event.data.object);
            break;
        case 'invoice.payment_failed':
            await handlePaymentFailed(event.data.object);
            break;
        default:
            console.log(`Unhandled event type: ${event.type}`);
    }
    
    return { received: true };
}

/**
 * Handle Successful Payment
 * Send welcome email and set up customer account
 */
async function handleSuccessfulPayment(session) {
    const customerEmail = session.customer_details.email;
    const planType = session.metadata.plan;
    
    try {
        // Send welcome email via SendGrid
        await sendWelcomeEmail(customerEmail, planType);
        
        // Create customer record in database
        await createCustomerRecord({
            stripeCustomerId: session.customer,
            email: customerEmail,
            plan: planType,
            subscriptionId: session.subscription,
            trialEnd: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000) // 14 days from now
        });
        
        console.log(`Successfully processed payment for ${customerEmail}`);
    } catch (error) {
        console.error('Error handling successful payment:', error);
    }
}

/**
 * SendGrid Email Functions
 */
async function sendWelcomeEmail(email, plan) {
    const sgMail = require('@sendgrid/mail');
    sgMail.setApiKey(API_CONFIG.SENDGRID_API_KEY);
    
    const msg = {
        to: email,
        from: {
            email: 'welcome@contentflow.com',
            name: 'ContentFlow Pro Team'
        },
        templateId: 'd-welcome-template-id', // Replace with actual SendGrid template ID
        dynamicTemplateData: {
            plan: plan,
            trial_days: 14,
            dashboard_url: 'https://app.contentflow.com/dashboard',
            support_url: 'https://contentflow.com/support'
        }
    };
    
    try {
        await sgMail.send(msg);
        console.log(`Welcome email sent to ${email}`);
    } catch (error) {
        console.error('SendGrid error:', error);
        throw error;
    }
}

async function sendTrialEndingEmail(email, daysLeft) {
    const sgMail = require('@sendgrid/mail');
    sgMail.setApiKey(API_CONFIG.SENDGRID_API_KEY);
    
    const msg = {
        to: email,
        from: {
            email: 'notifications@contentflow.com',
            name: 'ContentFlow Pro'
        },
        templateId: 'd-trial-ending-template-id', // Replace with actual template ID
        dynamicTemplateData: {
            days_left: daysLeft,
            upgrade_url: 'https://app.contentflow.com/billing',
            features_url: 'https://contentflow.com/features'
        }
    };
    
    try {
        await sgMail.send(msg);
        console.log(`Trial ending email sent to ${email}`);
    } catch (error) {
        console.error('SendGrid error:', error);
    }
}

async function sendPaymentFailedEmail(email) {
    const sgMail = require('@sendgrid/mail');
    sgMail.setApiKey(API_CONFIG.SENDGRID_API_KEY);
    
    const msg = {
        to: email,
        from: {
            email: 'billing@contentflow.com',
            name: 'ContentFlow Pro Billing'
        },
        templateId: 'd-payment-failed-template-id', // Replace with actual template ID
        dynamicTemplateData: {
            update_payment_url: 'https://app.contentflow.com/billing/update-payment',
            support_url: 'https://contentflow.com/support'
        }
    };
    
    try {
        await sgMail.send(msg);
        console.log(`Payment failed email sent to ${email}`);
    } catch (error) {
        console.error('SendGrid error:', error);
    }
}

/**
 * Newsletter Subscription with SendGrid
 */
async function subscribeToNewsletter(email) {
    const sgClient = require('@sendgrid/client');
    sgClient.setApiKey(API_CONFIG.SENDGRID_API_KEY);
    
    const data = {
        list_ids: ['your-newsletter-list-id'], // Replace with actual list ID
        contacts: [{
            email: email,
            custom_fields: {
                source: 'sales_page',
                signup_date: new Date().toISOString()
            }
        }]
    };
    
    try {
        const response = await sgClient.request({
            url: '/v3/marketing/contacts',
            method: 'PUT',
            body: data
        });
        
        console.log(`Newsletter subscription successful for ${email}`);
        return true;
    } catch (error) {
        console.error('Newsletter subscription error:', error);
        throw error;
    }
}

/**
 * Customer Feedback Collection
 */
async function submitFeedback(feedbackData) {
    try {
        // Store feedback in database
        await storeFeedback(feedbackData);
        
        // Send notification to team via SendGrid
        await sendFeedbackNotification(feedbackData);
        
        return true;
    } catch (error) {
        console.error('Feedback submission error:', error);
        throw error;
    }
}

async function sendFeedbackNotification(feedbackData) {
    const sgMail = require('@sendgrid/mail');
    sgMail.setApiKey(API_CONFIG.SENDGRID_API_KEY);
    
    const msg = {
        to: 'feedback@contentflow.com',
        from: {
            email: 'system@contentflow.com',
            name: 'ContentFlow Pro System'
        },
        subject: `New Feedback Received - Rating: ${feedbackData.rating}/5`,
        html: `
            <h2>New Customer Feedback</h2>
            <p><strong>Rating:</strong> ${feedbackData.rating}/5</p>
            <p><strong>Email:</strong> ${feedbackData.email}</p>
            <p><strong>Feedback:</strong></p>
            <p>${feedbackData.feedback}</p>
            <p><strong>Page:</strong> ${feedbackData.page}</p>
            <p><strong>Timestamp:</strong> ${feedbackData.timestamp}</p>
        `
    };
    
    try {
        await sgMail.send(msg);
        console.log('Feedback notification sent to team');
    } catch (error) {
        console.error('Failed to send feedback notification:', error);
    }
}

/**
 * Database Functions (placeholder - implement with your preferred database)
 */
async function createCustomerRecord(customerData) {
    // Implement database insertion logic
    console.log('Creating customer record:', customerData);
    
    // Example with a hypothetical database client
    // await db.customers.create(customerData);
}

async function storeFeedback(feedbackData) {
    // Implement feedback storage logic
    console.log('Storing feedback:', feedbackData);
    
    // Example with a hypothetical database client
    // await db.feedback.create(feedbackData);
}

/**
 * Webhook Event Handlers
 */
async function handleSubscriptionCreated(subscription) {
    console.log('Subscription created:', subscription.id);
    
    // Update customer record with subscription details
    // Send onboarding email sequence
    // Set up trial ending reminder
}

async function handleSubscriptionUpdated(subscription) {
    console.log('Subscription updated:', subscription.id);
    
    // Update customer record
    // Handle plan changes
    // Send confirmation email if needed
}

async function handleSubscriptionCanceled(subscription) {
    console.log('Subscription canceled:', subscription.id);
    
    // Update customer record
    // Send cancellation confirmation
    // Trigger win-back email sequence
}

async function handlePaymentFailed(invoice) {
    console.log('Payment failed for invoice:', invoice.id);
    
    // Get customer email from invoice
    const customerEmail = invoice.customer_email;
    
    // Send payment failed email
    await sendPaymentFailedEmail(customerEmail);
    
    // Update customer record with payment failure
}

/**
 * Module exports
 */
module.exports = {
    createCheckoutSession,
    handleStripeWebhook,
    subscribeToNewsletter,
    submitFeedback,
    sendWelcomeEmail,
    sendTrialEndingEmail,
    sendPaymentFailedEmail
};