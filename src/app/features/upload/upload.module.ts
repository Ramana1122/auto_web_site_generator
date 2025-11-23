import { NgModule } from '@angular/core';
import { RouterModule } from '@angular/router';
import { SharedModule } from '../../shared/shared.module';
import { UploadComponent } from './upload.component';

@NgModule({
  declarations: [UploadComponent],
  imports: [
    SharedModule,
    RouterModule.forChild([
      { path: '', component: UploadComponent }
    ])
  ]
})
export class UploadModule {}
