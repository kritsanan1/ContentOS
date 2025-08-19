# ContentFlow Pro Sales Page

A high-converting, professional SaaS sales page built with modern web technologies and integrated with Stripe for payments and SendGrid for email marketing.

## Features

### 🎨 Design & UX
- **Responsive Design**: Mobile-first approach with Tailwind CSS
- **Modern UI**: Clean, professional design with smooth animations
- **Performance Optimized**: Fast loading times and optimized images
- **SEO Optimized**: Meta tags, structured data, and semantic HTML

### 💳 Payment Integration
- **Stripe Checkout**: Secure payment processing with Stripe
- **Multiple Plans**: Starter, Professional, and Enterprise tiers
- **Free Trials**: 14-day free trial for all plans
- **Webhook Handling**: Automated subscription management

### 📧 Email Marketing
- **SendGrid Integration**: Automated email campaigns
- **Newsletter Signup**: Lead capture with exit-intent detection
- **Transactional Emails**: Welcome, trial ending, payment failed emails
- **Customer Feedback**: Automated feedback collection and notifications

### 📊 Analytics & Tracking
- **Google Analytics**: Comprehensive event tracking
- **Conversion Tracking**: Monitor signup and purchase events
- **Scroll Depth Tracking**: Measure user engagement
- **Performance Monitoring**: Page load and interaction metrics

## Quick Start

### 1. Installation

```bash
npm install
```

### 2. Environment Setup

Copy the example environment file and configure your API keys:

```bash
cp .env.example .env
```

Edit `.env` with your actual API keys:
- Stripe secret and publishable keys
- SendGrid API key and template IDs
- Google Analytics measurement ID

### 3. Stripe Setup

1. Create products and prices in your Stripe dashboard
2. Update the `STRIPE_PRICES` object in `api-config.js` with your actual price IDs
3. Set up webhook endpoints in Stripe dashboard pointing to `/api/stripe/webhook`

### 4. SendGrid Setup

1. Create email templates in SendGrid for:
   - Welcome email
   - Trial ending notification
   - Payment failed notification
2. Create a marketing list for newsletter subscribers
3. Update template IDs in your `.env` file

### 5. Run the Server

```bash
npm start
```

Visit `http://localhost:3000` to see your sales page.

## API Endpoints

### Payment Processing
- `POST /api/create-checkout-session` - Create Stripe checkout session
- `POST /api/stripe/webhook` - Handle Stripe webhooks

### Email Marketing
- `POST /api/newsletter/subscribe` - Subscribe to newsletter
- `POST /api/contact-sales` - Contact sales form submission

### Customer Feedback
- `POST /api/feedback` - Submit customer feedback

### Utilities
- `GET /api/health` - Health check endpoint

## File Structure

```
├── sales-page.html          # Main sales page
├── api-config.js           # API integration functions
├── server.js               # Express server setup
├── package.json            # Dependencies and scripts
├── .env.example            # Environment variables template
└── README.md               # This file
```

## Customization

### Styling
The page uses Tailwind CSS with custom color palette:
- `sage`: Primary brand color (#497552)
- `cream`: Background color (#faf9f7)
- `warm-blue`, `dusty-purple`, `warm-amber`: Accent colors

### Content
Update the following sections in `sales-page.html`:
- Hero section copy and images
- Feature descriptions and benefits
- Pricing plans and features
- Testimonials and customer quotes
- FAQ content

### Integrations
Configure API integrations in `api-config.js`:
- Stripe price IDs for your plans
- SendGrid template IDs
- Email addresses for notifications

## SEO Optimization

The page includes comprehensive SEO optimization:

### Meta Tags
- Title, description, and keywords
- Open Graph tags for social sharing
- Twitter Card meta tags
- Canonical URLs

### Structured Data
- JSON-LD schema for SoftwareApplication
- Product pricing and rating information
- Organization and contact details

### Performance
- Image optimization with lazy loading
- Critical resource preloading
- Compression and caching headers
- Minified CSS and JavaScript

## Security Features

### Data Protection
- Helmet.js for security headers
- CORS configuration
- Rate limiting on API endpoints
- Input validation and sanitization

### Payment Security
- Stripe's secure checkout flow
- Webhook signature verification
- No sensitive data stored locally

## Analytics & Tracking

### Google Analytics Events
- Page views and user interactions
- Conversion tracking (signups, purchases)
- Scroll depth measurement
- Video engagement tracking

### Custom Events
- Plan selection tracking
- Newsletter signup tracking
- Contact form submissions
- Error tracking and monitoring

## Deployment

### Environment Variables
Ensure all required environment variables are set:
- Stripe API keys
- SendGrid API key and template IDs
- Database connection string (if using)
- Allowed origins for CORS

### Production Checklist
- [ ] Update Stripe keys to live mode
- [ ] Configure production SendGrid templates
- [ ] Set up proper domain and SSL
- [ ] Configure CDN for static assets
- [ ] Set up monitoring and logging
- [ ] Test all payment flows
- [ ] Verify email deliverability

## Support

For questions or issues:
- Check the FAQ section on the sales page
- Review the API documentation
- Contact support at support@contentflow.com

## License

MIT License - see LICENSE file for details.