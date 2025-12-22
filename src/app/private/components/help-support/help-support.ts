import { ChangeDetectionStrategy, Component } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-help-support',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './help-support.html',
  styleUrls: ['./help-support.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HelpSupportComponent {
  
}
