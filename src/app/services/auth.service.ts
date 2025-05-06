import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private authToken = new BehaviorSubject<string | null>(localStorage.getItem('authToken'));

  constructor(private http: HttpClient) {}

  // Llamada de login que devuelve un observable
  login(username: string, password: string): Observable<{ token: string }> {
    return this.http.post<{ token: string }>('http://localhost:5000/login', { username, password });
  }

  // Método para establecer el token y notificar a los observadores
  setToken(token: string) {
    localStorage.setItem('authToken', token);
    this.authToken.next(token);
  }

  // Método para eliminar el token (logout)
  logout() {
    localStorage.removeItem('authToken');
    this.authToken.next(null);
  }

  // Observable para saber si el usuario está autenticado
  getAuthToken() {
    return this.authToken.asObservable();
  }

  // Estado actual de autenticación (booleano)
  isAuthenticated(): boolean {
    return !!localStorage.getItem('authToken');
  }
}
