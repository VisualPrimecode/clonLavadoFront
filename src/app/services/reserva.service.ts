import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class ReservaService {
  private apiUrl = 'https://lavado-backend.onrender.com/reservas'; // URL de tu backend

  constructor(private http: HttpClient) {}

  guardarReserva(reserva: any): Observable<any> {
    return this.http.post(this.apiUrl, reserva);
  }

  
}
