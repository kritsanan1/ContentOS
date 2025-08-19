const express = require('express');
const helmet = require('helmet');
const cors = require('cors');
const compression = require('compression');
const rateLimit = require('express-rate-limit');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;

// Import API functions
const {
    createCheckoutSession,
    handleStripeWebhook,
    subscribeToNewsletter,
    submitFeedback,
    sendWelcomeEmail,
    sendTrialEndingEmail
} = require('./api-config');

// Security middleware
app.use(helmet({
    contentSecurityPolicy: {
        directives: {
            defaultSrc: ["'self'"],
            styleSrc: ["'self'", "'unsafe-inline'", "https://cdn.tailwindcss.com"],
            scriptSrc: ["'self'", "'unsafe-inline'", "https://js.stripe.com", "https://cdn.tailwindcss.com"],
            imgSrc: ["'self'", "data:", "https://images.unsplash.com"],
            connectSrc: ["'self'", "https://api.stripe.com"],
            frameSrc: ["'self'", "https://js.stripe.com"]
        }
    }
}));

// CORS configuration
app.use(cors({
    origin: process.env.ALLOWED_ORIGINS?.split(',') || ['http://localhost:3000'],
    credentials: true
}));

// Compression for better performance
app.use(compression());

// Rate limiting
const limiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 100, // limit each IP to 100 requests per windowMs
    message: 'Too many requests from this IP, please try again later.'
});
app.use(limiter);

// Body parsing middleware
app.use('/api/stripe/webhook', express.raw({type: 'application/json'}));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Serve static files
app.use(express.static('.', {
    maxAge: '1d',
    etag: true
}));

// API Routes

/**
 * Create Stripe Checkout Session
 */
app.post('/api/create-checkout-session', async (req, res) => {
    try {
        const { plan, successUrl, cancelUrl } = req.body;
        
        if (!plan || !successUrl || !cancelUrl) {
            return res.status(400).json({ 
                error: 'Missing required parameters: plan, successUrl, cancelUrl' 
            });
        }
        
        const session = await createCheckoutSession(plan, successUrl, cancelUrl);
        res.json(session);
    } catch (error) {
        console.error('Checkout session error:', error);
        res.status(500).json({ error: 'Failed to create checkout session' });
    }
});

/**
 * Newsletter Subscription
 */
app.post('/api/newsletter/subscribe', async (req, res) => {
    try {
        const { email } = req.body;
        
        if (!email || !isValidEmail(email)) {
            return res.status(400).json({ error: 'Valid email address required' });
        }
        
        await subscribeToNewsletter(email);
        res.json({ success: true, message: 'Successfully subscribed to newsletter' });
    } catch (error) {
        console.error('Newsletter subscription error:', error);
        res.status(500).json({ error: 'Failed to subscribe to newsletter' });
    }
});

/**
 * Feedback Submission
 */
app.post('/api/feedback', async (req, res) => {
    try {
        const { rating, feedback, email, page } = req.body;
        
        if (!rating || !feedback || !email) {
            return res.status(400).json({ 
                error: 'Missing required fields: rating, feedback, email' 
            });
        }
        
        const feedbackData = {
            rating: parseInt(rating),
            feedback,
            email,
            page: page || 'unknown',
            timestamp: new Date().toISOString(),
            userAgent: req.headers['user-agent'],
            ip: req.ip
        };
        
        await submitFeedback(feedbackData);
        res.json({ success: true, message: 'Feedback submitted successfully' });
    } catch (error) {
        console.error('Feedback submission error:', error);
        res.status(500).json({ error: 'Failed to submit feedback' });
    }
});

/**
 * Stripe Webhook Handler
 */
app.post('/api/stripe/webhook', async (req, res) => {
    try {
        const result = await handleStripeWebhook(req);
        res.json(result);
    } catch (error) {
        console.error('Webhook error:', error);
        res.status(400).json({ error: error.message });
    }
});

/**
 * Contact Sales Form
 */
app.post('/api/contact-sales', async (req, res) => {
    try {
        const { name, email, company, message } = req.body;
        
        if (!name || !email || !company) {
            return res.status(400).json({ 
                error: 'Missing required fields: name, email, company' 
            });
        }
        
        // Send notification to sales team
        const sgMail = require('@sendgrid/mail');
        sgMail.setApiKey(process.env.SENDGRID_API_KEY);
        
        const msg = {
            to: 'sales@contentflow.com',
            from: {
                email: 'leads@contentflow.com',
                name: 'ContentFlow Pro Leads'
            },
            subject: `New Sales Inquiry from ${company}`,
            html: `
                <h2>New Sales Inquiry</h2>
                <p><strong>Name:</strong> ${name}</p>
                <p><strong>Email:</strong> ${email}</p>
                <p><strong>Company:</strong> ${company}</p>
                <p><strong>Message:</strong></p>
                <p>${message || 'No message provided'}</p>
                <p><strong>Timestamp:</strong> ${new Date().toISOString()}</p>
            `
        };
        
        await sgMail.send(msg);
        
        // Send auto-reply to prospect
        const autoReply = {
            to: email,
            from: {
                email: 'sales@contentflow.com',
                name: 'ContentFlow Pro Sales Team'
            },
            subject: 'Thank you for your interest in ContentFlow Pro',
            html: `
                <h2>Thank you for reaching out!</h2>
                <p>Hi ${name},</p>
                <p>Thank you for your interest in ContentFlow Pro. Our sales team will review your inquiry and get back to you within 24 hours.</p>
                <p>In the meantime, feel free to explore our <a href="https://contentflow.com/features">features</a> or start a <a href="https://contentflow.com/trial">free trial</a>.</p>
                <p>Best regards,<br>The ContentFlow Pro Sales Team</p>
            `
        };
        
        await sgMail.send(autoReply);
        
        res.json({ success: true, message: 'Contact form submitted successfully' });
    } catch (error) {
        console.error('Contact sales error:', error);
        res.status(500).json({ error: 'Failed to submit contact form' });
    }
});

/**
 * Health Check Endpoint
 */
app.get('/api/health', (req, res) => {
    res.json({ 
        status: 'healthy', 
        timestamp: new Date().toISOString(),
        version: '1.0.0'
    });
});

/**
 * Utility Functions
 */
function isValidEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
}

// Error handling middleware
app.use((error, req, res, next) => {
    console.error('Server error:', error);
    res.status(500).json({ 
        error: 'Internal server error',
        message: process.env.NODE_ENV === 'development' ? error.message : 'Something went wrong'
    });
});

// 404 handler
app.use('*', (req, res) => {
    res.status(404).json({ error: 'Endpoint not found' });
});

// Start server
app.listen(PORT, () => {
    console.log(`🚀 Sales page server running on port ${PORT}`);
    console.log(`📧 SendGrid integration: ${process.env.SENDGRID_API_KEY ? 'Configured' : 'Not configured'}`);
    console.log(`💳 Stripe integration: ${process.env.STRIPE_SECRET_KEY ? 'Configured' : 'Not configured'}`);
});

module.exports = app;