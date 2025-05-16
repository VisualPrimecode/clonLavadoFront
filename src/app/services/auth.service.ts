import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable } from 'rxjs';
import { environment } from '../environments/environments.prod';


@Injectable({
  providedIn: 'root'
})
export class AuthService {
  //private apiUrl =  ` http://localhost:5000/login`;
  private apiUrl = 'https://lavado-backend.onrender.com/login'; // Corregido aquí
   // <--- cambiar cuando se actualice private apiUrl =  `${environment.apiUrl}/login`;
  private authToken = new BehaviorSubject<string | null>(localStorage.getItem('authToken'));

  constructor(private http: HttpClient) {}

  login(username: string, password: string): Observable<{ token: string }> {
    return this.http.post<{ token: string }>(this.apiUrl, { username, password });
  }

  setToken(token: string) {
    localStorage.setItem('authToken', token);
    this.authToken.next(token);
  }

  logout() {
    localStorage.removeItem('authToken');
    this.authToken.next(null);
  }

  getAuthToken() {
    return this.authToken.asObservable();
  }

  isAuthenticated(): boolean {
    return !!localStorage.getItem('authToken');
  }
}
