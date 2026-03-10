import { Component, OnInit } from '@angular/core';
import { OrderApiService } from '../service/order-api';
import { AuthService } from '../service/auth';
import { Router } from '@angular/router';

@Component({
  selector: 'app-vip-customers',
  standalone: false,
  templateUrl: './vip-customers.html',
  styleUrl: './vip-customers.css',
})
export class VipCustomers implements OnInit {
  vipList: any[] = [];
  topN: number = 5;
  errorMsg = '';

  constructor(private orderApi: OrderApiService, public auth: AuthService, private router: Router) {}

  ngOnInit(): void {
    if (!this.auth.isEmployee()) {
      alert('Chỉ nhân viên mới được xem danh sách VIP!');
      this.router.navigate(['/shopping']); return;
    }
    this.loadVip();
  }

  loadVip(): void {
    this.orderApi.getVipCustomers(this.topN).subscribe({
      next: (res) => (this.vipList = res),
      error: () => (this.errorMsg = 'Không thể tải danh sách VIP!'),
    });
  }
}
