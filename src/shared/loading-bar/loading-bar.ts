import { Component, inject } from '@angular/core';
import { ProgressBarModule } from '@openng/optimus-ui/progressbar';
import { LoadingService } from '../../core/services/loading-service';

@Component({
  imports: [ProgressBarModule],
  selector: 'app-loading-bar',
  styleUrl: './loading-bar.css',
  templateUrl: './loading-bar.html',
})
export class LoadingBar {
  protected loadingService = inject(LoadingService);
}
