import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface Product {
  id: number;
  name: string;
  sku: string;
  category: string;
  price: number;
  stock_quantity: number;
  created_at: string;
}

export interface ProductResponse {
  totalProduct: number;
  totalPages: number;
  currentPage: number;
  products: Product[];
}

export interface CreateProductRequest {
  name: string;
  sku: string;
  category: string;
  price: number;
  stock_quantity: number;
}

@Injectable({ providedIn: 'root' })
export class ProductService {
  private baseUrl = 'http://localhost:3000';

  constructor(private http: HttpClient) {}

  listAllProducts(): Observable<ProductResponse> {
    return this.http.get<ProductResponse>(`${this.baseUrl}/listAllProducts`);
  }

  createProduct(payload: CreateProductRequest): Observable<Product> {
    return this.http.post<Product>(`${this.baseUrl}/create/product`, payload);
  }
}
