import { Component, OnInit } from '@angular/core';
import { CartService, CartItem } from '../service/cart';
import { AuthService } from '../service/auth';
import { Router } from '@angular/router';

@Component({
  selector: 'app-current-cart',
  standalone: false,
  templateUrl: './current-cart.html',
  styleUrl: './current-cart.css',
})
export class CurrentCart implements OnInit {
  items: CartItem[] = [];
  total = 0;
  msg = '';
  checkoutDone = false;

  constructor(
    public cartSvc: CartService,
    public auth: AuthService,
    private router: Router
  ) {}

  ngOnInit(): void {
    if (!this.auth.isLoggedIn()) {
      alert('Vui lòng đăng nhập trước!');
      this.router.navigate(['/login']); return;
    }
    this.cartSvc.items$.subscribe(items => {
      this.items = items;
      this.total = this.cartSvc.totalAmount;
    });
  }

  changeQty(productId: string, qty: number): void {
    this.cartSvc.updateQuantity(productId, qty);
    this.total = this.cartSvc.totalAmount;
  }

  remove(productId: string): void {
    if (confirm('Xóa sản phẩm này khỏi giỏ?')) {
      this.cartSvc.removeItem(productId);
    }
  }

  // Q10 – Checkout (thanh toán)
  checkout(): void {
    if (this.items.length === 0) { this.msg = 'Giỏ hàng đang trống!'; return; }
    const customerId = this.auth.currentUser!._id;
    this.cartSvc.checkout(customerId).subscribe({
      next: () => {
        this.cartSvc.clearCart();
        this.checkoutDone = true;
        this.msg = '🎉 Thanh toán thành công! Cảm ơn bạn đã mua hàng.';
      },
      error: () => (this.msg = 'Thanh toán thất bại! Vui lòng thử lại.'),
    });
  }
}
