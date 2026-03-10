import { NgModule, provideBrowserGlobalErrorListeners } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { provideHttpClient } from '@angular/common/http';

import { AppRoutingModule } from './app-routing-module';
import { App } from './app';
import { About } from './about/about';

// Panda Store Components
import { Shopping } from './panda/shopping/shopping';
import { CurrentCart } from './panda/current-cart/current-cart';
import { Revenue } from './panda/revenue/revenue';
import { VipCustomers } from './panda/vip-customers/vip-customers';
import { StudentInfo } from './student-info/student-info';
import { Login } from './login/login';
import { AdminProducts } from './panda/admin-products/admin-products';

@NgModule({
  declarations: [
    App,
    About,
    Shopping,
    CurrentCart,
    Revenue,
    VipCustomers,
    StudentInfo,
    Login,
    AdminProducts,
  ],
  imports: [BrowserModule, CommonModule, AppRoutingModule, FormsModule],
  providers: [provideBrowserGlobalErrorListeners(), provideHttpClient()],
  bootstrap: [App],
})
export class AppModule {}
