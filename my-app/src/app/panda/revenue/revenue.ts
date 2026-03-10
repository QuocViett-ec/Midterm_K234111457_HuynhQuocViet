import { Component, OnInit } from '@angular/core';
import { OrderApiService } from '../service/order-api';
import { AuthService } from '../service/auth';
import { Router } from '@angular/router';

@Component({
  selector: 'app-revenue',
  standalone: false,
  templateUrl: './revenue.html',
  styleUrl: './revenue.css',
})
export class Revenue implements OnInit {
  data: any = null;
  byYearArray: { year: string; total: number }[] = [];
  errorMsg = '';

  constructor(private orderApi: OrderApiService, public auth: AuthService, private router: Router) {}

  ngOnInit(): void {
    if (!this.auth.isEmployee()) {
      alert('Chỉ nhân viên mới được xem thống kê doanh thu!');
      this.router.navigate(['/shopping']); return;
    }
    this.orderApi.getRevenue().subscribe({
      next: (res) => {
        this.data = res;
        this.byYearArray = Object.entries(res.byYear || {})
          .map(([year, total]) => ({ year, total: total as number }))
          .sort((a, b) => +b.year - +a.year);
      },
      error: () => (this.errorMsg = 'Không thể tải dữ liệu doanh thu!'),
    });
  }
}
