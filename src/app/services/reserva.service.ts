import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class ReservaService {

  //private baseUrl = ' http://localhost:5000/reservas';  <--- cambiar cuando se actualice https://lavado-backend.onrender.com/reservas
  private baseUrl = 'https://lavado-backend.onrender.com/reservas'; // Corregido aquí


  constructor(private http: HttpClient) {}

  // Crear una nueva reserva
  crearReserva(reservaData: any): Observable<any> {
    return this.http.post(this.baseUrl, reservaData);
  }

 
  
   getReservas(): Observable<any[]> {
    return this.http.get<any[]>(this.baseUrl);
  }
  
  // Eliminar una reserva por ID
eliminarReserva(id: string): Observable<any> {
  return this.http.delete(`${this.baseUrl}/${id}`);
}

  // Puedes agregar aquí métodos adicionales como eliminar, actualizar, etc.
}
