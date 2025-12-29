import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';

import { Button } from 'primeng/button';
import { ToggleSwitch } from 'primeng/toggleswitch';
import { InputNumber } from 'primeng/inputnumber';
import { RadioButton } from 'primeng/radiobutton';
import { Card } from 'primeng/card';

@Component({
  selector: 'app-exam-settings',
  imports: [
    FormsModule,
    Button,
    ToggleSwitch,
    InputNumber,
    RadioButton,
    Card
  ],
  templateUrl: './exam-settings.component.html',
  styleUrl: './exam-settings.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class ExamSettingsComponent {

  shuffleQuestions = signal(false);
  shuffleOptions = signal(false);

  duration = signal(60);
  negativeMarking = signal(false);

  resultMode = signal<'immediate' | 'manual'>('manual');

  saveAndContinue(): void {
    console.log({
      shuffleQuestions: this.shuffleQuestions(),
      shuffleOptions: this.shuffleOptions(),
      duration: this.duration(),
      negativeMarking: this.negativeMarking(),
      resultMode: this.resultMode()
    });
  }
}