import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class ReservaService {

  private baseUrl = 'https://lavado-backend.onrender.com/reservas'; // <--- cambiar cuando se actualice https://lavado-backend.onrender.com/reservas

  constructor(private http: HttpClient) {}

  // Crear una nueva reserva
  crearReserva(reservaData: any): Observable<any> {
    return this.http.post(this.baseUrl, reservaData);
  }

 
  obtenerHorariosDisponibles(fecha: string, edificioId: string) {
    const params = new HttpParams()
      .set('fecha', fecha)
      .set('edificioId', edificioId);

    return this.http.get<{ disponibles: string[] }>(`${this.baseUrl}/horarios-disponibles`, { params });
  }
  
   getReservas(): Observable<any[]> {
    return this.http.get<any[]>(this.baseUrl);
  }
  

  // Puedes agregar aquí métodos adicionales como eliminar, actualizar, etc.
}
