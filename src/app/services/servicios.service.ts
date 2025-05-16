import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class ServiciosService {

  //private apiUrl = ' http://localhost:5000';   // <--- cambiar cuando se actualice https://lavado-backend.onrender.com
  private apiUrl = 'https://lavado-backend.onrender.com'; // Corregido aquí

  // // mas abajo hay un services de categoria por abajo de auth.guard y arriba de assets.

  constructor(private http: HttpClient) { }

  // Obtener las categorías
  getCategorias(): Observable<any> {
    return this.http.get(`${this.apiUrl}/categorias`);
  }

  // Crear un servicio
  crearServicio(servicio: any): Observable<any> {
    return this.http.post(`${this.apiUrl}/servicios`, servicio);
  }

 obtenerServicios() {
    return this.http.get<any[]>(`${this.apiUrl}/servicios`);
}

  eliminarServicio(id: string) {
    return this.http.delete(`${this.apiUrl}/servicios/${id}`);
}

  editarServicio(id: string, servicio: any): Observable<any> {
    return this.http.put(`${this.apiUrl}/servicios/${id}`, servicio);
}

}
