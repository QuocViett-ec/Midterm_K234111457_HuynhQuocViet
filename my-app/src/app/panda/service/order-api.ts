import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class OrderApiService {
  private api = 'http://localhost:3000/api';
  constructor(private http: HttpClient) {}

  getRevenue(): Observable<any> {
    return this.http.get<any>(`${this.api}/revenue`);
  }

  getVipCustomers(n: number = 5): Observable<any[]> {
    return this.http.get<any[]>(`${this.api}/customers/vip?n=${n}`);
  }
}
