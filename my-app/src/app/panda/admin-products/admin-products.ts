import { Component, OnInit } from '@angular/core';
import { ProductApiService } from '../service/product-api';
import { AuthService } from '../service/auth';
import { Product } from '../model/models';
import { Router } from '@angular/router';

@Component({
  selector: 'app-admin-products',
  standalone: false,
  templateUrl: './admin-products.html',
  styleUrl: './admin-products.css',
})
export class AdminProducts implements OnInit {
  products: Product[] = [];
  categories: { _id: string; CategoryName: string }[] = [];
  msg = '';
  isError = false;

  showForm = false;
  isEditing = false;
  editingId: string | null = null;

  form: Product = this.emptyForm();

  constructor(
    private productApi: ProductApiService,
    public auth: AuthService,
    private router: Router,
  ) {}

  ngOnInit(): void {
    if (!this.auth.isEmployee()) {
      alert('Chỉ nhân viên mới được quản lý sản phẩm!');
      this.router.navigate(['/shopping']);
      return;
    }
    // Subscribe once – every refresh() call will push new data here
    this.productApi.products$.subscribe((data) => (this.products = data));
    this.productApi.refresh();
    this.productApi.getCategories().subscribe({
      next: (data) => (this.categories = data),
    });
  }

  imageOptions = [
    'assets/products/test.jpg',
    'assets/products/iPhone-15-Pro.jpg',
    'assets/products/Samsung-Galaxy-S24.jpg',
    'assets/products/MacBook-Air-M2.jpg',
    'assets/products/Dell-XPS-13.jpg',
    'assets/products/iPad-Air-M1.jpg',
    'assets/products/Apple-Watch-S9.jpg',
    'assets/products/AirPods-Pro 2.jpg',
  ];

  private emptyForm(): Product {
    return {
      ProductName: '',
      Price: 0,
      Model: '',
      MadeBy: '',
      Image: 'assets/products/test.jpg',
      CategoryId: '',
    };
  }

  loadProducts(): void {
    this.productApi.refresh();
  }

  openAdd(): void {
    this.form = this.emptyForm();
    this.isEditing = false;
    this.editingId = null;
    this.showForm = true;
    this.msg = '';
  }

  openEdit(p: Product): void {
    this.form = { ...p };
    this.isEditing = true;
    this.editingId = p._id!;
    // If the stored image isn't in the preset list, add it as an extra option
    if (this.form.Image && !this.imageOptions.includes(this.form.Image)) {
      this.imageOptions = [this.form.Image, ...this.imageOptions];
    }
    this.showForm = true;
    this.msg = '';
  }

  cancelForm(): void {
    this.showForm = false;
    this.msg = '';
  }

  submit(): void {
    if (!this.form.ProductName || !this.form.Price) {
      this.showMsg('Vui lòng điền tên và giá sản phẩm!', true);
      return;
    }
    if (this.isEditing && this.editingId) {
      this.productApi.update(this.editingId, this.form).subscribe({
        next: () => {
          this.showMsg('✅ Cập nhật sản phẩm thành công!', false);
          this.showForm = false;
          this.productApi.refresh(); // update shared stream → shopping page updates live
        },
        error: () => this.showMsg('Cập nhật thất bại!', true),
      });
    } else {
      this.productApi.create(this.form).subscribe({
        next: () => {
          this.showMsg('✅ Thêm sản phẩm thành công!', false);
          this.showForm = false;
          this.productApi.refresh(); // update shared stream → shopping page updates live
        },
        error: () => this.showMsg('Thêm sản phẩm thất bại!', true),
      });
    }
  }

  delete(p: Product): void {
    if (!p._id) {
      this.showMsg('Không tìm thấy ID sản phẩm!', true);
      return;
    }
    if (!confirm(`Xóa sản phẩm "${p.ProductName}"?`)) return;
    this.productApi.delete(p._id).subscribe({
      next: () => {
        this.showMsg('✅ Đã xóa sản phẩm!', false);
        this.productApi.refresh();
      },
      error: () => this.showMsg('Xóa thất bại!', true),
    });
  }

  getCategoryName(id: string): string {
    return this.categories.find((c) => c._id === id)?.CategoryName || id;
  }

  private showMsg(text: string, isError: boolean): void {
    this.msg = text;
    this.isError = isError;
  }
}
