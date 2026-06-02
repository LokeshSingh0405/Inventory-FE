import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { ProductService, Product, ProductResponse } from './product.service';

describe('ProductService', () => {
  let service: ProductService;
  let httpMock: HttpTestingController;

  const mockProduct: Product = {
    id: 1,
    name: 'Widget',
    sku: 'W-001',
    category: 'Tools',
    price: 9.99,
    stock_quantity: 50,
    created_at: '2025-01-01',
  };

  const mockResponse: ProductResponse = {
    totalProduct: 1,
    totalPages: 1,
    currentPage: 1,
    products: [mockProduct],
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [ProductService],
    });

    service = TestBed.inject(ProductService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  describe('listAllProducts()', () => {
    it('should make a GET request to /listAllProducts', () => {
      service.listAllProducts().subscribe();

      const req = httpMock.expectOne('http://localhost:3000/listAllProducts');
      expect(req.request.method).toBe('GET');
      req.flush(mockResponse);
    });

    it('should return the product list from the response', () => {
      service.listAllProducts().subscribe((res) => {
        expect(res).toEqual(mockResponse);
        expect(res.products.length).toBe(1);
        expect(res.products[0].name).toBe('Widget');
      });

      httpMock.expectOne('http://localhost:3000/listAllProducts').flush(mockResponse);
    });

    it('should return empty products array when there are no products', () => {
      const emptyResponse: ProductResponse = { totalProduct: 0, totalPages: 0, currentPage: 1, products: [] };

      service.listAllProducts().subscribe((res) => {
        expect(res.products).toEqual([]);
        expect(res.totalProduct).toBe(0);
      });

      httpMock.expectOne('http://localhost:3000/listAllProducts').flush(emptyResponse);
    });

    it('should propagate HTTP 500 errors', () => {
      service.listAllProducts().subscribe({
        next: () => { throw new Error('Should not reach here'); },
        error: (err) => expect(err.status).toBe(500),
      });

      httpMock
        .expectOne('http://localhost:3000/listAllProducts')
        .flush('Server error', { status: 500, statusText: 'Internal Server Error' });
    });

    it('should propagate HTTP 404 errors', () => {
      service.listAllProducts().subscribe({
        next: () => { throw new Error('Should not reach here'); },
        error: (err) => expect(err.status).toBe(404),
      });

      httpMock
        .expectOne('http://localhost:3000/listAllProducts')
        .flush('Not found', { status: 404, statusText: 'Not Found' });
    });
  });

  describe('createProduct()', () => {
    const payload = { name: 'Widget', sku: 'W-001', category: 'Tools', price: 9.99, stock_quantity: 50 };

    it('should make a POST request to /create/product', () => {
      service.createProduct(payload).subscribe();

      const req = httpMock.expectOne('http://localhost:3000/create/product');
      expect(req.request.method).toBe('POST');
      req.flush(mockProduct);
    });

    it('should send the correct payload in the request body', () => {
      service.createProduct(payload).subscribe();

      const req = httpMock.expectOne('http://localhost:3000/create/product');
      expect(req.request.body).toEqual(payload);
      req.flush(mockProduct);
    });

    it('should return the created product', () => {
      service.createProduct(payload).subscribe((product) => {
        expect(product).toEqual(mockProduct);
        expect(product.id).toBe(1);
      });

      httpMock.expectOne('http://localhost:3000/create/product').flush(mockProduct);
    });

    it('should propagate HTTP 400 errors', () => {
      service.createProduct(payload).subscribe({
        next: () => { throw new Error('Should not reach here'); },
        error: (err) => expect(err.status).toBe(400),
      });

      httpMock
        .expectOne('http://localhost:3000/create/product')
        .flush({ message: 'Bad Request' }, { status: 400, statusText: 'Bad Request' });
    });

    it('should propagate HTTP 500 errors', () => {
      service.createProduct(payload).subscribe({
        next: () => { throw new Error('Should not reach here'); },
        error: (err) => expect(err.status).toBe(500),
      });

      httpMock
        .expectOne('http://localhost:3000/create/product')
        .flush('Server error', { status: 500, statusText: 'Internal Server Error' });
    });
  });
});
