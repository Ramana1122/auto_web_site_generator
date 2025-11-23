import { Component } from '@angular/core';

@Component({
  selector: 'app-topbar',
  templateUrl: './topbar.component.html',
  styleUrls: ['./topbar.component.scss']
})
export class TopbarComponent {
  q = '';
  
  createNew() { 
    alert('Create New Site (coming soon)'); 
  }
  
  toggleSidebar() {
    const sidebar = document.getElementById('sidebar-wrapper');
    if (sidebar) {
      sidebar.classList.toggle('show');
      
      // Add/remove backdrop
      const existingBackdrop = document.querySelector('.sidebar-backdrop');
      if (sidebar.classList.contains('show') && !existingBackdrop) {
        const backdrop = document.createElement('div');
        backdrop.className = 'sidebar-backdrop';
        backdrop.onclick = () => this.closeSidebar();
        document.body.appendChild(backdrop);
      } else if (existingBackdrop && !sidebar.classList.contains('show')) {
        existingBackdrop.remove();
      }
    }
  }
  
  closeSidebar() {
    const sidebar = document.getElementById('sidebar-wrapper');
    const backdrop = document.querySelector('.sidebar-backdrop');
    if (sidebar) {
      sidebar.classList.remove('show');
    }
    if (backdrop) {
      backdrop.remove();
    }
  }
}
