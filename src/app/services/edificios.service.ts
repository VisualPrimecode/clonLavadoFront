import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class EdificiosService {
  private apiUrl = 'https://lavado-backend.onrender.com/api/edificios';  // Reemplaza con la URL correcta

  constructor(private http: HttpClient) {}

  getEdificios(): Observable<any> {
    return this.http.get<any>(this.apiUrl);
  }
}

