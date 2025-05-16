import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class EdificiosService {

   // private apiUrl = 'http://localhost:5000/api/edificios'; // <--- cambiar cuando se actualice https://lavado-backend.onrender.com/api/edificios
    private apiUrl = 'https://lavado-backend.onrender.com/api/edificios'; // Corregido aquí

   constructor(private http: HttpClient) {}

  getEdificios(): Observable<any> {
    return this.http.get<any>(this.apiUrl);
  }

  crearEdificio(edificio: { nombre: string; direccion: string; comuna: string }): Observable<any> {
    return this.http.post(`${this.apiUrl}/crear`, edificio);
  }

  eliminarEdificio(id: string): Observable<any> {
    return this.http.delete<any>(`${this.apiUrl}/${id}`);
  }

  actualizarEdificio(id: string, edificio: any) {
  return this.http.put(`${this.apiUrl}/${id}`, edificio);
}


  crearOActualizarHorario(id: string, data: {
    fecha: string;
    horariosDisponibles: { hora: string; disponible: boolean }[];
    estado: string;
  }): Observable<any> {
    return this.http.post<any>(`${this.apiUrl}/${id}/horarios`, data);  
  }

  getHorariosPorFecha(id: string, fecha: string): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/${id}/horarios/${fecha}`);
  }

  getTodosLosHorarios(id: string): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/${id}/horarios`);
  }

  eliminarHorarioPorFecha(id: string, fecha: string): Observable<any> {
    return this.http.delete<any>(`${this.apiUrl}/${id}/horarios/${fecha}`);
  }
}
