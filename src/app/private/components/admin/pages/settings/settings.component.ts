import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { InputTextModule } from 'primeng/inputtext';
import { ToggleButtonModule } from 'primeng/togglebutton';
import { ButtonModule } from 'primeng/button';
import { FormsModule } from '@angular/forms';

@Component({
  standalone: true,
  selector: 'app-admin-settings',
  imports: [
    CommonModule,
    InputTextModule,
    ToggleButtonModule,
    ButtonModule,
    FormsModule
  ],
  templateUrl: './settings.component.html',
  styleUrls: ['./settings.component.scss']
})
export class AdminSettingsComponent {

  settings = {
    platformName: 'E-Assessment Platform',
    defaultDuration: 60,
    examsEnabled: true
  };

  saveSettings() {
    console.log('Settings saved', this.settings);
    // Later: call backend API
  }
}
