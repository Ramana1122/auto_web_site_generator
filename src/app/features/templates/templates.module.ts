import { NgModule } from '@angular/core';
import { RouterModule } from '@angular/router';
import { SharedModule } from '../../shared/shared.module';
import { TemplatesComponent } from './templates.component';

@NgModule({
  declarations: [TemplatesComponent],
  imports: [
    SharedModule,
    RouterModule.forChild([
      { path: '', component: TemplatesComponent }
    ])
  ]
})
export class TemplatesModule {}
