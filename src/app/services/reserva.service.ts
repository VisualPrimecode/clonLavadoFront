import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class ReservaService {

  private baseUrl = 'https://lavado-backend.onrender.com/reservas'; // URL base correcta

  constructor(private http: HttpClient) {}

  // Crear una nueva reserva
  crearReserva(reservaData: any): Observable<any> {
    return this.http.post(this.baseUrl, reservaData);
  }

  // Obtener todas las reservas
  obtenerReservas(): Observable<any[]> {
    return this.http.get<any[]>(this.baseUrl);
  }

  // Obtener reservas por fecha (opcional)
  obtenerReservasPorFecha(fechaISO: string): Observable<any[]> {
    return this.http.get<any[]>(`${this.baseUrl}?fecha=${fechaISO}`);
  }

  // Puedes agregar aquí métodos adicionales como eliminar, actualizar, etc.
}
