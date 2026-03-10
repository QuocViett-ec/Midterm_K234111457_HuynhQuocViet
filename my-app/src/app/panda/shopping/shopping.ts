import { Component, OnInit } from '@angular/core';
import { ProductApiService } from '../service/product-api';
import { CartService } from '../service/cart';
import { AuthService } from '../service/auth';
import { Product } from '../model/models';
import { Router } from '@angular/router';

@Component({
  selector: 'app-shopping',
  standalone: false,
  templateUrl: './shopping.html',
  styleUrl: './shopping.css',
})
export class Shopping implements OnInit {
  allProducts: Product[] = [];
  products: Product[] = [];
  minPrice: number = 0;
  maxPrice: number = 999999999;
  qtyMap: { [id: string]: number } = {};
  errorMsg = '';

  constructor(
    private productApi: ProductApiService,
    private cart: CartService,
    public auth: AuthService,
    private router: Router,
  ) {}

  ngOnInit(): void {
    // Subscribe to shared stream so any admin CRUD update reflects here live
    this.productApi.products$.subscribe((data) => {
      this.allProducts = data;
      this.products = data;
      data.forEach((p) => {
        if (p._id && !this.qtyMap[p._id]) this.qtyMap[p._id] = 1;
      });
    });
    // Trigger initial load (also refreshes the shared stream)
    this.productApi.getAll().subscribe({
      error: () => (this.errorMsg = 'Không thể tải sản phẩm!'),
    });
  }

  // Q8 - Search by price range
  search(): void {
    this.products = this.allProducts.filter(
      (p) => p.Price >= this.minPrice && p.Price <= (this.maxPrice || 999999999),
    );
  }

  resetSearch(): void {
    this.minPrice = 0;
    this.maxPrice = 0;
    this.products = [...this.allProducts];
  }

  // Q9 – Add to cart (must be logged in as customer)
  addToCart(product: Product): void {
    if (!this.auth.isLoggedIn()) {
      alert('Vui lòng đăng nhập để thêm vào giỏ hàng!');
      this.router.navigate(['/login']);
      return;
    }
    const qty = this.qtyMap[product._id!] || 1;
    this.cart.addToCart(product, qty);
    alert(`✅ Đã thêm "${product.ProductName}" × ${qty} vào giỏ!`);
  }
}
