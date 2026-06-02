import { ComponentFixture, TestBed } from '@angular/core/testing';
import { of, throwError } from 'rxjs';
import { vi } from 'vitest';
import { MatDialogRef } from '@angular/material/dialog';

import { CreateProductDialog } from './create-product-dialog.component';
import { ProductService, Product } from '../services/product.service';

describe('CreateProductDialog', () => {
  let component: CreateProductDialog;
  let fixture: ComponentFixture<CreateProductDialog>;
  let productServiceSpy: { createProduct: ReturnType<typeof vi.fn> };
  let dialogRefSpy: { close: ReturnType<typeof vi.fn> };

  const validPayload = { name: 'Widget', sku: 'W-001', category: 'Tools', price: 9.99, stock_quantity: 50 };
  const mockProduct: Product = { id: 1, created_at: '2025-01-01', ...validPayload };

  beforeEach(async () => {
    productServiceSpy = { createProduct: vi.fn().mockReturnValue(of(mockProduct)) };
    dialogRefSpy = { close: vi.fn() };

    await TestBed.configureTestingModule({
      imports: [CreateProductDialog],
      providers: [
        { provide: ProductService, useValue: productServiceSpy },
        { provide: MatDialogRef, useValue: dialogRefSpy },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(CreateProductDialog);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('form initialization', () => {
    it('should initialize with empty string fields', () => {
      expect(component.productForm.get('name')?.value).toBe('');
      expect(component.productForm.get('sku')?.value).toBe('');
      expect(component.productForm.get('category')?.value).toBe('');
    });

    it('should initialize price and stock_quantity to 0', () => {
      expect(component.productForm.get('price')?.value).toBe(0);
      expect(component.productForm.get('stock_quantity')?.value).toBe(0);
    });

    it('should be invalid on initialization', () => {
      expect(component.productForm.invalid).toBe(true);
    });

    it('should start with submitting=false', () => {
      expect(component.submitting).toBe(false);
    });

    it('should start with empty submitError', () => {
      expect(component.submitError).toBe('');
    });
  });

  describe('form validation', () => {
    it('should require name', () => {
      component.productForm.get('name')?.setValue('');
      expect(component.productForm.get('name')?.errors?.['required']).toBeTruthy();
    });

    it('should require sku', () => {
      component.productForm.get('sku')?.setValue('');
      expect(component.productForm.get('sku')?.errors?.['required']).toBeTruthy();
    });

    it('should require category', () => {
      component.productForm.get('category')?.setValue('');
      expect(component.productForm.get('category')?.errors?.['required']).toBeTruthy();
    });

    it('should reject price of 0', () => {
      component.productForm.get('price')?.setValue(0);
      expect(component.productForm.get('price')?.errors?.['min']).toBeTruthy();
    });

    it('should reject negative price', () => {
      component.productForm.get('price')?.setValue(-1);
      expect(component.productForm.get('price')?.errors?.['min']).toBeTruthy();
    });

    it('should accept price of 0.01', () => {
      component.productForm.get('price')?.setValue(0.01);
      expect(component.productForm.get('price')?.errors).toBeNull();
    });

    it('should reject negative stock_quantity', () => {
      component.productForm.get('stock_quantity')?.setValue(-1);
      expect(component.productForm.get('stock_quantity')?.errors?.['min']).toBeTruthy();
    });

    it('should accept stock_quantity of 0', () => {
      component.productForm.get('stock_quantity')?.setValue(0);
      expect(component.productForm.get('stock_quantity')?.errors).toBeNull();
    });

    it('should be valid when all fields are correctly filled', () => {
      component.productForm.setValue(validPayload);
      expect(component.productForm.valid).toBe(true);
    });
  });

  describe('close()', () => {
    it('should close the dialog', () => {
      component.close();
      expect(dialogRefSpy.close).toHaveBeenCalled();
    });

    it('should close without passing a result', () => {
      component.close();
      expect(dialogRefSpy.close).toHaveBeenCalledWith();
    });
  });

  describe('submit()', () => {
    it('should mark all fields as touched when form is invalid', () => {
      const spy = vi.spyOn(component.productForm, 'markAllAsTouched');
      component.submit();
      expect(spy).toHaveBeenCalled();
    });

    it('should not call createProduct when form is invalid', () => {
      component.submit();
      expect(productServiceSpy.createProduct).not.toHaveBeenCalled();
    });

    it('should not close dialog when form is invalid', () => {
      component.submit();
      expect(dialogRefSpy.close).not.toHaveBeenCalled();
    });

    it('should call createProduct with form values on valid submit', () => {
      component.productForm.setValue(validPayload);
      component.submit();
      expect(productServiceSpy.createProduct).toHaveBeenCalledWith(validPayload);
    });

    it('should close dialog with product and refresh=true on success', () => {
      component.productForm.setValue(validPayload);
      component.submit();
      expect(dialogRefSpy.close).toHaveBeenCalledWith({ product: mockProduct, refresh: true });
    });

    it('should set submitting=true before the request is made', () => {
      component.productForm.setValue(validPayload);
      let submittingDuringCall = false;
      productServiceSpy.createProduct.mockImplementation(() => {
        submittingDuringCall = component.submitting;
        return of(mockProduct);
      });
      component.submit();
      expect(submittingDuringCall).toBe(true);
    });

    it('should set submitError message on failure', () => {
      productServiceSpy.createProduct.mockReturnValue(throwError(() => new Error('Server error')));
      component.productForm.setValue(validPayload);
      component.submit();
      expect(component.submitError).toBe('Failed to create product. Please try again.');
    });

    it('should reset submitting=false on failure', () => {
      productServiceSpy.createProduct.mockReturnValue(throwError(() => new Error('Server error')));
      component.productForm.setValue(validPayload);
      component.submit();
      expect(component.submitting).toBe(false);
    });

    it('should clear submitError before a new submit attempt', () => {
      component.submitError = 'Previous error';
      component.productForm.setValue(validPayload);
      component.submit();
      expect(component.submitError).toBe('');
    });
  });
});
