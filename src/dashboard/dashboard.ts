import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { ProductService, Product } from '../services/product.service';
import { MatDividerModule } from '@angular/material/divider';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { CreateProductDialog } from './create-product-dialog.component';

@Component({
  selector: 'app-dashboard',
  imports: [
    CommonModule,
    MatTableModule,
    MatButtonModule,
    MatDividerModule,
    MatIconModule,
    MatDialogModule,
  ],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.css',
})
export class Dashboard implements OnInit {
  products: Product[] = [];
  displayedColumns = ['id', 'name', 'sku', 'category', 'price', 'stock_quantity', 'created_at'];
  error = false;
   dataSource = new MatTableDataSource<Product>([]);

  constructor(private productService: ProductService, private dialog: MatDialog) {}

  ngOnInit(): void {
    this.fetchProducts();
  }

  fetchProducts(): void {
    this.error = false;

    this.productService.listAllProducts().subscribe({
  next: (res) => {
    console.log('Products response:', res);
    this.dataSource.data = [...(res.products || [])];
  },
  error: (err) => {
    console.error('Failed to load products', err);
    this.error = true;
  }
});
  }

  openCreateProductDialog(): void {
    const dialogRef = this.dialog.open(CreateProductDialog, {
      width: '420px',
    });

    dialogRef.afterClosed().subscribe((result) => {
      if (result?.refresh) {
        this.fetchProducts();
      }
    });
  }
}
