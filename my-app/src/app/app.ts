import { Component, OnInit, OnDestroy } from '@angular/core';
import { Router } from '@angular/router';
import { Subscription } from 'rxjs';
import { AuthService } from './panda/service/auth';
import { CartService } from './panda/service/cart';
import { LoggedUser } from './panda/model/models';

@Component({
  selector: 'app-root',
  standalone: false,
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App implements OnInit, OnDestroy {
  currentUser: LoggedUser | null = null;
  cartCount: number = 0;
  private subs: Subscription[] = [];

  constructor(
    public auth: AuthService,
    private cart: CartService,
    private router: Router,
  ) {}

  ngOnInit(): void {
    this.subs.push(
      this.auth.user$.subscribe((u: LoggedUser | null) => (this.currentUser = u)),
      this.cart.items$.subscribe(() => (this.cartCount = this.cart.totalItems)),
    );
  }

  logout(): void {
    this.auth.logout();
    this.cart.clearCart();
    this.router.navigate(['/shopping']);
  }

  ngOnDestroy(): void {
    this.subs.forEach((s) => s.unsubscribe());
  }
}
