import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable, tap } from 'rxjs';
import { Product } from '../model/models';

@Injectable({ providedIn: 'root' })
export class ProductApiService {
  private api = 'http://localhost:3000/api';

  // Shared product list – shopping page subscribes to this
  private _products = new BehaviorSubject<Product[]>([]);
  products$ = this._products.asObservable();

  constructor(private http: HttpClient) {}

  /** Fetch products from server AND push into shared stream */
  getAll(): Observable<Product[]> {
    return this.http
      .get<Product[]>(`${this.api}/products`)
      .pipe(tap((data) => this._products.next(data)));
  }

  /** Call this after any CUD operation to refresh everywhere */
  refresh(): void {
    this.getAll().subscribe();
  }

  getById(id: string): Observable<Product> {
    return this.http.get<Product>(`${this.api}/products/${id}`);
  }
  create(p: Product): Observable<any> {
    return this.http.post(`${this.api}/products`, p);
  }
  update(id: string, p: Product): Observable<any> {
    return this.http.put(`${this.api}/products/${id}`, p);
  }
  delete(id: string): Observable<any> {
    return this.http.delete(`${this.api}/products/${id}`);
  }
  getCategories(): Observable<any[]> {
    return this.http.get<any[]>(`${this.api}/categories`);
  }
}
