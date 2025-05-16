import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class CategoriaService {

 // private apiUrl = 'http://localhost:5000/categorias';  <--- cambiar cuando se actualice https://lavado-backend.onrender.com/categorias
  private apiUrl = 'https://lavado-backend.onrender.com/categorias';
  constructor(private http: HttpClient) { }

  // Método para crear una categoría
  crearCategoria(nombre: string, tipos: string[]): Observable<any> {
    const nuevaCategoria = { nombre, tipos };
    return this.http.post<any>(this.apiUrl, nuevaCategoria);
  }

  // Método para obtener todas las categorías
  obtenerCategorias(): Observable<any[]> {
    return this.http.get<any[]>(this.apiUrl);
  }

  // Método para editar una categoría existente
  editarCategoria(id: string, nombre: string, tipos: string[]): Observable<any> {
    const categoriaActualizada = { nombre, tipos };
    return this.http.put<any>(`${this.apiUrl}/${id}`, categoriaActualizada);
  }

  // Método para eliminar una categoría
  eliminarCategoria(id: string): Observable<any> {
    return this.http.delete<any>(`${this.apiUrl}/${id}`);
  }
}
