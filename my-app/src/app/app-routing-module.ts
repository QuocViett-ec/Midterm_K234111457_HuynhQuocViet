import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { About } from './about/about';
import { Shopping } from './panda/shopping/shopping';
import { CurrentCart } from './panda/current-cart/current-cart';
import { Revenue } from './panda/revenue/revenue';
import { VipCustomers } from './panda/vip-customers/vip-customers';
import { Login } from './login/login';
import { AdminProducts } from './panda/admin-products/admin-products';

const routes: Routes = [
  { path: '', redirectTo: '/shopping', pathMatch: 'full' },
  { path: 'shopping', component: Shopping },
  { path: 'cart', component: CurrentCart },
  { path: 'revenue', component: Revenue },
  { path: 'vip', component: VipCustomers },
  { path: 'admin/products', component: AdminProducts },
  { path: 'login', component: Login },
  { path: 'ABOUT', component: About },
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule],
})
export class AppRoutingModule {}
