import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

export interface Template {
  id: string;
  name: string;
  description: string;
  icon: string;
  color: string;
  htmlContent: string;
  cssContent: string;
  createdAt?: Date;
  lastModified?: Date;
}

@Injectable({
  providedIn: 'root'
})
export class TemplateService {
  private templatesSubject = new BehaviorSubject<Template[]>([]);
  public templates$ = this.templatesSubject.asObservable();

  constructor() {
    this.loadDefaultTemplates();
  }

  private loadDefaultTemplates() {
    const defaultTemplates: Template[] = [
      {
        id: 'business',
        name: 'Business',
        description: 'Professional business website',
        icon: 'bi-briefcase',
        color: 'primary',
        htmlContent: this.getBusinessTemplate(),
        cssContent: this.getBusinessCSS(),
        createdAt: new Date(),
        lastModified: new Date()
      },
      {
        id: 'ecommerce',
        name: 'E-commerce',
        description: 'Online store template',
        icon: 'bi-shop',
        color: 'success',
        htmlContent: this.getEcommerceTemplate(),
        cssContent: this.getEcommerceCSS(),
        createdAt: new Date(),
        lastModified: new Date()
      },
      {
        id: 'restaurant',
        name: 'Restaurant',
        description: 'Food menu website',
        icon: 'bi-cup-hot',
        color: 'warning',
        htmlContent: this.getRestaurantTemplate(),
        cssContent: this.getRestaurantCSS(),
        createdAt: new Date(),
        lastModified: new Date()
      },
      {
        id: 'portfolio',
        name: 'Portfolio',
        description: 'Creative portfolio showcase',
        icon: 'bi-person-badge',
        color: 'info',
        htmlContent: this.getPortfolioTemplate(),
        cssContent: this.getPortfolioCSS(),
        createdAt: new Date(),
        lastModified: new Date()
      }
    ];

    this.templatesSubject.next(defaultTemplates);
  }

  getTemplates(): Template[] {
    return this.templatesSubject.value;
  }

  getTemplateById(id: string): Template | undefined {
    return this.getTemplates().find(template => template.id === id);
  }

  updateTemplate(updatedTemplate: Template): void {
    const templates = this.getTemplates();
    const index = templates.findIndex(t => t.id === updatedTemplate.id);
    if (index !== -1) {
      updatedTemplate.lastModified = new Date();
      templates[index] = updatedTemplate;
      this.templatesSubject.next([...templates]);
    }
  }

  createWebsiteFile(template: Template): Blob {
    const completeHtml = `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${template.name} Website</title>
    <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.0/dist/css/bootstrap.min.css" rel="stylesheet">
    <link href="https://cdn.jsdelivr.net/npm/bootstrap-icons@1.7.2/font/bootstrap-icons.css" rel="stylesheet">
    <style>
${template.cssContent}
    </style>
</head>
${template.htmlContent.includes('<body') ? template.htmlContent.substring(template.htmlContent.indexOf('<body')) : template.htmlContent}
</html>`;
    
    return new Blob([completeHtml], { type: 'text/html' });
  }

  private getBusinessTemplate(): string {
    return `<body>
    <!-- Premium Navigation Bar -->
    <nav class="navbar navbar-expand-lg navbar-dark fixed-top business-navbar">
        <div class="container">
            <a class="navbar-brand business-brand" href="#">
                <i class="bi bi-building me-2"></i>{{company_name}}
            </a>
            <button class="navbar-toggler" type="button" data-bs-toggle="collapse" data-bs-target="#navbarNav" aria-controls="navbarNav" aria-expanded="false" aria-label="Toggle navigation">
                <span class="navbar-toggler-icon"></span>
            </button>
            <div class="collapse navbar-collapse" id="navbarNav">
                <ul class="navbar-nav ms-auto">
                    <li class="nav-item">
                        <a class="nav-link business-nav-link" href="#home">Home</a>
                    </li>
                    <li class="nav-item">
                        <a class="nav-link business-nav-link" href="#about">About</a>
                    </li>
                    <li class="nav-item">
                        <a class="nav-link business-nav-link" href="#services">Services</a>
                    </li>
                    <li class="nav-item">
                        <a class="nav-link business-nav-link contact-btn" href="#contact">Contact</a>
                    </li>
                </ul>
            </div>
        </div>
    </nav>
    
    <!-- Hero Section -->
    <section id="home" class="business-hero">
        <div class="hero-background"></div>
        <div class="container">
            <div class="row justify-content-center align-items-center min-vh-100">
                <div class="col-lg-10 col-xl-8 text-center text-white">
                    <div class="hero-content">
                        <h1 class="hero-title mb-4">
                            Welcome to {{company_name}}
                        </h1>
                        <p class="hero-subtitle mb-5">
                            {{about_us}}
                        </p>
                        <div class="hero-buttons">
                            <a href="#services" class="btn business-btn-primary me-3 mb-3">
                                <i class="bi bi-arrow-right me-2"></i>Our Services
                            </a>
                            <a href="#contact" class="btn business-btn-outline mb-3">
                                <i class="bi bi-telephone me-2"></i>Contact Us
                            </a>
                        </div>
                    </div>
                </div>
            </div>
        </div>
        <div class="scroll-indicator">
            <i class="bi bi-chevron-down"></i>
        </div>
    </section>
    
    <!-- Services Section -->
    <section id="services" class="business-services">
        <div class="container">
            <div class="row">
                <div class="col-12">
                    <div class="section-header text-center mb-5">
                        <h2 class="section-title">Our Services</h2>
                        <div class="section-divider"></div>
                        <p class="section-subtitle">Professional solutions tailored to your business needs</p>
                    </div>
                </div>
            </div>
            <div class="row justify-content-center">
                <div class="col-lg-10">
                    <div class="services-card">
                        <div class="services-icon">
                            <i class="bi bi-gear-fill"></i>
                        </div>
                        <h4 class="services-title">What We Offer</h4>
                        <p class="services-description">{{services}}</p>
                        <div class="services-action">
                            <a href="#contact" class="btn business-btn-primary">
                                <i class="bi bi-arrow-right me-2"></i>Get Started
                            </a>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    </section>
    
    <!-- About Section -->
    <section id="about" class="business-about">
        <div class="container">
            <div class="row align-items-center">
                <div class="col-lg-6 mb-5 mb-lg-0">
                    <div class="about-visual">
                        <div class="about-icon">
                            <i class="bi bi-building"></i>
                        </div>
                        <div class="about-stats">
                            <div class="stat-item">
                                <div class="stat-number">500+</div>
                                <div class="stat-label">Happy Clients</div>
                            </div>
                            <div class="stat-item">
                                <div class="stat-number">24/7</div>
                                <div class="stat-label">Support</div>
                            </div>
                        </div>
                    </div>
                </div>
                <div class="col-lg-6">
                    <div class="about-content">
                        <h2 class="about-title">About {{company_name}}</h2>
                        <p class="about-description">{{about_us}}</p>
                        <div class="about-features">
                            <div class="feature-item">
                                <i class="bi bi-check-circle-fill"></i>
                                <span>Professional Excellence</span>
                            </div>
                            <div class="feature-item">
                                <i class="bi bi-check-circle-fill"></i>
                                <span>Trusted Partnership</span>
                            </div>
                            <div class="feature-item">
                                <i class="bi bi-check-circle-fill"></i>
                                <span>Quality Assurance</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    </section>
    
    <!-- Contact Section -->
    <section id="contact" class="business-contact">
        <div class="container">
            <div class="row justify-content-center">
                <div class="col-lg-10">
                    <div class="contact-wrapper">
                        <div class="contact-header text-center mb-5">
                            <h2 class="contact-title">Get In Touch</h2>
                            <p class="contact-subtitle">Ready to start your project? Contact us today!</p>
                        </div>
                        <div class="row g-4">
                            <div class="col-md-4">
                                <div class="contact-item">
                                    <div class="contact-icon">
                                        <i class="bi bi-envelope"></i>
                                    </div>
                                    <h6 class="contact-label">Email</h6>
                                    <p class="contact-value">{{email}}</p>
                                </div>
                            </div>
                            <div class="col-md-4">
                                <div class="contact-item">
                                    <div class="contact-icon">
                                        <i class="bi bi-telephone"></i>
                                    </div>
                                    <h6 class="contact-label">Phone</h6>
                                    <p class="contact-value">{{phone}}</p>
                                </div>
                            </div>
                            <div class="col-md-4">
                                <div class="contact-item">
                                    <div class="contact-icon">
                                        <i class="bi bi-geo-alt"></i>
                                    </div>
                                    <h6 class="contact-label">Address</h6>
                                    <p class="contact-value">{{contact_info}}</p>
                                </div>
                            </div>
                        </div>
                        <div class="text-center mt-5">
                            <a href="mailto:{{email}}" class="btn business-btn-primary">
                                <i class="bi bi-send me-2"></i>Send Message
                            </a>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    </section>
    
    <!-- Footer -->
    <footer class="business-footer">
        <div class="container">
            <div class="row align-items-center">
                <div class="col-md-6 mb-3 mb-md-0">
                    <div class="footer-brand">
                        <h5 class="footer-title">
                            <i class="bi bi-building me-2"></i>{{company_name}}
                        </h5>
                        <p class="footer-tagline">Excellence in every solution</p>
                    </div>
                </div>
                <div class="col-md-6 text-md-end">
                    <div class="footer-social mb-3">
                        <a href="#" class="social-link"><i class="bi bi-linkedin"></i></a>
                        <a href="#" class="social-link"><i class="bi bi-twitter"></i></a>
                        <a href="#" class="social-link"><i class="bi bi-facebook"></i></a>
                        <a href="#" class="social-link"><i class="bi bi-instagram"></i></a>
                    </div>
                    <p class="footer-copyright">&copy; 2025 {{company_name}}. All rights reserved.</p>
                </div>
            </div>
        </div>
    </footer>

    <!-- Bootstrap JavaScript -->
    <script src="https://cdn.jsdelivr.net/npm/bootstrap@5.3.0/dist/js/bootstrap.bundle.min.js"></script>
</body>`;
  }

  private getBusinessCSS(): string {
    return `/* Professional Business Template Styles */

/* Root Variables */
:root {
  --business-primary: #2563eb;
  --business-secondary: #64748b;
  --business-accent: #0ea5e9;
  --business-text: #1e293b;
  --business-light: #f8fafc;
  --business-white: #ffffff;
  --business-gradient: linear-gradient(135deg, #2563eb 0%, #0ea5e9 100%);
}

/* Base Styles */
html {
  scroll-behavior: smooth;
}

body {
  font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
  line-height: 1.6;
  color: var(--business-text);
}

/* Navigation Styles */
.business-navbar {
  background: var(--business-gradient) !important;
  backdrop-filter: blur(10px);
  box-shadow: 0 4px 20px rgba(37, 99, 235, 0.2);
  padding: 1rem 0;
  transition: all 0.3s ease;
}

.business-brand {
  font-size: 1.75rem;
  font-weight: 700;
  color: var(--business-white) !important;
  text-decoration: none;
}

.business-nav-link {
  color: var(--business-white) !important;
  font-weight: 500;
  padding: 0.5rem 1rem !important;
  margin: 0 0.25rem;
  border-radius: 25px;
  transition: all 0.3s ease;
}

.business-nav-link:hover {
  background: rgba(255, 255, 255, 0.1);
  transform: translateY(-2px);
}

.contact-btn {
  background: var(--business-white) !important;
  color: var(--business-primary) !important;
  font-weight: 600;
}

/* Hero Section */
.business-hero {
  position: relative;
  min-height: 100vh;
  display: flex;
  align-items: center;
  padding: 100px 0 50px;
  overflow: hidden;
}

.hero-background {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: var(--business-gradient);
  z-index: -1;
}

.hero-background::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='0.1'%3E%3Ccircle cx='30' cy='30' r='4'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E") repeat;
  opacity: 0.3;
}

.hero-content {
  animation: fadeInUp 1s ease-out;
}

.hero-title {
  font-size: 3.5rem;
  font-weight: 800;
  color: var(--business-white);
  line-height: 1.2;
  margin-bottom: 1.5rem;
}

.hero-subtitle {
  font-size: 1.25rem;
  color: rgba(255, 255, 255, 0.9);
  font-weight: 300;
  line-height: 1.6;
}

.hero-buttons {
  margin-top: 2rem;
}

.scroll-indicator {
  position: absolute;
  bottom: 30px;
  left: 50%;
  transform: translateX(-50%);
  color: var(--business-white);
  font-size: 2rem;
  animation: bounce 2s infinite;
}

/* Button Styles */
.business-btn-primary {
  background: var(--business-white);
  color: var(--business-primary);
  border: 2px solid var(--business-white);
  padding: 12px 30px;
  border-radius: 30px;
  font-weight: 600;
  text-decoration: none;
  display: inline-block;
  transition: all 0.3s ease;
}

.business-btn-primary:hover {
  background: transparent;
  color: var(--business-white);
  transform: translateY(-3px);
  box-shadow: 0 10px 30px rgba(255, 255, 255, 0.2);
}

.business-btn-outline {
  background: transparent;
  color: var(--business-white);
  border: 2px solid var(--business-white);
  padding: 12px 30px;
  border-radius: 30px;
  font-weight: 600;
  text-decoration: none;
  display: inline-block;
  transition: all 0.3s ease;
}

.business-btn-outline:hover {
  background: var(--business-white);
  color: var(--business-primary);
  transform: translateY(-3px);
}

/* Section Styles */
.business-services {
  padding: 80px 0;
  background: var(--business-light);
}

.business-about {
  padding: 80px 0;
  background: var(--business-white);
}

.business-contact {
  padding: 80px 0;
  background: var(--business-gradient);
  color: var(--business-white);
}

.business-footer {
  padding: 40px 0;
  background: #1e293b;
  color: var(--business-white);
}

/* Section Headers */
.section-header {
  margin-bottom: 60px;
}

.section-title {
  font-size: 2.5rem;
  font-weight: 700;
  color: var(--business-text);
  margin-bottom: 1rem;
}

.section-divider {
  width: 60px;
  height: 4px;
  background: var(--business-gradient);
  margin: 0 auto 1.5rem;
  border-radius: 2px;
}

.section-subtitle {
  font-size: 1.1rem;
  color: var(--business-secondary);
  max-width: 600px;
  margin: 0 auto;
}

/* Services Card */
.services-card {
  background: var(--business-white);
  padding: 60px 40px;
  border-radius: 20px;
  text-align: center;
  box-shadow: 0 10px 40px rgba(0, 0, 0, 0.1);
  transition: all 0.3s ease;
}

.services-card:hover {
  transform: translateY(-10px);
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.15);
}

.services-icon {
  width: 80px;
  height: 80px;
  background: var(--business-gradient);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 0 auto 30px;
  font-size: 2rem;
  color: var(--business-white);
}

.services-title {
  font-size: 1.75rem;
  font-weight: 700;
  margin-bottom: 20px;
  color: var(--business-text);
}

.services-description {
  font-size: 1.1rem;
  color: var(--business-secondary);
  line-height: 1.7;
  margin-bottom: 30px;
}

/* About Section */
.about-visual {
  text-align: center;
  position: relative;
}

.about-icon {
  width: 120px;
  height: 120px;
  background: var(--business-gradient);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 0 auto 40px;
  font-size: 3rem;
  color: var(--business-white);
  box-shadow: 0 15px 40px rgba(37, 99, 235, 0.3);
}

.about-stats {
  display: flex;
  justify-content: center;
  gap: 40px;
}

.stat-item {
  text-align: center;
}

.stat-number {
  font-size: 2.5rem;
  font-weight: 800;
  color: var(--business-primary);
  display: block;
}

.stat-label {
  font-size: 0.9rem;
  color: var(--business-secondary);
  text-transform: uppercase;
  letter-spacing: 1px;
}

.about-content {
  padding-left: 0;
}

.about-title {
  font-size: 2.5rem;
  font-weight: 700;
  margin-bottom: 25px;
  color: var(--business-text);
}

.about-description {
  font-size: 1.1rem;
  color: var(--business-secondary);
  line-height: 1.7;
  margin-bottom: 30px;
}

.about-features {
  list-style: none;
  padding: 0;
}

.feature-item {
  display: flex;
  align-items: center;
  margin-bottom: 15px;
  font-weight: 500;
}

.feature-item i {
  color: var(--business-primary);
  font-size: 1.2rem;
  margin-right: 12px;
}

/* Contact Section */
.contact-wrapper {
  max-width: 800px;
  margin: 0 auto;
}

.contact-title {
  font-size: 2.5rem;
  font-weight: 700;
  margin-bottom: 1rem;
}

.contact-subtitle {
  font-size: 1.1rem;
  opacity: 0.9;
}

.contact-item {
  text-align: center;
  padding: 30px 20px;
  background: rgba(255, 255, 255, 0.1);
  border-radius: 15px;
  transition: all 0.3s ease;
}

.contact-item:hover {
  background: rgba(255, 255, 255, 0.15);
  transform: translateY(-5px);
}

.contact-icon {
  width: 60px;
  height: 60px;
  background: rgba(255, 255, 255, 0.2);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 0 auto 15px;
  font-size: 1.5rem;
}

.contact-label {
  font-weight: 600;
  margin-bottom: 8px;
  font-size: 1rem;
}

.contact-value {
  opacity: 0.9;
  margin: 0;
  font-size: 0.95rem;
}

/* Footer Styles */
.footer-brand {
  margin-bottom: 0;
}

.footer-title {
  font-weight: 700;
  margin-bottom: 8px;
  color: var(--business-white);
}

.footer-tagline {
  opacity: 0.8;
  margin: 0;
  font-size: 0.9rem;
}

.footer-social {
  margin-bottom: 15px;
}

.social-link {
  display: inline-block;
  width: 40px;
  height: 40px;
  background: rgba(255, 255, 255, 0.1);
  border-radius: 50%;
  color: var(--business-white);
  text-decoration: none;
  margin: 0 8px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-size: 1.1rem;
  transition: all 0.3s ease;
}

.social-link:hover {
  background: rgba(255, 255, 255, 0.2);
  color: var(--business-white);
  transform: translateY(-3px);
}

.footer-copyright {
  opacity: 0.8;
  margin: 0;
  font-size: 0.9rem;
}

/* Animations */
@keyframes fadeInUp {
  from {
    opacity: 0;
    transform: translateY(30px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

@keyframes bounce {
  0%, 20%, 50%, 80%, 100% {
    transform: translateY(0) translateX(-50%);
  }
  40% {
    transform: translateY(-10px) translateX(-50%);
  }
  60% {
    transform: translateY(-5px) translateX(-50%);
  }
}

/* Responsive Design */
@media (max-width: 768px) {
  .hero-title {
    font-size: 2.5rem;
  }
  
  .section-title {
    font-size: 2rem;
  }
  
  .about-stats {
    gap: 20px;
  }
  
  .stat-number {
    font-size: 2rem;
  }
  
  .about-content {
    padding-left: 0;
    margin-top: 30px;
  }
}`;
  }

  private getEcommerceTemplate(): string {
    return `<body>
    <!-- E-commerce Navigation -->
    <nav class="navbar navbar-expand-lg navbar-light fixed-top ecommerce-navbar">
        <div class="container">
            <a class="navbar-brand ecommerce-brand" href="#">
                <i class="bi bi-shop me-2"></i>{{company_name}}
            </a>
            <button class="navbar-toggler" type="button" data-bs-toggle="collapse" data-bs-target="#navbarNav">
                <span class="navbar-toggler-icon"></span>
            </button>
            <div class="collapse navbar-collapse" id="navbarNav">
                <ul class="navbar-nav me-auto">
                    <li class="nav-item"><a class="nav-link" href="#home">Home</a></li>
                    <li class="nav-item"><a class="nav-link" href="#products">Products</a></li>
                    <li class="nav-item"><a class="nav-link" href="#about">About</a></li>
                    <li class="nav-item"><a class="nav-link" href="#contact">Contact</a></li>
                </ul>
                <div class="navbar-nav">
                    <a class="nav-link cart-link" href="#cart">
                        <i class="bi bi-cart3 me-1"></i>Cart <span class="badge bg-success">0</span>
                    </a>
                </div>
            </div>
        </div>
    </nav>
    
    <!-- Hero Section -->
    <section id="home" class="ecommerce-hero">
        <div class="hero-background"></div>
        <div class="container">
            <div class="row justify-content-center align-items-center min-vh-100">
                <div class="col-lg-8 text-center text-white">
                    <h1 class="hero-title">Welcome to {{company_name}}</h1>
                    <p class="hero-subtitle">{{about_us}}</p>
                    <a href="#products" class="btn ecommerce-btn-primary">
                        <i class="bi bi-bag-heart me-2"></i>Shop Now
                    </a>
                </div>
            </div>
        </div>
    </section>
    
    <!-- Products Section -->
    <section id="products" class="ecommerce-products">
        <div class="container">
            <div class="section-header text-center mb-5">
                <h2 class="section-title">Our Products</h2>
                <div class="section-divider"></div>
                <p class="section-subtitle">Discover quality products at amazing prices</p>
            </div>
            <div class="row justify-content-center">
                <div class="col-lg-10">
                    <div class="products-showcase">
                        <div class="products-icon">
                            <i class="bi bi-stars"></i>
                        </div>
                        <h4 class="products-title">Featured Collection</h4>
                        <p class="products-description">{{services}}</p>
                        <div class="products-action">
                            <a href="#contact" class="btn ecommerce-btn-primary">
                                <i class="bi bi-eye me-2"></i>Browse Products
                            </a>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    </section>

    <!-- About Section -->
    <section id="about" class="ecommerce-about">
        <div class="container">
            <div class="row align-items-center">
                <div class="col-lg-6 mb-4 mb-lg-0">
                    <div class="about-visual">
                        <div class="about-icon">
                            <i class="bi bi-shield-check"></i>
                        </div>
                        <div class="trust-badges">
                            <div class="badge-item">
                                <i class="bi bi-truck"></i>
                                <span>Free Shipping</span>
                            </div>
                            <div class="badge-item">
                                <i class="bi bi-arrow-clockwise"></i>
                                <span>Easy Returns</span>
                            </div>
                        </div>
                    </div>
                </div>
                <div class="col-lg-6">
                    <h2 class="about-title">Why Choose {{company_name}}?</h2>
                    <p class="about-description">{{about_us}}</p>
                    <div class="ecommerce-features">
                        <div class="feature-item">
                            <i class="bi bi-check-circle-fill"></i>
                            <span>Quality Guaranteed</span>
                        </div>
                        <div class="feature-item">
                            <i class="bi bi-check-circle-fill"></i>
                            <span>Secure Payment</span>
                        </div>
                        <div class="feature-item">
                            <i class="bi bi-check-circle-fill"></i>
                            <span>Fast Delivery</span>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    </section>

    <!-- Contact Section -->
    <section id="contact" class="ecommerce-contact">
        <div class="container">
            <div class="row justify-content-center">
                <div class="col-lg-10">
                    <div class="contact-header text-center mb-5">
                        <h2 class="contact-title">Get In Touch</h2>
                        <p class="contact-subtitle">Have questions? We're here to help!</p>
                    </div>
                    <div class="row g-4">
                        <div class="col-md-4">
                            <div class="contact-item">
                                <div class="contact-icon">
                                    <i class="bi bi-envelope"></i>
                                </div>
                                <h6>Email</h6>
                                <p>{{email}}</p>
                            </div>
                        </div>
                        <div class="col-md-4">
                            <div class="contact-item">
                                <div class="contact-icon">
                                    <i class="bi bi-telephone"></i>
                                </div>
                                <h6>Phone</h6>
                                <p>{{phone}}</p>
                            </div>
                        </div>
                        <div class="col-md-4">
                            <div class="contact-item">
                                <div class="contact-icon">
                                    <i class="bi bi-geo-alt"></i>
                                </div>
                                <h6>Address</h6>
                                <p>{{contact_info}}</p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    </section>

    <!-- Footer -->
    <footer class="ecommerce-footer">
        <div class="container">
            <div class="row align-items-center">
                <div class="col-md-6">
                    <h5 class="footer-title">
                        <i class="bi bi-shop me-2"></i>{{company_name}}
                    </h5>
                    <p class="footer-tagline">Your trusted shopping destination</p>
                </div>
                <div class="col-md-6 text-md-end">
                    <div class="footer-social mb-3">
                        <a href="#" class="social-link"><i class="bi bi-facebook"></i></a>
                        <a href="#" class="social-link"><i class="bi bi-instagram"></i></a>
                        <a href="#" class="social-link"><i class="bi bi-twitter"></i></a>
                    </div>
                    <p class="footer-copyright">&copy; 2025 {{company_name}}. All rights reserved.</p>
                </div>
            </div>
        </div>
    </footer>

    <script src="https://cdn.jsdelivr.net/npm/bootstrap@5.3.0/dist/js/bootstrap.bundle.min.js"></script>
</body>`;
  }

  private getEcommerceCSS(): string {
    return `/* E-commerce Template Styles */

:root {
  --ecommerce-primary: #059669;
  --ecommerce-secondary: #047857;
  --ecommerce-accent: #10b981;
  --ecommerce-text: #1f2937;
  --ecommerce-light: #ecfdf5;
  --ecommerce-white: #ffffff;
  --ecommerce-dark: #064e3b;
}

body {
  font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
  color: var(--ecommerce-text);
}

/* Navigation */
.ecommerce-navbar {
  background: var(--ecommerce-white) !important;
  box-shadow: 0 2px 15px rgba(0, 0, 0, 0.1);
  padding: 1rem 0;
  border-bottom: 1px solid #e5e7eb;
}

.ecommerce-brand {
  font-size: 2rem;
  font-weight: 700;
  color: var(--ecommerce-primary) !important;
  text-decoration: none;
}

.navbar-nav .nav-link {
  color: var(--ecommerce-text) !important;
  font-weight: 500;
  margin: 0 8px;
  transition: color 0.3s ease;
}

.navbar-nav .nav-link:hover {
  color: var(--ecommerce-primary) !important;
}

.cart-link {
  background: var(--ecommerce-light);
  border-radius: 25px;
  padding: 8px 16px !important;
}

.cart-link .badge {
  font-size: 0.75rem;
}

/* Hero Section */
.ecommerce-hero {
  min-height: 100vh;
  display: flex;
  align-items: center;
  position: relative;
  padding-top: 80px;
  background: linear-gradient(135deg, var(--ecommerce-primary), var(--ecommerce-accent));
}

.hero-background::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: url("data:image/svg+xml,%3Csvg width='40' height='40' viewBox='0 0 40 40' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='%23ffffff' fill-opacity='0.1'%3E%3Cpath d='M20 20c0 4.4-3.6 8-8 8s-8-3.6-8-8 3.6-8 8-8 8 3.6 8 8zm0-20c0 4.4-3.6 8-8 8s-8-3.6-8-8 3.6-8 8-8 8 3.6 8 8z'/%3E%3C/g%3E%3C/svg%3E") repeat;
}

.hero-title {
  font-size: 3.5rem;
  font-weight: 700;
  margin-bottom: 1.5rem;
}

.hero-subtitle {
  font-size: 1.25rem;
  margin-bottom: 2rem;
  opacity: 0.95;
}

.ecommerce-btn-primary {
  background: var(--ecommerce-white);
  color: var(--ecommerce-primary);
  border: 2px solid var(--ecommerce-white);
  padding: 15px 30px;
  border-radius: 30px;
  font-weight: 600;
  text-decoration: none;
  transition: all 0.3s ease;
}

.ecommerce-btn-primary:hover {
  background: transparent;
  color: var(--ecommerce-white);
  transform: translateY(-3px);
  box-shadow: 0 10px 25px rgba(255, 255, 255, 0.2);
}

/* Products Section */
.ecommerce-products {
  padding: 80px 0;
  background: var(--ecommerce-light);
}

.section-header {
  margin-bottom: 60px;
}

.section-title {
  font-size: 2.5rem;
  font-weight: 700;
  color: var(--ecommerce-text);
  margin-bottom: 1rem;
}

.section-divider {
  width: 60px;
  height: 4px;
  background: var(--ecommerce-primary);
  margin: 0 auto 1.5rem;
  border-radius: 2px;
}

.section-subtitle {
  font-size: 1.1rem;
  color: #6b7280;
}

.products-showcase {
  background: var(--ecommerce-white);
  padding: 60px 40px;
  border-radius: 20px;
  text-align: center;
  box-shadow: 0 10px 40px rgba(0, 0, 0, 0.1);
  transition: all 0.3s ease;
}

.products-showcase:hover {
  transform: translateY(-10px);
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.15);
}

.products-icon {
  width: 80px;
  height: 80px;
  background: linear-gradient(135deg, var(--ecommerce-primary), var(--ecommerce-accent));
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 0 auto 30px;
  font-size: 2rem;
  color: var(--ecommerce-white);
}

.products-title {
  font-size: 1.75rem;
  font-weight: 700;
  margin-bottom: 20px;
  color: var(--ecommerce-text);
}

.products-description {
  font-size: 1.1rem;
  color: #6b7280;
  line-height: 1.7;
  margin-bottom: 30px;
}

/* About Section */
.ecommerce-about {
  padding: 80px 0;
  background: var(--ecommerce-white);
}

.about-visual {
  text-align: center;
}

.about-icon {
  width: 120px;
  height: 120px;
  background: linear-gradient(135deg, var(--ecommerce-primary), var(--ecommerce-accent));
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 0 auto 40px;
  font-size: 3rem;
  color: var(--ecommerce-white);
  box-shadow: 0 15px 35px rgba(5, 150, 105, 0.3);
}

.trust-badges {
  display: flex;
  justify-content: center;
  gap: 30px;
}

.badge-item {
  text-align: center;
  color: var(--ecommerce-primary);
}

.badge-item i {
  font-size: 2rem;
  display: block;
  margin-bottom: 8px;
}

.badge-item span {
  font-size: 0.9rem;
  font-weight: 500;
}

.about-title {
  font-size: 2.5rem;
  font-weight: 700;
  margin-bottom: 25px;
  color: var(--ecommerce-text);
}

.about-description {
  font-size: 1.1rem;
  color: #6b7280;
  line-height: 1.7;
  margin-bottom: 30px;
}

.ecommerce-features .feature-item {
  display: flex;
  align-items: center;
  margin-bottom: 15px;
  font-weight: 500;
}

.ecommerce-features .feature-item i {
  color: var(--ecommerce-primary);
  font-size: 1.2rem;
  margin-right: 12px;
}

/* Contact Section */
.ecommerce-contact {
  padding: 80px 0;
  background: var(--ecommerce-light);
}

.contact-title {
  font-size: 2.5rem;
  font-weight: 700;
  margin-bottom: 1rem;
  color: var(--ecommerce-text);
}

.contact-subtitle {
  font-size: 1.1rem;
  color: #6b7280;
}

.contact-item {
  text-align: center;
  padding: 30px 20px;
  background: var(--ecommerce-white);
  border-radius: 15px;
  box-shadow: 0 5px 15px rgba(0, 0, 0, 0.08);
  transition: all 0.3s ease;
}

.contact-item:hover {
  transform: translateY(-5px);
  box-shadow: 0 10px 25px rgba(0, 0, 0, 0.12);
}

.contact-icon {
  width: 60px;
  height: 60px;
  background: var(--ecommerce-light);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 0 auto 15px;
  font-size: 1.5rem;
  color: var(--ecommerce-primary);
}

.contact-item h6 {
  font-weight: 600;
  margin-bottom: 8px;
  color: var(--ecommerce-text);
}

.contact-item p {
  color: #6b7280;
  margin: 0;
}

/* Footer */
.ecommerce-footer {
  padding: 40px 0;
  background: var(--ecommerce-dark);
  color: var(--ecommerce-white);
}

.footer-title {
  font-weight: 700;
  margin-bottom: 8px;
}

.footer-tagline {
  opacity: 0.8;
  margin: 0;
  font-size: 0.9rem;
}

.social-link {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 40px;
  height: 40px;
  background: rgba(255, 255, 255, 0.1);
  border-radius: 50%;
  color: var(--ecommerce-white);
  text-decoration: none;
  margin: 0 8px;
  transition: all 0.3s ease;
}

.social-link:hover {
  background: rgba(255, 255, 255, 0.2);
  color: var(--ecommerce-white);
  transform: translateY(-3px);
}

.footer-copyright {
  opacity: 0.8;
  margin: 0;
  font-size: 0.9rem;
}

/* Responsive Design */
@media (max-width: 768px) {
  .hero-title {
    font-size: 2.5rem;
  }
  
  .section-title {
    font-size: 2rem;
  }
  
  .about-title {
    font-size: 2rem;
  }
  
  .trust-badges {
    gap: 15px;
  }
}`;
  }

  private getRestaurantTemplate(): string {
    return `<body>
    <!-- Restaurant Navigation -->
    <nav class="navbar navbar-expand-lg navbar-dark fixed-top restaurant-navbar">
        <div class="container">
            <a class="navbar-brand restaurant-brand" href="#">
                <i class="bi bi-cup-hot me-2"></i>{{company_name}}
            </a>
            <button class="navbar-toggler" type="button" data-bs-toggle="collapse" data-bs-target="#navbarNav">
                <span class="navbar-toggler-icon"></span>
            </button>
            <div class="collapse navbar-collapse" id="navbarNav">
                <ul class="navbar-nav ms-auto">
                    <li class="nav-item"><a class="nav-link" href="#home">Home</a></li>
                    <li class="nav-item"><a class="nav-link" href="#menu">Menu</a></li>
                    <li class="nav-item"><a class="nav-link" href="#about">About</a></li>
                    <li class="nav-item"><a class="nav-link" href="#contact">Contact</a></li>
                </ul>
            </div>
        </div>
    </nav>
    
    <!-- Hero Section -->
    <section id="home" class="restaurant-hero">
        <div class="hero-overlay"></div>
        <div class="container">
            <div class="row justify-content-center align-items-center min-vh-100">
                <div class="col-lg-8 text-center text-white">
                    <h1 class="hero-title">Welcome to {{company_name}}</h1>
                    <p class="hero-subtitle">{{about_us}}</p>
                    <a href="#menu" class="btn restaurant-btn-primary">
                        <i class="bi bi-book me-2"></i>View Menu
                    </a>
                </div>
            </div>
        </div>
    </section>
    
    <!-- Menu Section -->
    <section id="menu" class="restaurant-menu">
        <div class="container">
            <div class="section-header text-center mb-5">
                <h2 class="section-title">Our Menu</h2>
                <div class="section-divider"></div>
                <p class="section-subtitle">Delicious dishes prepared with fresh, quality ingredients</p>
            </div>
            <div class="row g-4">
                <div class="col-12">
                    <div class="menu-category">
                        <h4 class="menu-category-title">{{services}}</h4>
                        <p class="menu-category-desc">Experience our signature flavors and culinary excellence</p>
                    </div>
                </div>
            </div>
        </div>
    </section>

    <!-- About Section -->
    <section id="about" class="restaurant-about">
        <div class="container">
            <div class="row align-items-center">
                <div class="col-lg-6 mb-4 mb-lg-0">
                    <div class="about-visual">
                        <div class="about-icon">
                            <i class="bi bi-heart-fill"></i>
                        </div>
                    </div>
                </div>
                <div class="col-lg-6">
                    <h2 class="about-title">About {{company_name}}</h2>
                    <p class="about-description">{{about_us}}</p>
                    <div class="restaurant-features">
                        <div class="feature-item">
                            <i class="bi bi-check-circle-fill"></i>
                            <span>Fresh Ingredients Daily</span>
                        </div>
                        <div class="feature-item">
                            <i class="bi bi-check-circle-fill"></i>
                            <span>Expert Chef Preparation</span>
                        </div>
                        <div class="feature-item">
                            <i class="bi bi-check-circle-fill"></i>
                            <span>Warm Family Atmosphere</span>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    </section>

    <!-- Contact Section -->
    <section id="contact" class="restaurant-contact">
        <div class="container">
            <div class="row justify-content-center">
                <div class="col-lg-10">
                    <div class="contact-header text-center mb-5">
                        <h2 class="contact-title">Visit Us Today</h2>
                        <p class="contact-subtitle">Experience exceptional dining in a welcoming atmosphere</p>
                    </div>
                    <div class="row g-4">
                        <div class="col-md-4">
                            <div class="contact-item">
                                <div class="contact-icon">
                                    <i class="bi bi-geo-alt"></i>
                                </div>
                                <h6>Location</h6>
                                <p>{{contact_info}}</p>
                            </div>
                        </div>
                        <div class="col-md-4">
                            <div class="contact-item">
                                <div class="contact-icon">
                                    <i class="bi bi-telephone"></i>
                                </div>
                                <h6>Reservations</h6>
                                <p>{{phone}}</p>
                            </div>
                        </div>
                        <div class="col-md-4">
                            <div class="contact-item">
                                <div class="contact-icon">
                                    <i class="bi bi-envelope"></i>
                                </div>
                                <h6>Email</h6>
                                <p>{{email}}</p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    </section>

    <!-- Footer -->
    <footer class="restaurant-footer">
        <div class="container">
            <div class="row align-items-center">
                <div class="col-md-6">
                    <h5 class="footer-title">
                        <i class="bi bi-cup-hot me-2"></i>{{company_name}}
                    </h5>
                    <p class="footer-tagline">Exceptional dining experience</p>
                </div>
                <div class="col-md-6 text-md-end">
                    <div class="footer-social mb-3">
                        <a href="#" class="social-link"><i class="bi bi-facebook"></i></a>
                        <a href="#" class="social-link"><i class="bi bi-instagram"></i></a>
                        <a href="#" class="social-link"><i class="bi bi-twitter"></i></a>
                    </div>
                    <p class="footer-copyright">&copy; 2025 {{company_name}}. All rights reserved.</p>
                </div>
            </div>
        </div>
    </footer>

    <script src="https://cdn.jsdelivr.net/npm/bootstrap@5.3.0/dist/js/bootstrap.bundle.min.js"></script>
</body>`;
  }

  private getRestaurantCSS(): string {
    return `/* Restaurant Template Styles */

:root {
  --restaurant-primary: #d97706;
  --restaurant-secondary: #92400e;
  --restaurant-accent: #f59e0b;
  --restaurant-text: #1f2937;
  --restaurant-light: #fef3c7;
  --restaurant-white: #ffffff;
  --restaurant-dark: #78350f;
}

body {
  font-family: 'Georgia', 'Times New Roman', serif;
  color: var(--restaurant-text);
}

/* Navigation */
.restaurant-navbar {
  background: var(--restaurant-primary) !important;
  box-shadow: 0 2px 15px rgba(217, 119, 6, 0.3);
  padding: 1rem 0;
}

.restaurant-brand {
  font-size: 2rem;
  font-weight: bold;
  color: var(--restaurant-white) !important;
}

.navbar-nav .nav-link {
  color: var(--restaurant-white) !important;
  font-weight: 500;
  margin: 0 10px;
  transition: color 0.3s ease;
}

.navbar-nav .nav-link:hover {
  color: var(--restaurant-light) !important;
}

/* Hero Section */
.restaurant-hero {
  min-height: 100vh;
  background: linear-gradient(rgba(217, 119, 6, 0.8), rgba(120, 53, 15, 0.8)), 
              url('data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 1000"><rect fill="%23d97706" width="1000" height="1000"/><path fill="%23f59e0b" opacity="0.3" d="M0 500l250-250 250 250 250-250 250 250v500H0z"/></svg>');
  background-size: cover;
  background-position: center;
  display: flex;
  align-items: center;
  position: relative;
  padding-top: 80px;
}

.hero-overlay {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: rgba(0, 0, 0, 0.3);
}

.hero-title {
  font-size: 3.5rem;
  font-weight: bold;
  margin-bottom: 1.5rem;
  text-shadow: 2px 2px 4px rgba(0, 0, 0, 0.5);
}

.hero-subtitle {
  font-size: 1.25rem;
  margin-bottom: 2rem;
  opacity: 0.95;
}

.restaurant-btn-primary {
  background: var(--restaurant-accent);
  color: var(--restaurant-white);
  border: none;
  padding: 15px 30px;
  border-radius: 30px;
  font-weight: 600;
  text-decoration: none;
  transition: all 0.3s ease;
}

.restaurant-btn-primary:hover {
  background: var(--restaurant-secondary);
  color: var(--restaurant-white);
  transform: translateY(-3px);
  box-shadow: 0 10px 25px rgba(217, 119, 6, 0.4);
}

/* Menu Section */
.restaurant-menu {
  padding: 80px 0;
  background: var(--restaurant-light);
}

.section-header {
  margin-bottom: 60px;
}

.section-title {
  font-size: 2.5rem;
  font-weight: bold;
  color: var(--restaurant-text);
  margin-bottom: 1rem;
}

.section-divider {
  width: 60px;
  height: 4px;
  background: var(--restaurant-primary);
  margin: 0 auto 1.5rem;
  border-radius: 2px;
}

.section-subtitle {
  font-size: 1.1rem;
  color: var(--restaurant-secondary);
}

.menu-category {
  background: var(--restaurant-white);
  padding: 40px;
  border-radius: 15px;
  box-shadow: 0 5px 20px rgba(0, 0, 0, 0.1);
  border-left: 5px solid var(--restaurant-primary);
}

.menu-category-title {
  color: var(--restaurant-primary);
  font-size: 1.5rem;
  font-weight: bold;
  margin-bottom: 15px;
}

.menu-category-desc {
  color: var(--restaurant-secondary);
  font-size: 1rem;
  margin: 0;
}

/* About Section */
.restaurant-about {
  padding: 80px 0;
  background: var(--restaurant-white);
}

.about-visual {
  text-align: center;
}

.about-icon {
  width: 120px;
  height: 120px;
  background: linear-gradient(135deg, var(--restaurant-primary), var(--restaurant-accent));
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 0 auto;
  font-size: 3rem;
  color: var(--restaurant-white);
  box-shadow: 0 15px 35px rgba(217, 119, 6, 0.3);
}

.about-title {
  font-size: 2.5rem;
  font-weight: bold;
  margin-bottom: 25px;
  color: var(--restaurant-text);
}

.about-description {
  font-size: 1.1rem;
  color: var(--restaurant-secondary);
  line-height: 1.7;
  margin-bottom: 30px;
}

.restaurant-features .feature-item {
  display: flex;
  align-items: center;
  margin-bottom: 15px;
  font-weight: 500;
}

.restaurant-features .feature-item i {
  color: var(--restaurant-primary);
  font-size: 1.2rem;
  margin-right: 12px;
}

/* Contact Section */
.restaurant-contact {
  padding: 80px 0;
  background: var(--restaurant-primary);
  color: var(--restaurant-white);
}

.contact-title {
  font-size: 2.5rem;
  font-weight: bold;
  margin-bottom: 1rem;
}

.contact-subtitle {
  font-size: 1.1rem;
  opacity: 0.9;
}

.contact-item {
  text-align: center;
  padding: 30px 20px;
  background: rgba(255, 255, 255, 0.1);
  border-radius: 15px;
  transition: all 0.3s ease;
}

.contact-item:hover {
  background: rgba(255, 255, 255, 0.15);
  transform: translateY(-5px);
}

.contact-icon {
  width: 60px;
  height: 60px;
  background: rgba(255, 255, 255, 0.2);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 0 auto 15px;
  font-size: 1.5rem;
}

.contact-item h6 {
  font-weight: 600;
  margin-bottom: 8px;
}

.contact-item p {
  opacity: 0.9;
  margin: 0;
}

/* Footer */
.restaurant-footer {
  padding: 40px 0;
  background: var(--restaurant-dark);
  color: var(--restaurant-white);
}

.footer-title {
  font-weight: bold;
  margin-bottom: 8px;
}

.footer-tagline {
  opacity: 0.8;
  margin: 0;
  font-size: 0.9rem;
}

.social-link {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 40px;
  height: 40px;
  background: rgba(255, 255, 255, 0.1);
  border-radius: 50%;
  color: var(--restaurant-white);
  text-decoration: none;
  margin: 0 8px;
  transition: all 0.3s ease;
}

.social-link:hover {
  background: rgba(255, 255, 255, 0.2);
  color: var(--restaurant-white);
  transform: translateY(-3px);
}

.footer-copyright {
  opacity: 0.8;
  margin: 0;
  font-size: 0.9rem;
}

/* Responsive Design */
@media (max-width: 768px) {
  .hero-title {
    font-size: 2.5rem;
  }
  
  .section-title {
    font-size: 2rem;
  }
  
  .about-title {
    font-size: 2rem;
  }
}`;
  }

  private getPortfolioTemplate(): string {
    return `<body>
    <!-- Portfolio Navigation -->
    <nav class="navbar navbar-expand-lg navbar-light fixed-top portfolio-navbar">
        <div class="container">
            <a class="navbar-brand portfolio-brand" href="#">
                <i class="bi bi-person-badge me-2"></i>{{company_name}}
            </a>
            <button class="navbar-toggler" type="button" data-bs-toggle="collapse" data-bs-target="#navbarNav">
                <span class="navbar-toggler-icon"></span>
            </button>
            <div class="collapse navbar-collapse" id="navbarNav">
                <ul class="navbar-nav ms-auto">
                    <li class="nav-item"><a class="nav-link" href="#home">Home</a></li>
                    <li class="nav-item"><a class="nav-link" href="#portfolio">Portfolio</a></li>
                    <li class="nav-item"><a class="nav-link" href="#about">About</a></li>
                    <li class="nav-item"><a class="nav-link" href="#contact">Contact</a></li>
                </ul>
            </div>
        </div>
    </nav>
    
    <!-- Hero Section -->
    <section id="home" class="portfolio-hero">
        <div class="hero-background"></div>
        <div class="container">
            <div class="row justify-content-center align-items-center min-vh-100">
                <div class="col-lg-8 text-center text-white">
                    <h1 class="hero-title">{{company_name}}</h1>
                    <p class="hero-subtitle">{{about_us}}</p>
                    <a href="#portfolio" class="btn portfolio-btn-primary">
                        <i class="bi bi-briefcase me-2"></i>View Portfolio
                    </a>
                </div>
            </div>
        </div>
    </section>
    
    <!-- Portfolio Section -->
    <section id="portfolio" class="portfolio-work">
        <div class="container">
            <div class="section-header text-center mb-5">
                <h2 class="section-title">My Work</h2>
                <div class="section-divider"></div>
                <p class="section-subtitle">Creative solutions that make an impact</p>
            </div>
            <div class="row justify-content-center">
                <div class="col-lg-10">
                    <div class="work-showcase">
                        <div class="work-icon">
                            <i class="bi bi-palette"></i>
                        </div>
                        <h4 class="work-title">Creative Services</h4>
                        <p class="work-description">{{services}}</p>
                        <div class="work-action">
                            <a href="#contact" class="btn portfolio-btn-primary">
                                <i class="bi bi-eye me-2"></i>View Projects
                            </a>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    </section>

    <!-- About Section -->
    <section id="about" class="portfolio-about">
        <div class="container">
            <div class="row align-items-center">
                <div class="col-lg-6 mb-4 mb-lg-0">
                    <div class="about-visual">
                        <div class="about-icon">
                            <i class="bi bi-lightbulb"></i>
                        </div>
                        <div class="skills-highlight">
                            <div class="skill-item">
                                <i class="bi bi-brush"></i>
                                <span>Design</span>
                            </div>
                            <div class="skill-item">
                                <i class="bi bi-code-slash"></i>
                                <span>Development</span>
                            </div>
                        </div>
                    </div>
                </div>
                <div class="col-lg-6">
                    <h2 class="about-title">About Me</h2>
                    <p class="about-description">{{about_us}}</p>
                    <div class="portfolio-features">
                        <div class="feature-item">
                            <i class="bi bi-check-circle-fill"></i>
                            <span>Creative Excellence</span>
                        </div>
                        <div class="feature-item">
                            <i class="bi bi-check-circle-fill"></i>
                            <span>Timely Delivery</span>
                        </div>
                        <div class="feature-item">
                            <i class="bi bi-check-circle-fill"></i>
                            <span>Client Satisfaction</span>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    </section>

    <!-- Contact Section -->
    <section id="contact" class="portfolio-contact">
        <div class="container">
            <div class="row justify-content-center">
                <div class="col-lg-10">
                    <div class="contact-header text-center mb-5">
                        <h2 class="contact-title">Let's Work Together</h2>
                        <p class="contact-subtitle">Ready to bring your vision to life?</p>
                    </div>
                    <div class="row g-4">
                        <div class="col-md-4">
                            <div class="contact-item">
                                <div class="contact-icon">
                                    <i class="bi bi-envelope"></i>
                                </div>
                                <h6>Email</h6>
                                <p>{{email}}</p>
                            </div>
                        </div>
                        <div class="col-md-4">
                            <div class="contact-item">
                                <div class="contact-icon">
                                    <i class="bi bi-telephone"></i>
                                </div>
                                <h6>Phone</h6>
                                <p>{{phone}}</p>
                            </div>
                        </div>
                        <div class="col-md-4">
                            <div class="contact-item">
                                <div class="contact-icon">
                                    <i class="bi bi-geo-alt"></i>
                                </div>
                                <h6>Location</h6>
                                <p>{{contact_info}}</p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    </section>

    <!-- Footer -->
    <footer class="portfolio-footer">
        <div class="container">
            <div class="row align-items-center">
                <div class="col-md-6">
                    <h5 class="footer-title">
                        <i class="bi bi-person-badge me-2"></i>{{company_name}}
                    </h5>
                    <p class="footer-tagline">Creative solutions for your success</p>
                </div>
                <div class="col-md-6 text-md-end">
                    <div class="footer-social mb-3">
                        <a href="#" class="social-link"><i class="bi bi-behance"></i></a>
                        <a href="#" class="social-link"><i class="bi bi-dribbble"></i></a>
                        <a href="#" class="social-link"><i class="bi bi-linkedin"></i></a>
                        <a href="#" class="social-link"><i class="bi bi-instagram"></i></a>
                    </div>
                    <p class="footer-copyright">&copy; 2025 {{company_name}}. All rights reserved.</p>
                </div>
            </div>
        </div>
    </footer>

    <script src="https://cdn.jsdelivr.net/npm/bootstrap@5.3.0/dist/js/bootstrap.bundle.min.js"></script>
</body>`;
  }

  private getPortfolioCSS(): string {
    return `/* Portfolio Template Styles */

:root {
  --portfolio-primary: #6366f1;
  --portfolio-secondary: #4f46e5;
  --portfolio-accent: #8b5cf6;
  --portfolio-text: #1f2937;
  --portfolio-light: #f1f5f9;
  --portfolio-white: #ffffff;
  --portfolio-dark: #312e81;
}

body {
  font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
  color: var(--portfolio-text);
}

/* Navigation */
.portfolio-navbar {
  background: var(--portfolio-white) !important;
  box-shadow: 0 2px 15px rgba(0, 0, 0, 0.1);
  padding: 1rem 0;
}

.portfolio-brand {
  font-size: 1.75rem;
  font-weight: 700;
  color: var(--portfolio-primary) !important;
  text-decoration: none;
}

.navbar-nav .nav-link {
  color: var(--portfolio-text) !important;
  font-weight: 500;
  margin: 0 10px;
  transition: color 0.3s ease;
}

.navbar-nav .nav-link:hover {
  color: var(--portfolio-primary) !important;
}

/* Hero Section */
.portfolio-hero {
  min-height: 100vh;
  display: flex;
  align-items: center;
  position: relative;
  padding-top: 80px;
  background: linear-gradient(135deg, var(--portfolio-primary), var(--portfolio-accent));
}

.hero-background::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='0.1'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E") repeat;
}

.hero-title {
  font-size: 3.5rem;
  font-weight: 700;
  margin-bottom: 1.5rem;
}

.hero-subtitle {
  font-size: 1.25rem;
  margin-bottom: 2rem;
  opacity: 0.95;
}

.portfolio-btn-primary {
  background: var(--portfolio-white);
  color: var(--portfolio-primary);
  border: 2px solid var(--portfolio-white);
  padding: 15px 30px;
  border-radius: 30px;
  font-weight: 600;
  text-decoration: none;
  transition: all 0.3s ease;
}

.portfolio-btn-primary:hover {
  background: transparent;
  color: var(--portfolio-white);
  transform: translateY(-3px);
  box-shadow: 0 10px 25px rgba(255, 255, 255, 0.2);
}

/* Portfolio Section */
.portfolio-work {
  padding: 80px 0;
  background: var(--portfolio-light);
}

.section-header {
  margin-bottom: 60px;
}

.section-title {
  font-size: 2.5rem;
  font-weight: 700;
  color: var(--portfolio-text);
  margin-bottom: 1rem;
}

.section-divider {
  width: 60px;
  height: 4px;
  background: linear-gradient(135deg, var(--portfolio-primary), var(--portfolio-accent));
  margin: 0 auto 1.5rem;
  border-radius: 2px;
}

.section-subtitle {
  font-size: 1.1rem;
  color: #6b7280;
}

.work-showcase {
  background: var(--portfolio-white);
  padding: 60px 40px;
  border-radius: 20px;
  text-align: center;
  box-shadow: 0 10px 40px rgba(0, 0, 0, 0.1);
  transition: all 0.3s ease;
}

.work-showcase:hover {
  transform: translateY(-10px);
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.15);
}

.work-icon {
  width: 80px;
  height: 80px;
  background: linear-gradient(135deg, var(--portfolio-primary), var(--portfolio-accent));
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 0 auto 30px;
  font-size: 2rem;
  color: var(--portfolio-white);
}

.work-title {
  font-size: 1.75rem;
  font-weight: 700;
  margin-bottom: 20px;
  color: var(--portfolio-text);
}

.work-description {
  font-size: 1.1rem;
  color: #6b7280;
  line-height: 1.7;
  margin-bottom: 30px;
}

/* About Section */
.portfolio-about {
  padding: 80px 0;
  background: var(--portfolio-white);
}

.about-visual {
  text-align: center;
}

.about-icon {
  width: 120px;
  height: 120px;
  background: linear-gradient(135deg, var(--portfolio-primary), var(--portfolio-accent));
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 0 auto 40px;
  font-size: 3rem;
  color: var(--portfolio-white);
  box-shadow: 0 15px 35px rgba(99, 102, 241, 0.3);
}

.skills-highlight {
  display: flex;
  justify-content: center;
  gap: 30px;
}

.skill-item {
  text-align: center;
  color: var(--portfolio-primary);
}

.skill-item i {
  font-size: 2rem;
  display: block;
  margin-bottom: 8px;
}

.skill-item span {
  font-size: 0.9rem;
  font-weight: 500;
}

.about-title {
  font-size: 2.5rem;
  font-weight: 700;
  margin-bottom: 25px;
  color: var(--portfolio-text);
}

.about-description {
  font-size: 1.1rem;
  color: #6b7280;
  line-height: 1.7;
  margin-bottom: 30px;
}

.portfolio-features .feature-item {
  display: flex;
  align-items: center;
  margin-bottom: 15px;
  font-weight: 500;
}

.portfolio-features .feature-item i {
  color: var(--portfolio-primary);
  font-size: 1.2rem;
  margin-right: 12px;
}

/* Contact Section */
.portfolio-contact {
  padding: 80px 0;
  background: var(--portfolio-light);
}

.contact-title {
  font-size: 2.5rem;
  font-weight: 700;
  margin-bottom: 1rem;
  color: var(--portfolio-text);
}

.contact-subtitle {
  font-size: 1.1rem;
  color: #6b7280;
}

.contact-item {
  text-align: center;
  padding: 30px 20px;
  background: var(--portfolio-white);
  border-radius: 15px;
  box-shadow: 0 5px 15px rgba(0, 0, 0, 0.08);
  transition: all 0.3s ease;
}

.contact-item:hover {
  transform: translateY(-5px);
  box-shadow: 0 10px 25px rgba(0, 0, 0, 0.12);
}

.contact-icon {
  width: 60px;
  height: 60px;
  background: var(--portfolio-light);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 0 auto 15px;
  font-size: 1.5rem;
  color: var(--portfolio-primary);
}

.contact-item h6 {
  font-weight: 600;
  margin-bottom: 8px;
  color: var(--portfolio-text);
}

.contact-item p {
  color: #6b7280;
  margin: 0;
}

/* Footer */
.portfolio-footer {
  padding: 40px 0;
  background: var(--portfolio-dark);
  color: var(--portfolio-white);
}

.footer-title {
  font-weight: 700;
  margin-bottom: 8px;
}

.footer-tagline {
  opacity: 0.8;
  margin: 0;
  font-size: 0.9rem;
}

.social-link {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 40px;
  height: 40px;
  background: rgba(255, 255, 255, 0.1);
  border-radius: 50%;
  color: var(--portfolio-white);
  text-decoration: none;
  margin: 0 8px;
  transition: all 0.3s ease;
}

.social-link:hover {
  background: rgba(255, 255, 255, 0.2);
  color: var(--portfolio-white);
  transform: translateY(-3px);
}

.footer-copyright {
  opacity: 0.8;
  margin: 0;
  font-size: 0.9rem;
}

/* Responsive Design */
@media (max-width: 768px) {
  .hero-title {
    font-size: 2.5rem;
  }
  
  .section-title {
    font-size: 2rem;
  }
  
  .about-title {
    font-size: 2rem;
  }
  
  .skills-highlight {
    gap: 15px;
  }
}`;
  }
}