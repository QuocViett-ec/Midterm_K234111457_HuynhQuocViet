import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../panda/service/auth';

@Component({
  selector: 'app-login',
  standalone: false,
  templateUrl: './login.html',
  styleUrl: './login.css',
})
export class Login implements OnInit {
  username = '';
  password = '';
  errorMsg = '';

  constructor(private auth: AuthService, private router: Router) {}

  ngOnInit(): void {
    if (this.auth.isLoggedIn()) this.router.navigate(['/shopping']);
  }

  onLogin(): void {
    if (!this.username || !this.password) {
      this.errorMsg = 'Vui lòng nhập đầy đủ thông tin!'; return;
    }
    this.auth.login(this.username, this.password).subscribe({
      next: (res: any) => {
        this.auth.setUser(res.user);
        this.router.navigate(['/shopping']);
      },
      error: () => this.errorMsg = 'Sai tên đăng nhập hoặc mật khẩu!',
    });
  }
}
