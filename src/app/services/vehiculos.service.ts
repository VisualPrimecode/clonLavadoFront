import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class VehiculosService {
  private apiUrl = 'https://lavado-backend.onrender.com/vehiculos'; // <---- cambiar cuando se actualice https://lavado-backend.onrender.com/vehiculos   URL de tu backend

  constructor(private http: HttpClient) {}

  // Método para obtener la lista de vehículos
  getVehiculos(): Observable<any> {
    return this.http.get<any>(this.apiUrl);
  }

  crearVehiculo(data: {
    tipo: string;
    interior: boolean;
    'interior.exterior': boolean;
  }): Observable<any> {
    return this.http.post(`${this.apiUrl}/crear`, data);  // Aquí se usa /vehiculos/crear
  }
  eliminarVehiculo(id: string): Observable<any> {
    return this.http.delete(`${this.apiUrl}/${id}`);
  }

  
 

  
}
