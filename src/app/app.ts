import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { Header } from '@core/components/header/header';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, Header],
  templateUrl: './app.html',
  styleUrl: './app.scss'
})
export class AppComponent {
  title = 'e-assessment-fe';
}
