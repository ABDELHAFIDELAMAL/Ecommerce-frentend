import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from "../../environment/environment";
import {ApiResponse} from '../../entities/ApiResponse';
import {OrderItem} from '../../entities/Orderitem';


@Injectable({
  providedIn: 'root'
})
export class OrderItemService {

  private apiUrl = `${environment.apiUrl}/orderItems`;
  private http = inject(HttpClient);

  createOrderItem(orderId: number, productId: number, quantity: number): Observable<ApiResponse<OrderItem>> {
    return this.http.post<ApiResponse<OrderItem>>(
      `${this.apiUrl}/create`,
      null,
      { params: { orderId, productId, quantity } }
    );
  }

  getAllOrderItems(): Observable<ApiResponse<OrderItem[]>> {
    return this.http.get<ApiResponse<OrderItem[]>>(this.apiUrl);
  }

  getOrderItemById(id: number): Observable<ApiResponse<OrderItem>> {
    return this.http.get<ApiResponse<OrderItem>>(`${this.apiUrl}/${id}`);
  }

  getOrderItemsByOrderId(orderId: number): Observable<ApiResponse<OrderItem[]>> {
    return this.http.get<ApiResponse<OrderItem[]>>(`${this.apiUrl}/order/${orderId}`);
  }

  getOrderItemByOrderAndProduct(orderId: number, productId: number): Observable<ApiResponse<OrderItem>> {
    return this.http.get<ApiResponse<OrderItem>>(
      `${this.apiUrl}/order/${orderId}/product/${productId}`
    );
  }

  updateOrderItemQuantity(id: number, quantity: number): Observable<ApiResponse<OrderItem>> {
    return this.http.put<ApiResponse<OrderItem>>(
      `${this.apiUrl}/${id}/quantity`,
      null,
      { params: { quantity } }
    );
  }

  deleteOrderItem(id: number): Observable<ApiResponse<null>> {
    return this.http.delete<ApiResponse<null>>(`${this.apiUrl}/${id}`);
  }

  deleteOrderItemsByOrderId(orderId: number): Observable<ApiResponse<null>> {
    return this.http.delete<ApiResponse<null>>(`${this.apiUrl}/order/${orderId}`);
  }
}
