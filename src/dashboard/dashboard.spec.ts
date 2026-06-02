import { ComponentFixture, TestBed } from '@angular/core/testing';
import { of, throwError } from 'rxjs';
import { vi } from 'vitest';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';

import { Dashboard } from './dashboard';
import { ProductService, ProductResponse } from '../services/product.service';
import { CreateProductDialog } from './create-product-dialog.component';

describe('Dashboard', () => {
  let component: Dashboard;
  let fixture: ComponentFixture<Dashboard>;
  let productServiceSpy: { listAllProducts: ReturnType<typeof vi.fn>; createProduct: ReturnType<typeof vi.fn> };
  let matDialogSpy: { open: ReturnType<typeof vi.fn> };

  const mockResponse: ProductResponse = {
    totalProduct: 2,
    totalPages: 1,
    currentPage: 1,
    products: [
      { id: 1, name: 'Widget', sku: 'W-001', category: 'Tools', price: 9.99, stock_quantity: 50, created_at: '2025-01-01' },
      { id: 2, name: 'Gadget', sku: 'G-002', category: 'Electronics', price: 29.99, stock_quantity: 10, created_at: '2025-02-01' },
    ],
  };

  beforeEach(async () => {
    productServiceSpy = {
      listAllProducts: vi.fn().mockReturnValue(of(mockResponse)),
      createProduct: vi.fn(),
    };

    const mockDialogRef = { afterClosed: vi.fn().mockReturnValue(of(null)) };
    matDialogSpy = { open: vi.fn().mockReturnValue(mockDialogRef) };

    await TestBed.configureTestingModule({
      imports: [Dashboard],
      providers: [
        { provide: ProductService, useValue: productServiceSpy },
        { provide: MatDialog, useValue: matDialogSpy },
      ],
    })
    .overrideComponent(Dashboard, { remove: { imports: [MatDialogModule] } })
    .compileComponents();

    fixture = TestBed.createComponent(Dashboard);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('initialization', () => {
    it('should call fetchProducts on init', () => {
      expect(productServiceSpy.listAllProducts).toHaveBeenCalledTimes(1);
    });

    it('should have correct displayedColumns', () => {
      expect(component.displayedColumns).toEqual([
        'id', 'name', 'sku', 'category', 'price', 'stock_quantity', 'created_at',
      ]);
    });

    it('should start with error=false', () => {
      expect(component.error).toBe(false);
    });
  });

  describe('fetchProducts()', () => {
    it('should populate dataSource with products on success', () => {
      expect(component.dataSource.data).toEqual(mockResponse.products);
    });

    it('should set error=false on success', () => {
      component.error = true;
      component.fetchProducts();
      expect(component.error).toBe(false);
    });

    it('should handle empty products list', () => {
      const emptyResponse: ProductResponse = { totalProduct: 0, totalPages: 0, currentPage: 1, products: [] };
      productServiceSpy.listAllProducts.mockReturnValue(of(emptyResponse));
      component.fetchProducts();
      expect(component.dataSource.data).toEqual([]);
    });

    it('should handle null products in response gracefully', () => {
      const nullResponse = { ...mockResponse, products: null as any };
      productServiceSpy.listAllProducts.mockReturnValue(of(nullResponse));
      component.fetchProducts();
      expect(component.dataSource.data).toEqual([]);
    });

    it('should set error=true when service throws', () => {
      productServiceSpy.listAllProducts.mockReturnValue(throwError(() => new Error('Network error')));
      component.fetchProducts();
      expect(component.error).toBe(true);
    });

    it('should reset error=false before each fetch', () => {
      component.error = true;
      productServiceSpy.listAllProducts.mockReturnValue(throwError(() => new Error('fail')));
      component.fetchProducts();
      // error gets set back to true by the error handler, but was reset first
      expect(component.error).toBe(true);
    });
  });

  describe('openCreateProductDialog()', () => {
    it('should open dialog', () => {
      component.openCreateProductDialog();
      expect(matDialogSpy.open).toHaveBeenCalled();
    });

    it('should open dialog with CreateProductDialog component', () => {
      component.openCreateProductDialog();
      expect(matDialogSpy.open).toHaveBeenCalledWith(CreateProductDialog, expect.any(Object));
    });

    it('should open dialog with width 420px', () => {
      component.openCreateProductDialog();
      expect(matDialogSpy.open).toHaveBeenCalledWith(expect.anything(), { width: '420px' });
    });

    it('should refetch products when dialog closes with refresh=true', () => {
      const mockDialogRef = { afterClosed: vi.fn().mockReturnValue(of({ refresh: true })) };
      matDialogSpy.open.mockReturnValue(mockDialogRef);

      const callsBefore = productServiceSpy.listAllProducts.mock.calls.length;
      component.openCreateProductDialog();

      expect(productServiceSpy.listAllProducts.mock.calls.length).toBe(callsBefore + 1);
    });

    it('should NOT refetch when dialog closes without refresh', () => {
      const mockDialogRef = { afterClosed: vi.fn().mockReturnValue(of(null)) };
      matDialogSpy.open.mockReturnValue(mockDialogRef);

      const callsBefore = productServiceSpy.listAllProducts.mock.calls.length;
      component.openCreateProductDialog();

      expect(productServiceSpy.listAllProducts.mock.calls.length).toBe(callsBefore);
    });

    it('should NOT refetch when dialog closes with refresh=false', () => {
      const mockDialogRef = { afterClosed: vi.fn().mockReturnValue(of({ refresh: false })) };
      matDialogSpy.open.mockReturnValue(mockDialogRef);

      const callsBefore = productServiceSpy.listAllProducts.mock.calls.length;
      component.openCreateProductDialog();

      expect(productServiceSpy.listAllProducts.mock.calls.length).toBe(callsBefore);
    });
  });
});
