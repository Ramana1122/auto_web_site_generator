import { Component, OnInit, ViewChild, ElementRef } from '@angular/core';
import { Router } from '@angular/router';
import { Template, TemplateService } from '../templates/template.service';
import * as XLSX from 'xlsx';

interface UploadedData {
  [key: string]: any;
}

interface TemplateSuggestion {
  name: string;
  icon: string;
  reason: string;
  confidence: number;
  recommended: boolean;
  templateId: string;
}

interface GeneratedWebsite {
  title: string;
  templateName: string;
  pagesCount: number;
  createdAt: Date;
  previewHtml: string;
  fullHtml: string;
  templateId: string;
}

interface RecentProject {
  id: string;
  name: string;
  templateName: string;
  templateColor: string;
  recordCount: number;
  createdAt: Date;
}

@Component({
  selector: 'app-upload',
  templateUrl: './upload.component.html',
  styleUrls: ['./upload.component.scss']
})
export class UploadComponent implements OnInit {
  @ViewChild('fileInput') fileInput!: ElementRef<HTMLInputElement>;
  
  uploadedData: UploadedData[] = [];
  uploadedFileName: string = '';
  uploadedFileSize: string = '';
  dataHeaders: string[] = [];
  templateSuggestions: TemplateSuggestion[] = [];
  generatedWebsite: GeneratedWebsite | null = null;
  showTemplateChoice = false;
  isDragOver = false;
  allTemplates: Template[] = [];
  recentProjects: RecentProject[] = [];
  
  // Inline editor properties
  showInlineEditor = false;
  editableHtml = '';
  isEditing = false;

  constructor(
    private templateService: TemplateService,
    private router: Router
  ) {}

  ngOnInit() {
    this.allTemplates = this.templateService.getTemplates();
    this.loadRecentProjects();
  }

  // File Upload Handlers
  onDragOver(event: DragEvent) {
    event.preventDefault();
    this.isDragOver = true;
  }

  onDragLeave(event: DragEvent) {
    event.preventDefault();
    this.isDragOver = false;
  }

  onFileDropped(event: DragEvent) {
    event.preventDefault();
    this.isDragOver = false;
    const files = event.dataTransfer?.files;
    if (files && files.length > 0) {
      this.processFile(files[0]);
    }
  }

  onFileSelected(event: any) {
    const file = event.target.files[0];
    if (file) {
      this.processFile(file);
    }
  }

  triggerFileInput() {
    if (this.fileInput) {
      this.fileInput.nativeElement.click();
    }
  }

  // File Processing
  processFile(file: File) {
    if (!this.validateFile(file)) return;

    this.uploadedFileName = file.name;
    this.uploadedFileSize = this.formatFileSize(file.size);

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const data = e.target?.result;
        const workbook = XLSX.read(data, { type: 'binary' });
        const worksheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[worksheetName];
        const jsonData = XLSX.utils.sheet_to_json(worksheet);
        
        this.uploadedData = jsonData as UploadedData[];
        this.dataHeaders = Object.keys(this.uploadedData[0] || {});
        this.analyzeDataAndSuggestTemplates();
      } catch (error) {
        console.error('Error processing file:', error);
        alert('Error processing file. Please make sure it\'s a valid Excel file.');
      }
    };
    reader.readAsBinaryString(file);
  }

  validateFile(file: File): boolean {
    const validTypes = [
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      'application/vnd.ms-excel',
      'text/csv'
    ];
    
    if (!validTypes.includes(file.type)) {
      alert('Please upload a valid Excel (.xlsx, .xls) or CSV file.');
      return false;
    }
    
    if (file.size > 10 * 1024 * 1024) { // 10MB limit
      alert('File size should not exceed 10MB.');
      return false;
    }
    
    return true;
  }

  formatFileSize(bytes: number): string {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  }

  // AI Analysis & Template Suggestion
  analyzeDataAndSuggestTemplates() {
    console.log('Starting AI analysis...');
    console.log('Data headers:', this.dataHeaders);
    console.log('Uploaded data sample:', this.uploadedData.slice(0, 2));
    
    const headers = this.dataHeaders.map(h => h.toLowerCase());
    const sampleData = this.uploadedData.slice(0, 5);
    
    this.templateSuggestions = [];
    
    // Business Template Analysis
    const businessScore = this.calculateBusinessScore(headers, sampleData);
    this.templateSuggestions.push({
      name: 'Business',
      icon: 'bi-briefcase',
      reason: this.getBusinessReason(businessScore),
      confidence: businessScore,
      recommended: false,
      templateId: 'business'
    });
    
    // E-commerce Template Analysis
    const ecommerceScore = this.calculateEcommerceScore(headers, sampleData);
    this.templateSuggestions.push({
      name: 'E-commerce',
      icon: 'bi-shop',
      reason: this.getEcommerceReason(ecommerceScore),
      confidence: ecommerceScore,
      recommended: false,
      templateId: 'ecommerce'
    });
    
    // Restaurant Template Analysis
    const restaurantScore = this.calculateRestaurantScore(headers, sampleData);
    this.templateSuggestions.push({
      name: 'Restaurant',
      icon: 'bi-cup-hot',
      reason: this.getRestaurantReason(restaurantScore),
      confidence: restaurantScore,
      recommended: false,
      templateId: 'restaurant'
    });
    
    // Portfolio Template Analysis
    const portfolioScore = this.calculatePortfolioScore(headers, sampleData);
    this.templateSuggestions.push({
      name: 'Portfolio',
      icon: 'bi-person-badge',
      reason: this.getPortfolioReason(portfolioScore),
      confidence: portfolioScore,
      recommended: false,
      templateId: 'portfolio'
    });
    
    // Find the best match
    const bestMatch = this.templateSuggestions.reduce((prev, current) => 
      prev.confidence > current.confidence ? prev : current
    );
    bestMatch.recommended = true;
  }

  calculateBusinessScore(headers: string[], data: any[]): number {
    let score = 0;
    const businessKeywords = ['company', 'service', 'business', 'client', 'contact', 'about', 'team', 'staff'];
    
    businessKeywords.forEach(keyword => {
      if (headers.some(header => header.includes(keyword))) {
        score += 20;
      }
    });
    
    return Math.min(score, 95);
  }

  calculateEcommerceScore(headers: string[], data: any[]): number {
    let score = 0;
    const ecommerceKeywords = ['product', 'price', 'inventory', 'stock', 'category', 'sku', 'item', 'quantity'];
    
    ecommerceKeywords.forEach(keyword => {
      if (headers.some(header => header.includes(keyword))) {
        score += 25;
      }
    });
    
    return Math.min(score, 95);
  }

  calculateRestaurantScore(headers: string[], data: any[]): number {
    let score = 0;
    const restaurantKeywords = ['menu', 'food', 'dish', 'recipe', 'ingredient', 'meal', 'cuisine', 'restaurant'];
    
    restaurantKeywords.forEach(keyword => {
      if (headers.some(header => header.includes(keyword))) {
        score += 30;
      }
    });
    
    return Math.min(score, 95);
  }

  calculatePortfolioScore(headers: string[], data: any[]): number {
    let score = 0;
    const portfolioKeywords = ['project', 'portfolio', 'work', 'skill', 'experience', 'education', 'achievement'];
    
    portfolioKeywords.forEach(keyword => {
      if (headers.some(header => header.includes(keyword))) {
        score += 25;
      }
    });
    
    return Math.min(score, 95);
  }

  getBusinessReason(score: number): string {
    if (score >= 60) return 'Strong business indicators found';
    if (score >= 40) return 'Some business-related data detected';
    return 'General business template suitable';
  }

  getEcommerceReason(score: number): string {
    if (score >= 60) return 'Product/inventory data detected';
    if (score >= 40) return 'Commerce-related fields found';
    return 'Can display products effectively';
  }

  getRestaurantReason(score: number): string {
    if (score >= 60) return 'Menu/food data identified';
    if (score >= 40) return 'Food-related content detected';
    return 'Good for menu display';
  }

  getPortfolioReason(score: number): string {
    if (score >= 60) return 'Project/portfolio data found';
    if (score >= 40) return 'Professional content detected';
    return 'Suitable for showcasing work';
  }

  // Website Generation
  generateWebsiteWithRecommended() {
    console.log('Generating website with recommended template...');
    const recommended = this.templateSuggestions.find(t => t.recommended);
    console.log('Recommended template:', recommended);
    if (recommended) {
      const template = this.allTemplates.find(t => t.id === recommended.templateId);
      console.log('Found template:', template);
      if (template) {
        this.generateWebsiteWithTemplate(template);
      }
    }
  }

  generateWebsiteWithTemplate(template: Template) {
    console.log('Creating NEW custom template from Excel data...');
    
    // Create a completely new template based on Excel data
    const customTemplate = this.createCustomTemplateFromExcel(template.id);
    console.log('Custom template created:', customTemplate.name);
    
    // Generate website with the custom template
    const generatedHtml = this.generateHtmlFromCustomTemplate(customTemplate);
    const previewHtml = this.generatePreviewFromCustomTemplate(customTemplate);
    
    console.log('Generated custom HTML length:', generatedHtml.length);
    
    this.generatedWebsite = {
      title: `${customTemplate.name}`,
      templateName: customTemplate.name,
      pagesCount: this.calculatePagesCount(),
      createdAt: new Date(),
      previewHtml: previewHtml,
      fullHtml: generatedHtml,
      templateId: 'custom-' + Date.now()
    };
    
    // Save to recent projects
    this.saveToRecentProjects();
  }

  createCustomTemplateFromExcel(baseType: string): any {
    const companyData = this.extractCompanyData();
    const industry = this.detectIndustry();
    const colorScheme = this.generateColorScheme(industry);
    
    return {
      id: 'custom-' + Date.now(),
      name: `${companyData.companyName} - Custom Website`,
      description: `Custom website for ${companyData.companyName}`,
      industry: industry,
      colors: colorScheme,
      companyData: companyData,
      sections: this.generateCustomSections()
    };
  }

  detectIndustry(): string {
    const companyData = this.extractCompanyData();
    const allText = `${companyData.companyName} ${companyData.aboutUs} ${companyData.services}`.toLowerCase();
    
    // Industry detection logic
    if (allText.includes('restaurant') || allText.includes('food') || allText.includes('dining') || allText.includes('menu')) {
      return 'restaurant';
    } else if (allText.includes('shop') || allText.includes('store') || allText.includes('ecommerce') || allText.includes('product')) {
      return 'ecommerce';
    } else if (allText.includes('portfolio') || allText.includes('design') || allText.includes('creative') || allText.includes('art')) {
      return 'portfolio';
    } else if (allText.includes('tech') || allText.includes('software') || allText.includes('development') || allText.includes('digital')) {
      return 'technology';
    } else if (allText.includes('health') || allText.includes('medical') || allText.includes('clinic') || allText.includes('doctor')) {
      return 'healthcare';
    } else if (allText.includes('finance') || allText.includes('bank') || allText.includes('investment') || allText.includes('accounting')) {
      return 'finance';
    } else {
      return 'business';
    }
  }

  generateColorScheme(industry: string): any {
    const schemes: {[key: string]: any} = {
      restaurant: { primary: '#e74c3c', secondary: '#f39c12', accent: '#27ae60' },
      ecommerce: { primary: '#3498db', secondary: '#9b59b6', accent: '#1abc9c' },
      technology: { primary: '#2c3e50', secondary: '#3498db', accent: '#1abc9c' },
      healthcare: { primary: '#16a085', secondary: '#27ae60', accent: '#f39c12' },
      finance: { primary: '#2c3e50', secondary: '#f39c12', accent: '#e74c3c' },
      portfolio: { primary: '#9b59b6', secondary: '#e74c3c', accent: '#f39c12' },
      business: { primary: '#34495e', secondary: '#3498db', accent: '#1abc9c' }
    };
    
    return schemes[industry] || schemes.business;
  }

  getRandomTemplateType(): string {
    const templateTypes = ['business', 'ecommerce', 'restaurant', 'portfolio'];
    return templateTypes[Math.floor(Math.random() * templateTypes.length)];
  }

  createRandomizedCustomTemplate(baseType: string): any {
    const companyData = this.extractCompanyData();
    const industry = this.detectIndustry();
    const randomizedColorScheme = this.generateRandomizedColorScheme(industry);
    const randomLayout = this.generateRandomLayout();
    const randomImages = this.generateRandomImageSet(industry);
    
    return {
      id: 'custom-' + Date.now() + '-' + Math.random().toString(36).substr(2, 9),
      name: `${companyData.companyName} - ${randomLayout.style} Design`,
      description: `Custom ${randomLayout.style} website for ${companyData.companyName}`,
      industry: industry,
      colors: randomizedColorScheme,
      companyData: companyData,
      sections: this.generateRandomizedSections(),
      layout: randomLayout,
      images: randomImages,
      baseType: baseType
    };
  }

  generateRandomImageSet(industry: string): any {
    return {
      hero: this.getRandomHeroImage(industry),
      about: this.getRandomAboutImage(industry),
      gallery: this.getRandomGalleryImages(industry, 3),
      background: this.getRandomBackgroundPattern()
    };
  }

  getRandomBackgroundPattern(): string {
    const patterns = [
      'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><defs><pattern id="grain" patternUnits="userSpaceOnUse" width="100" height="100"><circle cx="25" cy="25" r="2" fill="rgba(255,255,255,0.1)"/><circle cx="75" cy="75" r="2" fill="rgba(255,255,255,0.1)"/></pattern></defs><rect width="100" height="100" fill="url(%23grain)"/></svg>',
      'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 60 60"><defs><pattern id="dots" patternUnits="userSpaceOnUse" width="60" height="60"><circle cx="30" cy="30" r="1.6" fill="rgba(255,255,255,0.15)"/></pattern></defs><rect width="60" height="60" fill="url(%23dots)"/></svg>',
      'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40"><defs><pattern id="grid" patternUnits="userSpaceOnUse" width="40" height="40"><path d="M 40 0 L 0 0 0 40" fill="none" stroke="rgba(255,255,255,0.1)" stroke-width="1"/></pattern></defs><rect width="40" height="40" fill="url(%23grid)"/></svg>'
    ];
    return patterns[Math.floor(Math.random() * patterns.length)];
  }

  generateRandomizedColorScheme(industry: string): any {
    // Base color schemes for each industry
    const industrySchemes: {[key: string]: any[]} = {
      restaurant: [
        { primary: '#e74c3c', secondary: '#f39c12', accent: '#27ae60', name: 'Warm Rustic' },
        { primary: '#d35400', secondary: '#e67e22', accent: '#f1c40f', name: 'Golden Harvest' },
        { primary: '#8e44ad', secondary: '#e91e63', accent: '#ff5722', name: 'Vibrant Spice' },
        { primary: '#2c3e50', secondary: '#e74c3c', accent: '#f39c12', name: 'Classic Elegance' }
      ],
      ecommerce: [
        { primary: '#3498db', secondary: '#9b59b6', accent: '#1abc9c', name: 'Trust Blue' },
        { primary: '#27ae60', secondary: '#2ecc71', accent: '#f39c12', name: 'Growth Green' },
        { primary: '#e91e63', secondary: '#9c27b0', accent: '#ff5722', name: 'Bold Commerce' },
        { primary: '#34495e', secondary: '#1abc9c', accent: '#f1c40f', name: 'Professional' }
      ],
      technology: [
        { primary: '#2c3e50', secondary: '#3498db', accent: '#1abc9c', name: 'Tech Professional' },
        { primary: '#8e44ad', secondary: '#3f51b5', accent: '#00bcd4', name: 'Innovation Purple' },
        { primary: '#263238', secondary: '#607d8b', accent: '#009688', name: 'Modern Tech' },
        { primary: '#1565c0', secondary: '#0277bd', accent: '#00acc1', name: 'Digital Blue' }
      ],
      healthcare: [
        { primary: '#16a085', secondary: '#27ae60', accent: '#f39c12', name: 'Medical Green' },
        { primary: '#3498db', secondary: '#2980b9', accent: '#1abc9c', name: 'Care Blue' },
        { primary: '#8e44ad', secondary: '#9b59b6', accent: '#e74c3c', name: 'Health Purple' },
        { primary: '#34495e', secondary: '#16a085', accent: '#f1c40f', name: 'Clinical' }
      ],
      finance: [
        { primary: '#2c3e50', secondary: '#f39c12', accent: '#e74c3c', name: 'Financial Gold' },
        { primary: '#34495e', secondary: '#3498db', accent: '#1abc9c', name: 'Trust Navy' },
        { primary: '#8e44ad', secondary: '#9b59b6', accent: '#f39c12', name: 'Premium Purple' },
        { primary: '#27ae60', secondary: '#2ecc71', accent: '#f1c40f', name: 'Growth Finance' }
      ],
      portfolio: [
        { primary: '#9b59b6', secondary: '#e74c3c', accent: '#f39c12', name: 'Creative Purple' },
        { primary: '#e91e63', secondary: '#ff5722', accent: '#ff9800', name: 'Artistic Pink' },
        { primary: '#3f51b5', secondary: '#9c27b0', accent: '#00bcd4', name: 'Designer Blue' },
        { primary: '#795548', secondary: '#ff7043', accent: '#ffc107', name: 'Earthy Creative' }
      ],
      business: [
        { primary: '#34495e', secondary: '#3498db', accent: '#1abc9c', name: 'Corporate Blue' },
        { primary: '#2c3e50', secondary: '#27ae60', accent: '#f39c12', name: 'Business Green' },
        { primary: '#8e44ad', secondary: '#3498db', accent: '#e74c3c', name: 'Executive Purple' },
        { primary: '#d35400', secondary: '#e67e22', accent: '#f1c40f', name: 'Dynamic Orange' }
      ]
    };

    const schemes = industrySchemes[industry] || industrySchemes.business;
    const selectedScheme = schemes[Math.floor(Math.random() * schemes.length)];
    
    // Add some randomization to the selected colors
    const variations = this.generateColorVariations(selectedScheme);
    
    return {
      ...selectedScheme,
      variations: variations,
      gradient: this.generateRandomGradient(selectedScheme.primary, selectedScheme.secondary)
    };
  }

  generateColorVariations(baseScheme: any): any {
    return {
      light: this.lightenColor(baseScheme.primary, 20),
      dark: this.darkenColor(baseScheme.primary, 20),
      muted: this.adjustSaturation(baseScheme.primary, -30),
      bright: this.adjustSaturation(baseScheme.primary, 20)
    };
  }

  generateRandomGradient(color1: string, color2: string): string {
    const directions = ['135deg', '45deg', '90deg', '180deg', '225deg'];
    const randomDirection = directions[Math.floor(Math.random() * directions.length)];
    return `linear-gradient(${randomDirection}, ${color1}, ${color2})`;
  }

  generateRandomLayout(): any {
    const layouts = [
      { style: 'Modern Minimal', sections: ['hero', 'services', 'about', 'contact'], animation: 'fade' },
      { style: 'Bold Dynamic', sections: ['hero', 'about', 'services', 'testimonials', 'contact'], animation: 'slide' },
      { style: 'Classic Elegant', sections: ['hero', 'services', 'portfolio', 'about', 'contact'], animation: 'bounce' },
      { style: 'Creative Flow', sections: ['hero', 'features', 'services', 'gallery', 'contact'], animation: 'zoom' },
      { style: 'Professional Edge', sections: ['hero', 'about', 'expertise', 'services', 'contact'], animation: 'flip' }
    ];
    
    return layouts[Math.floor(Math.random() * layouts.length)];
  }

  generateRandomizedSections(): any[] {
    const companyData = this.extractCompanyData();
    const layouts = [
      // Layout 1: Service-Focused
      [
        { type: 'hero', title: companyData.companyName, subtitle: companyData.aboutUs, hasButton: true, style: 'gradient' },
        { type: 'services', title: 'Our Services', content: companyData.services, layout: 'grid' },
        { type: 'about', title: 'About Us', content: companyData.aboutUs, style: 'split' },
        { type: 'contact', title: 'Get In Touch', layout: 'modern' }
      ],
      // Layout 2: Story-Focused  
      [
        { type: 'hero', title: companyData.companyName, subtitle: companyData.aboutUs, hasButton: true, style: 'parallax' },
        { type: 'story', title: 'Our Story', content: companyData.aboutUs, style: 'timeline' },
        { type: 'services', title: 'What We Offer', content: companyData.services, layout: 'carousel' },
        { type: 'testimonials', title: 'What Clients Say', layout: 'cards' },
        { type: 'contact', title: 'Start Your Journey', layout: 'form' }
      ],
      // Layout 3: Feature-Focused
      [
        { type: 'hero', title: companyData.companyName, subtitle: companyData.aboutUs, hasButton: true, style: 'video' },
        { type: 'features', title: 'Why Choose Us', layout: 'icons' },
        { type: 'services', title: 'Our Expertise', content: companyData.services, layout: 'tabs' },
        { type: 'stats', title: 'Our Impact', layout: 'counters' },
        { type: 'contact', title: 'Let\'s Connect', layout: 'social' }
      ]
    ];
    
    return layouts[Math.floor(Math.random() * layouts.length)];
  }

  // Color utility functions
  lightenColor(color: string, percent: number): string {
    // Convert hex to RGB, lighten, and convert back
    const num = parseInt(color.replace("#", ""), 16);
    const amt = Math.round(2.55 * percent);
    const R = (num >> 16) + amt;
    const G = (num >> 8 & 0x00FF) + amt;
    const B = (num & 0x0000FF) + amt;
    return "#" + (0x1000000 + (R < 255 ? R < 1 ? 0 : R : 255) * 0x10000 +
      (G < 255 ? G < 1 ? 0 : G : 255) * 0x100 +
      (B < 255 ? B < 1 ? 0 : B : 255)).toString(16).slice(1);
  }

  darkenColor(color: string, percent: number): string {
    return this.lightenColor(color, -percent);
  }

  adjustSaturation(color: string, percent: number): string {
    // Simplified saturation adjustment
    const num = parseInt(color.replace("#", ""), 16);
    const R = (num >> 16);
    const G = (num >> 8 & 0x00FF);
    const B = (num & 0x0000FF);
    
    const gray = (R + G + B) / 3;
    const newR = Math.round(R + (gray - R) * (percent / 100));
    const newG = Math.round(G + (gray - G) * (percent / 100));
    const newB = Math.round(B + (gray - B) * (percent / 100));
    
    return "#" + ((1 << 24) + (newR << 16) + (newG << 8) + newB).toString(16).slice(1);
  }

  getAnimationKeyframes(animationType: string, direction: string): string {
    const animations: {[key: string]: {[key: string]: string}} = {
      fade: {
        in: 'from { opacity: 0; } to { opacity: 1; }',
        out: 'from { opacity: 1; } to { opacity: 0; }'
      },
      slide: {
        in: 'from { transform: translateX(-100%); opacity: 0; } to { transform: translateX(0); opacity: 1; }',
        out: 'from { transform: translateX(0); opacity: 1; } to { transform: translateX(100%); opacity: 0; }'
      },
      bounce: {
        in: 'from { transform: translateY(-100%) scale(0.8); opacity: 0; } to { transform: translateY(0) scale(1); opacity: 1; }',
        out: 'from { transform: translateY(0) scale(1); opacity: 1; } to { transform: translateY(100%) scale(0.8); opacity: 0; }'
      },
      zoom: {
        in: 'from { transform: scale(0.3); opacity: 0; } to { transform: scale(1); opacity: 1; }',
        out: 'from { transform: scale(1); opacity: 1; } to { transform: scale(1.2); opacity: 0; }'
      },
      flip: {
        in: 'from { transform: rotateY(90deg); opacity: 0; } to { transform: rotateY(0); opacity: 1; }',
        out: 'from { transform: rotateY(0); opacity: 1; } to { transform: rotateY(-90deg); opacity: 0; }'
      }
    };
    
    return (animations[animationType] && animations[animationType][direction]) || animations.fade[direction];
  }

  // Dynamic Image Generation System Based on Excel Data
  extractImageKeywordsFromData(): string[] {
    if (!this.uploadedData || this.uploadedData.length === 0) {
      return ['business', 'professional', 'office'];
    }

    const keywords = new Set<string>();
    const companyData = this.extractCompanyData();
    
    // Extract keywords from company name
    const companyWords = this.extractKeywordsFromText(companyData.companyName);
    companyWords.forEach(word => keywords.add(word));
    
    // Extract keywords from services/products
    const serviceWords = this.extractKeywordsFromText(companyData.services);
    serviceWords.forEach(word => keywords.add(word));
    
    // Extract keywords from description/about
    const aboutWords = this.extractKeywordsFromText(companyData.aboutUs);
    aboutWords.forEach(word => keywords.add(word));
    
    // Analyze all data rows for additional context
    this.uploadedData.forEach(row => {
      Object.values(row).forEach(value => {
        if (typeof value === 'string') {
          const words = this.extractKeywordsFromText(value);
          words.forEach(word => keywords.add(word));
        }
      });
    });
    
    return Array.from(keywords).slice(0, 8); // Limit to 8 most relevant keywords
  }

  extractKeywordsFromText(text: string): string[] {
    if (!text) return [];
    
    // Business-relevant keywords mapping
    const keywordMap: {[key: string]: string[]} = {
      // Food & Restaurant
      'restaurant|food|dining|menu|kitchen|chef|cuisine|meal|cafe|bar|pizza|burger|coffee': ['restaurant', 'food', 'dining', 'kitchen'],
      'italian|chinese|mexican|indian|asian|french|mediterranean': ['restaurant', 'cuisine', 'dining'],
      
      // Technology & Software  
      'tech|software|digital|app|web|development|coding|programming|IT|computer': ['technology', 'office', 'computer', 'innovation'],
      'startup|innovation|ai|machine|learning|blockchain|cloud': ['technology', 'modern', 'innovation'],
      
      // Healthcare & Medical
      'health|medical|doctor|clinic|hospital|care|wellness|dental|pharmacy': ['healthcare', 'medical', 'professional'],
      'therapy|treatment|patient|nurse|medicine': ['healthcare', 'care'],
      
      // Finance & Business
      'finance|bank|investment|accounting|money|financial|insurance': ['finance', 'business', 'professional'],
      'consulting|marketing|sales|management|corporate': ['business', 'office', 'professional'],
      
      // Retail & E-commerce
      'shop|store|retail|ecommerce|product|sales|fashion|clothing': ['shopping', 'retail', 'fashion'],
      'jewelry|accessories|beauty|cosmetics|shoes': ['fashion', 'luxury', 'style'],
      
      // Creative & Design
      'design|creative|art|photography|graphic|studio|agency': ['creative', 'design', 'art'],
      'portfolio|artist|designer|architect|interior': ['creative', 'modern', 'design'],
      
      // Fitness & Sports
      'fitness|gym|sport|yoga|training|health|wellness': ['fitness', 'health', 'active'],
      
      // Education
      'education|school|learning|training|university|academic': ['education', 'learning', 'books'],
      
      // Real Estate
      'real|estate|property|home|house|apartment|building': ['real-estate', 'architecture', 'home']
    };
    
    const words = text.toLowerCase().split(/\W+/).filter(word => word.length > 2);
    const extractedKeywords = new Set<string>();
    
    // Check against keyword map
    Object.keys(keywordMap).forEach(pattern => {
      const regex = new RegExp(pattern, 'i');
      if (regex.test(text.toLowerCase())) {
        keywordMap[pattern].forEach(keyword => extractedKeywords.add(keyword));
      }
    });
    
    // Add direct words if they're relevant
    words.forEach(word => {
      if (word.length > 3 && !['company', 'business', 'services', 'products'].includes(word)) {
        extractedKeywords.add(word);
      }
    });
    
    return Array.from(extractedKeywords);
  }

  generateDynamicImageUrls(keywords: string[], imageType: 'hero' | 'gallery' | 'about' = 'hero'): string[] {
    const baseUrl = 'https://images.unsplash.com/';
    const sizes = {
      hero: 'w=1920&h=1080',
      gallery: 'w=600&h=400', 
      about: 'w=800&h=600'
    };
    
    // Create search terms by combining keywords
    const searchTerms = this.createImageSearchTerms(keywords, imageType);
    const imageUrls: string[] = [];
    
    // Generate multiple image options per search term
    searchTerms.forEach((term, index) => {
      // Use different photo IDs and parameters to ensure variety
      const photoIds = this.getPhotoIdsForTerm(term);
      photoIds.forEach((photoId, photoIndex) => {
        const url = `${baseUrl}${photoId}?${sizes[imageType]}&fit=crop&crop=center&auto=format&q=80`;
        imageUrls.push(url);
      });
    });
    
    return imageUrls.length > 0 ? imageUrls : this.getFallbackImages(imageType);
  }

  createImageSearchTerms(keywords: string[], imageType: string): string[] {
    const primaryTerms: string[] = [];
    
    // Prioritize keywords based on image type
    if (imageType === 'hero') {
      // Hero images should show the business environment
      const businessTerms = keywords.filter(k => 
        ['office', 'business', 'professional', 'modern', 'team'].some(term => k.includes(term))
      );
      primaryTerms.push(...businessTerms.slice(0, 2));
      
      // Add industry-specific terms
      const industryTerms = keywords.filter(k => 
        ['restaurant', 'technology', 'healthcare', 'finance', 'retail', 'creative'].includes(k)
      );
      primaryTerms.push(...industryTerms.slice(0, 2));
      
    } else if (imageType === 'gallery') {
      // Gallery should show products/services
      const serviceTerms = keywords.filter(k => 
        !['business', 'professional', 'company'].includes(k)
      );
      primaryTerms.push(...serviceTerms.slice(0, 3));
      
    } else if (imageType === 'about') {
      // About should show team/company culture
      primaryTerms.push('team', 'office', 'professional');
      const companyTerms = keywords.filter(k => k.length > 4).slice(0, 2);
      primaryTerms.push(...companyTerms);
    }
    
    // Ensure we have at least some terms
    if (primaryTerms.length === 0) {
      primaryTerms.push(...keywords.slice(0, 3));
    }
    
    return primaryTerms.slice(0, 4); // Limit to 4 search terms
  }

  getPhotoIdsForTerm(searchTerm: string): string[] {
    // Map search terms to curated photo IDs from Unsplash
    const photoMap: {[key: string]: string[]} = {
      // Business & Professional
      'business': ['photo-1507003211169-0a1dd7228f2d', 'photo-1560472354-b33ff0c44a43', 'photo-1521737604893-d14cc237f11d'],
      'office': ['photo-1497366216548-37526070297c', 'photo-1497366754035-f200968a6e72', 'photo-1556761175-b413da4baf72'],
      'professional': ['photo-1522202176988-66273c2fd55f', 'photo-1600880292203-757bb62b4baf', 'photo-1552664730-d307ca884978'],
      'team': ['photo-1522071820081-009f0129c71c', 'photo-1517245386807-bb43f82c33c4', 'photo-1531545514256-b1400bc00f31'],
      
      // Restaurant & Food
      'restaurant': ['photo-1555396273-367ea4eb4db5', 'photo-1517248135467-4c7edcad34c4', 'photo-1414235077428-338989a2e8c0'],
      'food': ['photo-1565299624946-b28f40a0ca4b', 'photo-1567620905732-2d1ec7ab7445', 'photo-1540189549336-e6e99c3679fe'],
      'dining': ['photo-1552566618-dfd20877d96c', 'photo-1559329007-40df8fa90c29', 'photo-1571997478779-2adcbbe9ab2f'],
      'kitchen': ['photo-1556909114-f6e7ad7d3136', 'photo-1571019613454-1cb2f99b2d8b', 'photo-1574484284002-952d92456975'],
      
      // Technology
      'technology': ['photo-1518709268805-4e9042af9f23', 'photo-1504384308090-c894fdcc538d', 'photo-1519389950473-47ba0277781c'],
      'computer': ['photo-1531297484001-80022131f5a1', 'photo-1460925895917-afdab827c52f', 'photo-1504639725590-34d0984388bd'],
      'innovation': ['photo-1451187580459-43490279c0fa', 'photo-1518709268805-4e9042af9f23', 'photo-1559136555-9303baea8ebd'],
      
      // Healthcare
      'healthcare': ['photo-1559757148-5c350d0d3c56', 'photo-1576091160399-112ba8d25d1f', 'photo-1582750433449-648ed127bb54'],
      'medical': ['photo-1559757175-0eb30cd8c063', 'photo-1631815588090-d4bfec5b1ccb', 'photo-1582719478250-c89cae4dc85b'],
      
      // Finance
      'finance': ['photo-1454165804606-c3d57bc86b40', 'photo-1559526324-4b87b5e36e44', 'photo-1560472354-b33ff0c44a43'],
      
      // Creative & Design  
      'creative': ['photo-1586281380349-632531db7ed4', 'photo-1522542550221-31fd19575a2d', 'photo-1498050108023-c5249f4df085'],
      'design': ['photo-1561736778-92e52a7769ef', 'photo-1507003211169-0a1dd7228f2d', 'photo-1515378791036-0648a814c963'],
      
      // Retail & Shopping
      'shopping': ['photo-1441986300917-64674bd600d8', 'photo-1472851294608-062f824d29cc', 'photo-1534452203293-494d7ddbf7e0'],
      'retail': ['photo-1483985988355-763728e1935b', 'photo-1523275335684-37898b6baf30', 'photo-1505740420928-5e560c06d30e'],
      'fashion': ['photo-1445205170230-053b83016050', 'photo-1483181957632-8bda974cbc91', 'photo-1529720317453-c8da503f2051']
    };
    
    // Return photos for the search term, or generic business photos as fallback
    return photoMap[searchTerm.toLowerCase()] || photoMap['business'] || [
      'photo-1507003211169-0a1dd7228f2d', 
      'photo-1560472354-b33ff0c44a43', 
      'photo-1521737604893-d14cc237f11d'
    ];
  }

  getFallbackImages(imageType: 'hero' | 'gallery' | 'about'): string[] {
    const sizes = {
      hero: 'w=1920&h=1080',
      gallery: 'w=600&h=400',
      about: 'w=800&h=600'
    };
    
    const fallbackIds = [
      'photo-1507003211169-0a1dd7228f2d', // Professional business
      'photo-1560472354-b33ff0c44a43', // Modern office
      'photo-1521737604893-d14cc237f11d'  // Business meeting
    ];
    
    return fallbackIds.map(id => 
      `https://images.unsplash.com/${id}?${sizes[imageType]}&fit=crop&crop=center&auto=format&q=80`
    );
  }

  // Legacy method - now used as fallback only
  generateIndustryImages(industry: string): any {
    // This method is now primarily used for fallback scenarios
    // The main image selection is handled by dynamic extraction methods
    return {
      hero: this.getFallbackImages('hero'),
      gallery: this.getFallbackImages('gallery'),
      about: this.getFallbackImages('about')[0]
    };
  }

  getRandomHeroImage(industry: string): string {
    // Extract keywords from Excel data for dynamic image selection
    const keywords = this.extractImageKeywordsFromData();
    console.log('Dynamic keywords extracted for hero image:', keywords);
    
    const dynamicImages = this.generateDynamicImageUrls(keywords, 'hero');
    if (dynamicImages.length > 0) {
      const selectedImage = dynamicImages[Math.floor(Math.random() * dynamicImages.length)];
      console.log('Selected dynamic hero image:', selectedImage);
      return selectedImage;
    }
    
    // Fallback to industry-based if no keywords found
    return this.getFallbackImages('hero')[0];
  }

  getRandomGalleryImages(industry: string, count: number = 3): string[] {
    // Extract keywords from Excel data for dynamic image selection
    const keywords = this.extractImageKeywordsFromData();
    console.log('Dynamic keywords extracted for gallery images:', keywords);
    
    const dynamicImages = this.generateDynamicImageUrls(keywords, 'gallery');
    const selectedImages: string[] = [];
    
    if (dynamicImages.length > 0) {
      // Select unique images for gallery
      const availableImages = [...dynamicImages];
      for (let i = 0; i < count && availableImages.length > 0; i++) {
        const randomIndex = Math.floor(Math.random() * availableImages.length);
        const selectedImage = availableImages.splice(randomIndex, 1)[0];
        selectedImages.push(selectedImage);
        console.log(`Selected dynamic gallery image ${i + 1}:`, selectedImage);
      }
    }
    
    // Fill remaining slots with fallbacks if needed
    while (selectedImages.length < count) {
      const fallbacks = this.getFallbackImages('gallery');
      selectedImages.push(fallbacks[selectedImages.length % fallbacks.length]);
    }
    
    return selectedImages;
  }

  getRandomAboutImage(industry: string): string {
    // Extract keywords from Excel data for dynamic image selection
    const keywords = this.extractImageKeywordsFromData();
    console.log('Dynamic keywords extracted for about image:', keywords);
    
    const dynamicImages = this.generateDynamicImageUrls(keywords, 'about');
    if (dynamicImages.length > 0) {
      const selectedImage = dynamicImages[Math.floor(Math.random() * dynamicImages.length)];
      console.log('Selected dynamic about image:', selectedImage);
      return selectedImage;
    }
    
    // Fallback to industry-based if no keywords found
    return this.getFallbackImages('about')[0];
  }

  generateImagePlaceholder(width: number, height: number, text: string = 'Image'): string {
    return `https://via.placeholder.com/${width}x${height}/3498db/ffffff?text=${encodeURIComponent(text)}`;
  }

  generateCustomSections(): any[] {
    const companyData = this.extractCompanyData();
    const sections = [];
    
    // Always include hero section
    sections.push({
      type: 'hero',
      title: companyData.companyName,
      subtitle: companyData.aboutUs,
      hasButton: true
    });
    
    // Services section if services data exists
    if (companyData.services) {
      sections.push({
        type: 'services',
        title: 'Our Services',
        content: companyData.services
      });
    }
    
    // About section
    sections.push({
      type: 'about',
      title: `About ${companyData.companyName}`,
      content: companyData.aboutUs
    });
    
    // Contact section
    sections.push({
      type: 'contact',
      title: 'Get In Touch',
      email: companyData.email,
      phone: companyData.phone,
      address: companyData.contactInfo
    });
    
    return sections;
  }

  generateHtmlFromCustomTemplate(customTemplate: any): string {
    console.log('Generating HTML for custom template:', customTemplate.name);
    
    const htmlContent = this.buildCustomHTML(customTemplate);
    const cssContent = this.buildCustomCSS(customTemplate);
    
    // Create complete HTML with embedded CSS
    const completeHtml = `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${customTemplate.companyData.companyName}</title>
    <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.1.3/dist/css/bootstrap.min.css" rel="stylesheet">
    <link href="https://cdn.jsdelivr.net/npm/bootstrap-icons@1.7.2/font/bootstrap-icons.css" rel="stylesheet">
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800&display=swap" rel="stylesheet">
    <style>
        ${cssContent}
    </style>
</head>
<body>
    ${htmlContent}
    <script src="https://cdn.jsdelivr.net/npm/bootstrap@5.1.3/dist/js/bootstrap.bundle.min.js"></script>
</body>
</html>`;
    
    return completeHtml;
  }

  buildCustomHTML(customTemplate: any): string {
    const { companyData, colors, sections, industry } = customTemplate;
    let html = '';
    
    // Navigation
    html += `
    <nav class="navbar navbar-expand-lg navbar-dark fixed-top custom-nav">
        <div class="container">
            <a class="navbar-brand fw-bold" href="#">
                <i class="bi bi-gem me-2"></i>${companyData.companyName}
            </a>
            <button class="navbar-toggler border-0" type="button" data-bs-toggle="collapse" data-bs-target="#navbarNav">
                <span class="navbar-toggler-icon"></span>
            </button>
            <div class="collapse navbar-collapse" id="navbarNav">
                <div class="navbar-nav ms-auto">`;
    
    sections.forEach((section: any, index: number) => {
      html += `<a class="nav-link px-3" href="#section-${index}">${section.title}</a>`;
    });
    
    html += `</div></div></div></nav>`;
    
    // Generate sections dynamically
    sections.forEach((section: any, index: number) => {
      html += this.generateSectionHTML(section, index, customTemplate);
    });
    
    return html;
  }

  generateSectionHTML(section: any, index: number, customTemplate: any): string {
    const { colors, companyData, industry } = customTemplate;
    const heroImage = this.getRandomHeroImage(industry);
    const aboutImage = this.getRandomAboutImage(industry);
    const galleryImages = this.getRandomGalleryImages(industry, 3);
    
    switch (section.type) {
      case 'hero':
        return `
        <section id="section-${index}" class="hero-section min-vh-100 d-flex align-items-center position-relative overflow-hidden">
            <div class="hero-bg-image" style="background-image: url('${heroImage}');"></div>
            <div class="hero-overlay"></div>
            <div class="container text-center text-white position-relative">
                <div class="row justify-content-center">
                    <div class="col-lg-8">
                        <h1 class="display-1 fw-bold mb-4 hero-title">
                            ${section.title}
                        </h1>
                        <p class="lead fs-3 mb-5 hero-subtitle">
                            ${section.subtitle}
                        </p>
                        <div class="hero-buttons">
                            <button class="btn btn-light btn-lg px-5 py-3 me-3 fw-bold custom-btn">
                                <i class="bi bi-rocket-takeoff me-2"></i>Get Started
                            </button>
                            <button class="btn btn-outline-light btn-lg px-5 py-3 fw-bold custom-btn-outline">
                                <i class="bi bi-play-circle me-2"></i>Learn More
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </section>`;
        
      case 'services':
        return `
        <section id="section-${index}" class="services-section py-5">
            <div class="container">
                <div class="text-center mb-5">
                    <h2 class="display-4 fw-bold section-title">${section.title}</h2>
                    <div class="section-divider mx-auto"></div>
                </div>
                <div class="row justify-content-center">
                    <div class="col-lg-10">
                        <div class="services-card">
                            <div class="card-body text-center p-5">
                                <div class="service-icon mb-4">
                                    <i class="bi bi-stars fs-1"></i>
                                </div>
                                <h4 class="fw-bold mb-4">What We Offer</h4>
                                <p class="lead service-description">${section.content}</p>
                                
                                <!-- Service Gallery -->
                                <div class="row g-3 mb-4">
                                    ${galleryImages.map((img, i) => `
                                    <div class="col-md-4">
                                        <div class="service-image-card">
                                            <img src="${img}" alt="Service ${i+1}" class="img-fluid rounded-3 shadow-sm" loading="lazy">
                                            <div class="service-overlay">
                                                <i class="bi bi-zoom-in text-white fs-3"></i>
                                            </div>
                                        </div>
                                    </div>
                                    `).join('')}
                                </div>
                                
                                <button class="btn btn-lg px-5 py-3 fw-bold custom-btn">
                                    <i class="bi bi-arrow-right me-2"></i>Get Quote
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </section>`;
        
      case 'about':
        return `
        <section id="section-${index}" class="about-section py-5">
            <div class="container">
                <div class="row align-items-center">
                    <div class="col-lg-6 mb-4">
                        <div class="about-visual">
                            <div class="about-image-container">
                                <img src="${aboutImage}" alt="About ${companyData.companyName}" class="img-fluid rounded-4 shadow-lg about-main-image" loading="lazy">
                                <div class="about-image-overlay">
                                    <div class="about-icon">
                                        <i class="bi bi-building text-white"></i>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                    <div class="col-lg-6">
                        <h2 class="display-4 fw-bold section-title">${section.title}</h2>
                        <p class="lead about-description">${section.content}</p>
                        <div class="stats-grid">
                            <div class="stat-item">
                                <h3 class="fw-bold stat-number">500+</h3>
                                <small class="stat-label">Happy Clients</small>
                            </div>
                            <div class="stat-item">
                                <h3 class="fw-bold stat-number">24/7</h3>
                                <small class="stat-label">Support</small>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </section>`;
        
      case 'contact':
        return `
        <section id="section-${index}" class="contact-section py-5">
            <div class="container">
                <div class="text-center text-white mb-5">
                    <h2 class="display-4 fw-bold section-title">${section.title}</h2>
                    <p class="lead">Ready to get started? Contact us today!</p>
                </div>
                <div class="row justify-content-center">
                    <div class="col-lg-10">
                        <div class="row g-4">
                            <div class="col-md-4">
                                <div class="contact-item text-center text-white">
                                    <i class="bi bi-envelope-heart fs-1 mb-3"></i>
                                    <h5>Email</h5>
                                    <p>${section.email}</p>
                                </div>
                            </div>
                            <div class="col-md-4">
                                <div class="contact-item text-center text-white">
                                    <i class="bi bi-telephone-plus fs-1 mb-3"></i>
                                    <h5>Phone</h5>
                                    <p>${section.phone}</p>
                                </div>
                            </div>
                            <div class="col-md-4">
                                <div class="contact-item text-center text-white">
                                    <i class="bi bi-geo-alt-fill fs-1 mb-3"></i>
                                    <h5>Address</h5>
                                    <p>${section.address}</p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </section>
        
        <footer class="footer-section py-4">
            <div class="container text-center text-white">
                <div class="row align-items-center">
                    <div class="col-md-6 text-md-start">
                        <h5 class="fw-bold mb-0">
                            <i class="bi bi-gem me-2"></i>${companyData.companyName}
                        </h5>
                    </div>
                    <div class="col-md-6 text-md-end">
                        <p class="mb-0 opacity-75">&copy; 2025 ${companyData.companyName}. All rights reserved.</p>
                    </div>
                </div>
            </div>
        </footer>`;
        
      default:
        return '';
    }
  }

  generatePreviewFromCustomTemplate(customTemplate: any): string {
    const previewHtml = this.buildCustomHTML(customTemplate).substring(0, 1000) + '...';
    const previewCSS = this.buildCustomCSS(customTemplate);
    
    return `
      <div class="preview-mini" style="transform: scale(0.25); transform-origin: top left; width: 400%; height: 300px; overflow: hidden; border: 1px solid #ddd;">
        <style>${previewCSS}</style>
        ${previewHtml}
      </div>
    `;
  }

  buildCustomCSS(customTemplate: any): string {
    const { colors, industry, layout } = customTemplate;
    const gradient = colors.gradient || `linear-gradient(135deg, ${colors.primary}, ${colors.secondary})`;
    const animationType = layout?.animation || 'fade';
    
    return `
/* ${layout?.style || 'Custom'} Template for ${customTemplate.companyData.companyName} */
/* Color Scheme: ${colors.name} */

:root {
  --primary-color: ${colors.primary};
  --secondary-color: ${colors.secondary};
  --accent-color: ${colors.accent};
  --light-variant: ${colors.variations?.light || colors.primary};
  --dark-variant: ${colors.variations?.dark || colors.primary};
  --muted-variant: ${colors.variations?.muted || colors.primary};
  --bright-variant: ${colors.variations?.bright || colors.primary};
  --primary-gradient: ${gradient};
  --animation-type: ${animationType};
}

* { margin: 0; padding: 0; box-sizing: border-box; }

body {
    font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
    line-height: 1.6;
    overflow-x: hidden;
    color: #333;
}

html { scroll-behavior: smooth; }

/* Dynamic Animations based on layout */
@keyframes ${animationType}In {
    ${this.getAnimationKeyframes(animationType, 'in')}
}

@keyframes ${animationType}Out {
    ${this.getAnimationKeyframes(animationType, 'out')}
}

/* Navigation with randomized styling */
.custom-nav {
    background: var(--primary-gradient) !important;
    backdrop-filter: blur(15px);
    box-shadow: 0 4px 25px rgba(0,0,0,0.15);
    transition: all 0.4s ease;
    padding: 1rem 0;
}

.navbar-brand {
    font-size: 1.5rem;
    font-weight: 800;
}

.nav-link {
    font-weight: 500;
    transition: all 0.3s ease;
    border-radius: 20px;
}

.nav-link:hover {
    background: rgba(255,255,255,0.1);
    transform: translateY(-2px);
}

/* Hero Section with Dynamic Images */
.hero-section {
    position: relative;
    overflow: hidden;
}

.hero-bg-image {
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background-size: cover;
    background-position: center;
    background-repeat: no-repeat;
    z-index: 1;
}

.hero-overlay {
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background: linear-gradient(135deg, ${colors.primary}dd 0%, ${colors.secondary}dd 50%, ${colors.accent}dd 100%);
    z-index: 2;
}

.hero-section .container {
    z-index: 3;
}

.hero-title {
    font-weight: 900;
    text-shadow: 0 4px 8px rgba(0,0,0,0.3);
    animation: slideInUp 1s ease-out;
    letter-spacing: -2px;
}

.hero-subtitle {
    animation: slideInUp 1s ease-out 0.2s both;
    opacity: 0.9;
}

.hero-buttons {
    animation: slideInUp 1s ease-out 0.4s both;
}

/* Services Section */
.services-section {
    background: linear-gradient(45deg, #f8f9ff 0%, #e8f2ff 100%);
    padding: 100px 0;
}

.services-card {
    background: linear-gradient(135deg, rgba(255,255,255,0.9) 0%, rgba(248,249,255,0.9) 100%);
    border-radius: 30px;
    box-shadow: 0 20px 60px rgba(0,0,0,0.1);
    backdrop-filter: blur(20px);
    border: 1px solid rgba(255,255,255,0.2);
}

.service-icon {
    width: 100px;
    height: 100px;
    background: linear-gradient(135deg, ${colors.primary}, ${colors.secondary});
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    margin: 0 auto;
    color: white;
    box-shadow: 0 15px 35px rgba(0,0,0,0.2);
}

.service-image-card {
    position: relative;
    border-radius: 15px;
    overflow: hidden;
    transition: transform 0.3s ease;
}

.service-image-card:hover {
    transform: translateY(-10px);
}

.service-image-card img {
    width: 100%;
    height: 200px;
    object-fit: cover;
    transition: transform 0.3s ease;
}

.service-overlay {
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background: linear-gradient(135deg, ${colors.primary}aa, ${colors.secondary}aa);
    display: flex;
    align-items: center;
    justify-content: center;
    opacity: 0;
    transition: opacity 0.3s ease;
}

.service-image-card:hover .service-overlay {
    opacity: 1;
}

.service-image-card:hover img {
    transform: scale(1.1);
}

/* About Section with Images */
.about-section {
    padding: 100px 0;
    background: linear-gradient(45deg, rgba(255,255,255,1) 0%, rgba(248,249,255,0.5) 100%);
}

.about-visual {
    text-align: center;
}

.about-image-container {
    position: relative;
    display: inline-block;
    border-radius: 20px;
    overflow: hidden;
}

.about-main-image {
    width: 100%;
    height: 400px;
    object-fit: cover;
    transition: transform 0.3s ease;
}

.about-image-overlay {
    position: absolute;
    top: 20px;
    right: 20px;
    width: 80px;
    height: 80px;
    background: linear-gradient(135deg, ${colors.primary}, ${colors.secondary});
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    box-shadow: 0 10px 30px rgba(0,0,0,0.3);
}

.about-icon {
    font-size: 2rem;
    color: white;
}

.about-image-container:hover .about-main-image {
    transform: scale(1.05);
}

.stats-grid {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 30px;
    margin-top: 40px;
}

.stat-item {
    text-align: center;
    padding: 20px;
    background: white;
    border-radius: 20px;
    box-shadow: 0 10px 30px rgba(0,0,0,0.05);
}

.stat-number {
    color: ${colors.primary};
    font-size: 2.5rem;
}

/* Contact Section */
.contact-section {
    background: linear-gradient(135deg, ${colors.primary} 0%, ${colors.secondary} 100%);
    padding: 100px 0;
}

.contact-item i {
    color: rgba(255,255,255,0.9);
}

/* Footer */
.footer-section {
    background: linear-gradient(135deg, #2c3e50 0%, #34495e 100%);
}

/* Buttons */
.custom-btn {
    background: linear-gradient(135deg, ${colors.accent}, ${colors.secondary});
    border: none;
    border-radius: 50px;
    color: white;
    font-weight: 600;
    transition: all 0.3s ease;
    box-shadow: 0 8px 25px rgba(0,0,0,0.15);
}

.custom-btn:hover {
    transform: translateY(-3px);
    box-shadow: 0 15px 35px rgba(0,0,0,0.25);
    color: white;
}

.custom-btn-outline {
    border: 2px solid white;
    color: white;
    border-radius: 50px;
    font-weight: 600;
    transition: all 0.3s ease;
}

.custom-btn-outline:hover {
    background: white;
    color: ${colors.primary};
    transform: translateY(-3px);
}

/* Section Titles */
.section-title {
    color: ${colors.primary};
    font-weight: 900;
    letter-spacing: -1px;
    margin-bottom: 30px;
}

.section-divider {
    width: 100px;
    height: 4px;
    background: linear-gradient(135deg, ${colors.primary}, ${colors.secondary});
    border-radius: 2px;
    margin-bottom: 50px;
}

/* Animations */
@keyframes slideInUp {
    from { transform: translateY(50px); opacity: 0; }
    to { transform: translateY(0); opacity: 1; }
}

@keyframes float {
    0%, 100% { transform: translateY(0px); }
    50% { transform: translateY(-20px); }
}

/* Image Optimization and Responsive Design */
img {
    max-width: 100%;
    height: auto;
    transition: all 0.3s ease;
}

.lazy-load {
    opacity: 0;
    transition: opacity 0.3s ease;
}

.lazy-load.loaded {
    opacity: 1;
}

/* Responsive Images */
@media (max-width: 768px) {
    .hero-title { font-size: 2.5rem; }
    .section-title { font-size: 2rem; }
    .stats-grid { grid-template-columns: 1fr; gap: 20px; }
    .hero-buttons .btn { margin-bottom: 10px; width: 100%; }
    
    .about-main-image {
        height: 250px;
    }
    
    .service-image-card img {
        height: 150px;
    }
    
    .hero-bg-image {
        background-attachment: scroll;
    }
}

@media (max-width: 576px) {
    .about-image-overlay {
        width: 60px;
        height: 60px;
        top: 10px;
        right: 10px;
    }
    
    .about-icon {
        font-size: 1.5rem;
    }
}

/* Smooth Transitions */
* { transition: all 0.3s ease; }
    `;
  }

  extractCompanyData(): any {
    if (!this.uploadedData || this.uploadedData.length === 0) {
      return {
        companyName: 'Sample Company',
        aboutUs: 'About our company...',
        services: 'Our services...',
        contactInfo: 'Contact information...',
        email: 'info@company.com',
        phone: '+1-555-0123'
      };
    }

    const firstRow = this.uploadedData[0];
    
    // Try to find the relevant fields (case insensitive)
    const findField = (possibleNames: string[]) => {
      for (const name of possibleNames) {
        const key = Object.keys(firstRow).find(k => 
          k.toLowerCase().includes(name.toLowerCase())
        );
        if (key && firstRow[key]) {
          return firstRow[key];
        }
      }
      return '';
    };

    const companyName = findField(['company', 'business', 'name']) || 'Your Business';
    const aboutUs = findField(['about', 'description', 'overview']) || 'Welcome to our business';
    const services = findField(['service', 'product', 'offering']) || 'Our services';
    const contactInfo = findField(['contact', 'address', 'location']) || '';
    
    // Extract email and phone from contact info
    const emailMatch = contactInfo.match(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/);
    const phoneMatch = contactInfo.match(/[\+]?[1-9][\d\s\-\(\)]{8,15}/);
    
    return {
      companyName,
      aboutUs,
      services,
      contactInfo,
      email: emailMatch ? emailMatch[0] : 'info@company.com',
      phone: phoneMatch ? phoneMatch[0] : '+1-555-0123'
    };
  }

  calculatePagesCount(): number {
    // Calculate based on data structure
    return Math.ceil(this.uploadedData.length / 10) + 2; // Data pages + home + contact
  }

  // Actions
  openLiveWebsite() {
    if (this.generatedWebsite) {
      const blob = new Blob([this.generatedWebsite.fullHtml], { type: 'text/html' });
      const url = window.URL.createObjectURL(blob);
      window.open(url, '_blank', 'width=1200,height=800');
      setTimeout(() => window.URL.revokeObjectURL(url), 1000);
    }
  }

  editWebsite() {
    // Enable inline editing mode
    this.showInlineEditor = true;
    this.editableHtml = this.generatedWebsite?.fullHtml || '';
    console.log('Enabling inline editor for website');
  }

  downloadWebsite() {
    if (this.generatedWebsite) {
      const blob = new Blob([this.generatedWebsite.fullHtml], { type: 'text/html' });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `${this.generatedWebsite.title.toLowerCase().replace(/\s+/g, '-')}.html`;
      link.click();
      window.URL.revokeObjectURL(url);
    }
  }

  regenerateWebsite() {
    console.log('🔄 Regenerating with completely new design...');
    
    // Clear previous website
    this.generatedWebsite = null;
    this.showTemplateChoice = false;
    
    // Create a completely new design with randomized elements
    const randomTemplateType = this.getRandomTemplateType();
    const randomizedCustomTemplate = this.createRandomizedCustomTemplate(randomTemplateType);
    
    console.log(`✨ Creating new ${randomizedCustomTemplate.layout.style} design with ${randomizedCustomTemplate.colors.name} color scheme`);
    
    // Generate new website with different styling
    const newGeneratedHtml = this.generateHtmlFromCustomTemplate(randomizedCustomTemplate);
    const newPreviewHtml = this.generatePreviewFromCustomTemplate(randomizedCustomTemplate);
    
    // Create new GeneratedWebsite object with unique design
    this.generatedWebsite = {
      title: `${randomizedCustomTemplate.name}`,
      templateName: `${randomizedCustomTemplate.layout.style} - ${randomizedCustomTemplate.colors.name}`,
      pagesCount: this.calculatePagesCount(),
      createdAt: new Date(),
      previewHtml: newPreviewHtml,
      fullHtml: newGeneratedHtml,
      templateId: randomizedCustomTemplate.id
    };
    
    // Save to recent projects with new design
    this.saveToRecentProjects();
    
    console.log('🎉 New unique website design generated successfully!');
  }

  clearUpload() {
    this.uploadedData = [];
    this.uploadedFileName = '';
    this.uploadedFileSize = '';
    this.dataHeaders = [];
    this.templateSuggestions = [];
    this.generatedWebsite = null;
    this.showTemplateChoice = false;
  }

  // Sample Templates
  downloadSample(type: string) {
    const sampleData = this.generateSampleData(type);
    const ws = XLSX.utils.json_to_sheet(sampleData);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Data');
    XLSX.writeFile(wb, `${type}-sample-template.xlsx`);
  }

  generateSampleData(type: string): any[] {
    switch (type) {
      case 'business':
        return [
          { company_name: 'Tech Solutions Inc', service: 'IT Consulting', contact_email: 'info@techsolutions.com', phone: '+1-555-0123' },
          { company_name: 'Digital Marketing Pro', service: 'Marketing', contact_email: 'hello@digitalmarketing.com', phone: '+1-555-0124' }
        ];
      case 'ecommerce':
        return [
          { product_name: 'Wireless Headphones', price: 99.99, category: 'Electronics', stock_quantity: 50, sku: 'WH001' },
          { product_name: 'Bluetooth Speaker', price: 79.99, category: 'Electronics', stock_quantity: 30, sku: 'BS001' }
        ];
      case 'restaurant':
        return [
          { dish_name: 'Margherita Pizza', price: 12.99, category: 'Main Course', ingredients: 'Tomato, Mozzarella, Basil', description: 'Classic Italian pizza' },
          { dish_name: 'Caesar Salad', price: 8.99, category: 'Appetizer', ingredients: 'Lettuce, Parmesan, Croutons', description: 'Fresh and crispy' }
        ];
      case 'portfolio':
        return [
          { project_name: 'E-commerce Website', client: 'Fashion Store', completion_date: '2024-01-15', skills_used: 'React, Node.js', project_url: 'https://example.com' },
          { project_name: 'Mobile App Design', client: 'Startup Inc', completion_date: '2024-02-20', skills_used: 'UI/UX, Figma', project_url: 'https://example2.com' }
        ];
      default:
        return [];
    }
  }

  // Recent Projects Management
  loadRecentProjects() {
    // In a real app, this would load from a service/database
    this.recentProjects = [
      {
        id: '1',
        name: 'Online Store',
        templateName: 'E-commerce',
        templateColor: 'success',
        recordCount: 45,
        createdAt: new Date(Date.now() - 86400000) // 1 day ago
      },
      {
        id: '2',
        name: 'Restaurant Menu',
        templateName: 'Restaurant',
        templateColor: 'warning',
        recordCount: 23,
        createdAt: new Date(Date.now() - 172800000) // 2 days ago
      }
    ];
  }

  saveToRecentProjects() {
    if (this.generatedWebsite) {
      const project: RecentProject = {
        id: Date.now().toString(),
        name: this.generatedWebsite.title,
        templateName: this.generatedWebsite.templateName,
        templateColor: this.getTemplateColor(this.generatedWebsite.templateId),
        recordCount: this.uploadedData.length,
        createdAt: new Date()
      };
      
      this.recentProjects.unshift(project);
      if (this.recentProjects.length > 6) {
        this.recentProjects = this.recentProjects.slice(0, 6);
      }
    }
  }

  getTemplateColor(templateId: string): string {
    const template = this.allTemplates.find(t => t.id === templateId);
    return template?.color || 'primary';
  }

  openProject(project: RecentProject) {
    // Open the project
    console.log('Opening project:', project);
  }

  editProject(project: RecentProject) {
    // Navigate to edit mode
    this.router.navigate(['/templates']);
  }

  deleteProject(project: RecentProject) {
    const index = this.recentProjects.findIndex(p => p.id === project.id);
    if (index !== -1) {
      this.recentProjects.splice(index, 1);
    }
  }
}
