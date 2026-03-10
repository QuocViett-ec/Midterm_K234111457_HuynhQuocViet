import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable } from 'rxjs';
import { OrderDetail, Product } from '../model/models';

export interface CartItem {
  product: Product;
  quantity: number;
}

const CART_KEY = 'pandaCart';

@Injectable({ providedIn: 'root' })
export class CartService {
  private api = 'http://localhost:3000/api';
  private _items = new BehaviorSubject<CartItem[]>(this.loadFromStorage());
  items$ = this._items.asObservable();

  constructor(private http: HttpClient) {
    // Persist every change to localStorage
    this._items.subscribe((items) => {
      localStorage.setItem(CART_KEY, JSON.stringify(items));
    });
  }

  private loadFromStorage(): CartItem[] {
    try {
      const raw = localStorage.getItem(CART_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  }

  get items(): CartItem[] {
    return this._items.value;
  }

  addToCart(product: Product, quantity: number = 1): void {
    const current = [...this._items.value];
    const idx = current.findIndex((i) => i.product._id === product._id);
    if (idx >= 0) {
      current[idx] = { ...current[idx], quantity: current[idx].quantity + quantity };
    } else {
      current.push({ product, quantity });
    }
    this._items.next(current);
  }

  updateQuantity(productId: string, quantity: number): void {
    const updated = this._items.value
      .map((i) => (i.product._id === productId ? { ...i, quantity } : i))
      .filter((i) => i.quantity > 0);
    this._items.next(updated);
  }

  removeItem(productId: string): void {
    this._items.next(this._items.value.filter((i) => i.product._id !== productId));
  }

  clearCart(): void {
    this._items.next([]);
  }

  get totalAmount(): number {
    return this._items.value.reduce((s, i) => s + i.product.Price * i.quantity, 0);
  }

  get totalItems(): number {
    return this._items.value.reduce((s, i) => s + i.quantity, 0);
  }

  // Tạo đơn hàng lên server với Status = 'paid' (khách bấm Thanh Toán = đã trả tiền)
  checkout(customerId: string): Observable<any> {
    const items = this._items.value.map((i) => ({
      ProductId: i.product._id,
      Quantity: i.quantity,
      UnitPrice: i.product.Price,
    }));
    return this.http.post(`${this.api}/orders`, { CustomerId: customerId, items, Status: 'paid' });
  }

  // Lấy đơn hàng đã lưu
  getOrders(customerId: string): Observable<any[]> {
    return this.http.get<any[]>(`${this.api}/orders/customer/${customerId}`);
  }

  updateOrderStatus(orderId: string, status: string, total: number): Observable<any> {
    return this.http.put(`${this.api}/orders/${orderId}`, { Status: status, TotalAmount: total });
  }

  deleteOrderDetail(detailId: string): Observable<any> {
    return this.http.delete(`${this.api}/order-details/${detailId}`);
  }

  updateOrderDetail(detailId: string, quantity: number): Observable<any> {
    return this.http.put(`${this.api}/order-details/${detailId}`, { Quantity: quantity });
  }
}
