import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { CreateProductRequest, ProductService } from '../services/product.service';

@Component({
  selector: 'app-create-product-dialog',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatDialogModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
  ],
  templateUrl: './create-product-dialog.html',
  styleUrl: './create-product-dialog.css',
})
export class CreateProductDialog {
  productForm: any;
  submitting = false;
  submitError = '';

  constructor(
    private fb: FormBuilder,
    private dialogRef: MatDialogRef<CreateProductDialog>,
    private productService: ProductService
  ) {
    this.productForm = this.fb.group({
      name: ['', Validators.required],
      sku: ['', Validators.required],
      category: ['', Validators.required],
      price: [0, [Validators.required, Validators.min(0.01)]],
      stock_quantity: [0, [Validators.required, Validators.min(0)]],
    });
  }

  close(): void {
    this.dialogRef.close();
  }

  submit(): void {
    if (this.productForm.invalid) {
      this.productForm.markAllAsTouched();
      return;
    }

    this.submitting = true;
    this.submitError = '';

    this.productService.createProduct(this.productForm.value as CreateProductRequest).subscribe(
      (product) => {
        this.dialogRef.close({ product, refresh: true });
      },
      (error) => {
        console.error('Create product failed', error);
        this.submitError = 'Failed to create product. Please try again.';
        this.submitting = false;
      }
    );
  }
}
