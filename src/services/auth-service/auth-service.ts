import {inject, Service} from '@angular/core';
import {HttpClient} from '@angular/common/http';
import {environment} from '../../environment/environment';
import {ApiResponse} from '../../entities/ApiResponse';
import {Observable, tap} from 'rxjs';

@Service()
export class AuthService {
  private apiUrl: string = `${environment.apiUrl}/auth`;
  private http = inject(HttpClient);

  login(data: { email: string; password: string }): Observable<ApiResponse<any>> {
    return this.http.post<any>(`${this.apiUrl}/login`, data).pipe(
      tap(response => {
        if (response.success && response.data?.token) {
          localStorage.setItem('token', response.data.token);
        }
      })
    );
  }

  register(data: any): Observable<any> {
    return this.http.post<any>(`${this.apiUrl}/register`, data);
  }

  isLogIn(): boolean {
    return this.getToken() !== null;
  }

  logout(): void {
    localStorage.removeItem('token');
  }

  getUserId(): number | null {
    const token = this.getToken();

    if (!token) return null;

    try {
      const payload = JSON.parse(atob(token.split('.')[1]));

      console.log('JWT Payload:', payload);

      return payload.userId != null
        ? Number(payload.userId)
        : null;

    } catch (error) {
      console.error('Error decoding token:', error);
      return null;
    }
  }

  getToken(): string | null {
    return localStorage.getItem('token');
  }

  getUserRole(): string | null {
    return localStorage.getItem('role');
  }

  isAuthenticated(): boolean {
    return !!this.getToken();
  }

  isUser(): boolean {
    return this.getRole() === 'USER';
  }

  isAdmin(): boolean {
    return this.getRole() === 'ADMIN';
  }

  getRole(): string | null {
    const token = this.getToken();

    if (!token) return null;

    try {
      const payload = JSON.parse(atob(token.split('.')[1]));
      return payload.role ?? null;
    } catch {
      return null;
    }
  }

  signUpWithGoogle(): void {
    window.location.href = 'http://localhost:8090/oauth2/authorization/google';
  }

  signUpWithFacebook(): void {
    window.location.href = 'http://localhost:8090/oauth2/authorization/facebook';
  }
}
