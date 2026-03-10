import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable } from 'rxjs';
import { LoggedUser } from '../model/models';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private api = 'http://localhost:3000/api';
  private _user = new BehaviorSubject<LoggedUser | null>(null);
  user$ = this._user.asObservable();

  constructor(private http: HttpClient) {
    // Restore from localStorage
    const saved = localStorage.getItem('pandaUser');
    if (saved) this._user.next(JSON.parse(saved));
  }

  login(username: string, password: string): Observable<any> {
    return this.http.post<any>(`${this.api}/login`, { username, password });
  }

  setUser(user: LoggedUser): void {
    this._user.next(user);
    localStorage.setItem('pandaUser', JSON.stringify(user));
  }

  logout(): void {
    this._user.next(null);
    localStorage.removeItem('pandaUser');
  }

  get currentUser(): LoggedUser | null {
    return this._user.value;
  }

  isLoggedIn(): boolean {
    return this._user.value !== null;
  }

  isEmployee(): boolean {
    return this._user.value?.role === 'employee';
  }

  isCustomer(): boolean {
    return this._user.value?.role === 'customer';
  }
}
