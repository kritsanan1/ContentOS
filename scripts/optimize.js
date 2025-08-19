#!/usr/bin/env node

/**
 * Build optimization script for ContentFlow Pro Sales Page
 * This script optimizes the sales page for production deployment
 */

const fs = require('fs');
const path = require('path');
const { minify } = require('html-minifier-terser');

console.log('🚀 Starting build optimization...');

// HTML Minification Options
const htmlMinifyOptions = {
    collapseWhitespace: true,
    removeComments: true,
    removeRedundantAttributes: true,
    removeScriptTypeAttributes: true,
    removeStyleLinkTypeAttributes: true,
    useShortDoctype: true,
    minifyCSS: true,
    minifyJS: true,
    removeEmptyAttributes: true,
    removeOptionalTags: true
};

// CSS Optimization
function optimizeCSS() {
    console.log('📝 Optimizing CSS...');
    
    const cssContent = fs.readFileSync('styles.css', 'utf8');
    
    // Remove comments and unnecessary whitespace
    const optimizedCSS = cssContent
        .replace(/\/\*[\s\S]*?\*\//g, '') // Remove comments
        .replace(/\s+/g, ' ') // Collapse whitespace
        .replace(/;\s*}/g, '}') // Remove unnecessary semicolons
        .trim();
    
    // Create optimized directory
    if (!fs.existsSync('dist')) {
        fs.mkdirSync('dist');
    }
    
    fs.writeFileSync('dist/styles.min.css', optimizedCSS);
    console.log('✅ CSS optimized and saved to dist/styles.min.css');
}

// HTML Optimization
async function optimizeHTML() {
    console.log('📄 Optimizing HTML...');
    
    const htmlContent = fs.readFileSync('sales-page.html', 'utf8');
    
    try {
        const minifiedHTML = await minify(htmlContent, htmlMinifyOptions);
        
        // Create optimized directory
        if (!fs.existsSync('dist')) {
            fs.mkdirSync('dist');
        }
        
        fs.writeFileSync('dist/sales-page.min.html', minifiedHTML);
        console.log('✅ HTML optimized and saved to dist/sales-page.min.html');
        
        // Calculate compression ratio
        const originalSize = Buffer.byteLength(htmlContent, 'utf8');
        const minifiedSize = Buffer.byteLength(minifiedHTML, 'utf8');
        const compressionRatio = ((originalSize - minifiedSize) / originalSize * 100).toFixed(1);
        
        console.log(`📊 HTML compression: ${originalSize} bytes → ${minifiedSize} bytes (${compressionRatio}% reduction)`);
    } catch (error) {
        console.error('❌ HTML minification failed:', error);
    }
}

// Generate Critical CSS
function generateCriticalCSS() {
    console.log('🎯 Generating critical CSS...');
    
    // Critical CSS for above-the-fold content
    const criticalCSS = `
        /* Critical CSS for above-the-fold content */
        body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, Cantarell, sans-serif; }
        .bg-sage { background-color: #497552; }
        .bg-cream { background-color: #faf9f7; }
        .text-sage { color: #497552; }
        .shadow-soft { box-shadow: 0 2px 8px -2px rgba(0, 0, 0, 0.08); }
        .shadow-medium { box-shadow: 0 4px 16px -4px rgba(0, 0, 0, 0.12); }
        .transition-all { transition: all 0.3s ease; }
        .transform { transform: translateZ(0); }
        .hover\\:scale-105:hover { transform: scale(1.05); }
    `;
    
    fs.writeFileSync('dist/critical.css', criticalCSS.trim());
    console.log('✅ Critical CSS generated');
}

// Create Production HTML with Optimizations
function createProductionHTML() {
    console.log('🏗️ Creating production HTML...');
    
    let htmlContent = fs.readFileSync('sales-page.html', 'utf8');
    
    // Replace development Tailwind CDN with production build
    htmlContent = htmlContent.replace(
        '<script src="https://cdn.tailwindcss.com"></script>',
        '<link rel="stylesheet" href="styles.min.css">'
    );
    
    // Add critical CSS inline
    const criticalCSS = fs.readFileSync('dist/critical.css', 'utf8');
    htmlContent = htmlContent.replace(
        '</head>',
        `<style>${criticalCSS}</style></head>`
    );
    
    // Add preconnect for external resources
    htmlContent = htmlContent.replace(
        '<head>',
        `<head>
    <link rel="preconnect" href="https://js.stripe.com">
    <link rel="preconnect" href="https://images.unsplash.com">
    <link rel="dns-prefetch" href="https://api.sendgrid.com">`
    );
    
    fs.writeFileSync('dist/index.html', htmlContent);
    console.log('✅ Production HTML created');
}

// Generate Sitemap
function generateSitemap() {
    console.log('🗺️ Generating sitemap...');
    
    const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
    <url>
        <loc>https://contentflow.com/</loc>
        <lastmod>${new Date().toISOString().split('T')[0]}</lastmod>
        <changefreq>weekly</changefreq>
        <priority>1.0</priority>
    </url>
    <url>
        <loc>https://contentflow.com/#features</loc>
        <lastmod>${new Date().toISOString().split('T')[0]}</lastmod>
        <changefreq>monthly</changefreq>
        <priority>0.8</priority>
    </url>
    <url>
        <loc>https://contentflow.com/#pricing</loc>
        <lastmod>${new Date().toISOString().split('T')[0]}</lastmod>
        <changefreq>monthly</changefreq>
        <priority>0.9</priority>
    </url>
    <url>
        <loc>https://contentflow.com/#testimonials</loc>
        <lastmod>${new Date().toISOString().split('T')[0]}</lastmod>
        <changefreq>monthly</changefreq>
        <priority>0.7</priority>
    </url>
</urlset>`;
    
    fs.writeFileSync('dist/sitemap.xml', sitemap);
    console.log('✅ Sitemap generated');
}

// Generate Robots.txt
function generateRobots() {
    console.log('🤖 Generating robots.txt...');
    
    const robots = `User-agent: *
Allow: /

Sitemap: https://contentflow.com/sitemap.xml

# Block access to admin areas
Disallow: /admin/
Disallow: /api/
Disallow: /.env

# Allow access to important pages
Allow: /
Allow: /#features
Allow: /#pricing
Allow: /#testimonials`;
    
    fs.writeFileSync('dist/robots.txt', robots);
    console.log('✅ Robots.txt generated');
}

// Performance Analysis
function analyzePerformance() {
    console.log('📊 Analyzing performance...');
    
    const htmlSize = fs.statSync('sales-page.html').size;
    const cssSize = fs.statSync('styles.css').size;
    const minHtmlSize = fs.statSync('dist/sales-page.min.html').size;
    const minCssSize = fs.statSync('dist/styles.min.css').size;
    
    console.log('\n📈 Performance Analysis:');
    console.log(`HTML: ${htmlSize} bytes → ${minHtmlSize} bytes (${((htmlSize - minHtmlSize) / htmlSize * 100).toFixed(1)}% reduction)`);
    console.log(`CSS: ${cssSize} bytes → ${minCssSize} bytes (${((cssSize - minCssSize) / cssSize * 100).toFixed(1)}% reduction)`);
    console.log(`Total size reduction: ${htmlSize + cssSize - minHtmlSize - minCssSize} bytes`);
}

// Main optimization function
async function optimize() {
    try {
        console.log('🎯 ContentFlow Pro Sales Page Optimization\n');
        
        // Run optimizations
        optimizeCSS();
        await optimizeHTML();
        generateCriticalCSS();
        createProductionHTML();
        generateSitemap();
        generateRobots();
        analyzePerformance();
        
        console.log('\n🎉 Build optimization completed successfully!');
        console.log('\n📁 Optimized files available in ./dist/ directory:');
        console.log('   - index.html (production-ready)');
        console.log('   - styles.min.css (minified styles)');
        console.log('   - critical.css (above-the-fold styles)');
        console.log('   - sitemap.xml (SEO sitemap)');
        console.log('   - robots.txt (search engine instructions)');
        
    } catch (error) {
        console.error('❌ Optimization failed:', error);
        process.exit(1);
    }
}

// Run optimization if called directly
if (require.main === module) {
    optimize();
}

module.exports = {
    optimize,
    optimizeCSS,
    optimizeHTML,
    generateCriticalCSS,
    generateSitemap,
    generateRobots
};