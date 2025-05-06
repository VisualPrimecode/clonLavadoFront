import { ApplicationConfig, provideZoneChangeDetection } from '@angular/core';
import { provideRouter } from '@angular/router';
import { provideHttpClient } from '@angular/common/http'; // ✅ Correcto
import { routes } from './app.routes';
import { NavbarComponent } from './components/navbar/navbar.component';


export const appConfig: ApplicationConfig = {
  providers: [
    provideZoneChangeDetection({ eventCoalescing: true }),
    NavbarComponent,
    provideRouter(routes),
    provideHttpClient(), // ✅ Así Angular puede inyectar HttpClient correctamente
  ],
};
