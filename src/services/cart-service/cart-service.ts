
import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../environment/environment';
import { Observable, Subject } from 'rxjs';
import { ApiResponse } from '../../entities/ApiResponse';
import { Cart } from '../../entities/Cart';

@Injectable({
  providedIn: 'root'
})
export class CartService {

  private apiUrl = `${environment.apiUrl}/carts`;
  private http = inject(HttpClient);

  private cartUpdated = new Subject<void>();
  cartUpdated$ = this.cartUpdated.asObservable();

  notifyCartUpdated(): void {
    this.cartUpdated.next();
  }

  getAllCarts(): Observable<ApiResponse<Cart[]>> {
    return this.http.get<ApiResponse<Cart[]>>(this.apiUrl);
  }

  getCartByUserById(id: number): Observable<ApiResponse<Cart>> {
    return this.http.get<ApiResponse<Cart>>(`${this.apiUrl}/user/${id}`);
  }

  // Retrieve an existing cart or create a new one
  getOrCreateCart(userId: number): Observable<ApiResponse<Cart>> {
    return this.http.post<ApiResponse<Cart>>(
      `${this.apiUrl}/user/${userId}/get-or-create`,
      {}
    );
  }

  clearCart(cartId: number): Observable<ApiResponse<void>> {
    return this.http.delete<ApiResponse<void>>(
      `${this.apiUrl}/${cartId}/clear`
    );
  }

  getNumberOfCartItemsByCartId(cartId: number): Observable<ApiResponse<number>> {
    return this.http.get<ApiResponse<number>>(
      `${this.apiUrl}/countItems/${cartId}`
    );
  }
}
