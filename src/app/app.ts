import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { Header } from '@core/components/header/header';
import { ToastModule } from 'primeng/toast';
import { MessageService } from 'primeng/api';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, Header,ToastModule],
  templateUrl: './app.html',
  styleUrl: './app.scss',
  providers: [MessageService],
})
export class AppComponent {
  title = 'e-assessment-fe';
}
