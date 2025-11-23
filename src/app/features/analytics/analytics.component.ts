import { Component } from '@angular/core';

@Component({
  selector: 'app-analytics',
  templateUrl: './analytics.component.html',
  styleUrls: ['./analytics.component.scss']
})
export class AnalyticsComponent {
  // Mock data for demonstration
  totalSites = 12;
  activeSites = 10;
  totalViews = 12845;
  totalUploads = 48;
  
  // Chart data (mock)
  chartData = {
    labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
    data: [120, 190, 300, 500, 200, 300]
  };
}