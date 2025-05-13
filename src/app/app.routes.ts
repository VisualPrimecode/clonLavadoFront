import { Routes } from '@angular/router';
import { InicioComponent } from './pages/inicio/inicio.component';
import { LoginComponent } from './pages/login/login.component';
import { AuthGuard } from './auth.guard';
import { AdminPanelComponent } from './pages/admin-panel/admin-panel.component';
import { EdificiosComponent } from './pages/edificios/edificios.component';
import { ReservasComponent } from './pages/reservas/reservas.component';
import { CategoriaComponent } from './pages/categoria/categoria.component';


export const routes: Routes = [
  { path: '', component: InicioComponent },
  { path: 'login', component: LoginComponent },
  { path: 'admin-panel', component: AdminPanelComponent, canActivate: [AuthGuard] },
  { path: 'edificios', component: EdificiosComponent, canActivate: [AuthGuard] },
   { path: 'reservas', component: ReservasComponent, canActivate: [AuthGuard] },
   { path: 'categoria', component: CategoriaComponent, canActivate: [AuthGuard] }
];



