import { Component, OnInit } from '@angular/core';
import { Template, TemplateService } from './template.service';

@Component({
  selector: 'app-templates',
  templateUrl: './templates.component.html',
  styleUrls: ['./templates.component.scss']
})
export class TemplatesComponent implements OnInit {
  selectedTemplate: Template | null = null;
  isEditorMode = false;
  isPreviewMode = false;
  templates: Template[] = [];
  
  constructor(private templateService: TemplateService) {}
  
  ngOnInit() {
    this.templates = this.templateService.getTemplates();
  }


  selectTemplate(template: Template) {
    this.selectedTemplate = template;
    this.isPreviewMode = true;
    this.isEditorMode = false;
  }

  editTemplate() {
    if (this.selectedTemplate) {
      this.isEditorMode = true;
      this.isPreviewMode = false;
    }
  }

  previewTemplate() {
    if (this.selectedTemplate) {
      this.isPreviewMode = true;
      this.isEditorMode = false;
    }
  }

  goBack() {
    this.selectedTemplate = null;
    this.isPreviewMode = false;
    this.isEditorMode = false;
  }

  updateTemplate() {
    if (this.selectedTemplate) {
      this.templateService.updateTemplate(this.selectedTemplate);
    }
  }

  generateWebsite() {
    if (this.selectedTemplate) {
      // Create a complete HTML file with the template
      const blob = this.templateService.createWebsiteFile(this.selectedTemplate);
      const url = window.URL.createObjectURL(blob);
      
      // Open in new window
      const newWindow = window.open(url, '_blank', 'width=1200,height=800');
      if (newWindow) {
        newWindow.document.title = `${this.selectedTemplate.name} Website`;
      }
      
      // Clean up
      setTimeout(() => window.URL.revokeObjectURL(url), 1000);
    }
  }

  downloadTemplate() {
    if (this.selectedTemplate) {
      // Update template before download
      this.updateTemplate();
      
      // Create complete HTML file download
      const blob = this.templateService.createWebsiteFile(this.selectedTemplate);
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `${this.selectedTemplate.name.toLowerCase()}-website.html`;
      link.click();
      window.URL.revokeObjectURL(url);
    }
  }
}
