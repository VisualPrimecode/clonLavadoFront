import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class ReservaService {

  private baseUrl = 'https://lavado-backend.onrender.com/reservas'; // Cambia esto si usas un dominio distinto

  constructor(private http: HttpClient) {}

  crearReserva(reservaData: any): Observable<any> {
    return this.http.post(`${this.baseUrl}/reservas`, reservaData);
  }
 // Obtener todas las reservas
 obtenerReservas(): Observable<any[]> {
  return this.http.get<any[]>(`${this.baseUrl}/reservas`);
}

// (Opcional) Obtener reservas por fecha
obtenerReservasPorFecha(fechaISO: string): Observable<any[]> {
  return this.http.get<any[]>(`${this.baseUrl}/reservas?fecha=${fechaISO}`);
}
  // Puedes agregar otros métodos aquí, por ejemplo:
  // obtenerReservas(), eliminarReserva(id), etc.
}
