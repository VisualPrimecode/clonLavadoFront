import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class EdificiosService {
  private apiUrl = 'http://localhost:5000/api/edificios';  // // <--- cambiar cuando se actualice https://lavado-backend.onrender.com/api/edificios

  constructor(private http: HttpClient) {}

  getEdificios(): Observable<any> {
    return this.http.get<any>(this.apiUrl);
  }
}

