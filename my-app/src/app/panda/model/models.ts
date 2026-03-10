// Angular models for Panda Store

export interface Category {
  _id?: string;
  CategoryName: string;
  Description: string;
}

export interface Product {
  _id?: string;
  ProductName: string;
  Price: number;
  Model: string;
  MadeBy: string;
  Image: string;
  CategoryId: string;
}

export interface Employee {
  _id?: string;
  Username: string;
  Password: string;
  FullName: string;
  Role: string;
}

export interface Customer {
  _id?: string;
  Username: string;
  Password: string;
  FullName: string;
  Email: string;
  Phone: string;
}

export interface Order {
  _id?: string;
  CustomerId: string;
  Status: 'pending' | 'paid';
  CreatedAt: Date;
  TotalAmount: number;
  details?: OrderDetail[];
}

export interface OrderDetail {
  _id?: string;
  OrderId: string;
  ProductId: string;
  Quantity: number;
  UnitPrice: number;
  product?: Product;
}

export interface LoggedUser {
  _id: string;
  FullName: string;
  Username: string;
  role: 'employee' | 'customer';
}
