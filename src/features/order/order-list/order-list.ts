
import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { OrderService } from '../../../services/order-service/order-service';
import { Order } from '../../../entities/Order';
import { OrderStatus } from '../../../enums/OrderStatus.enum';

@Component({
  selector: 'app-order-list',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './order-list.html'
})
export class OrderListComponent implements OnInit {
  private orderService = inject(OrderService);

  orders = signal<Order[]>([]);
  loading = signal(false);
  updatingOrderId = signal<number | null>(null);
  errorMessage = signal('');
  successMessage = signal('');

  updateStatuses = [
    { value: OrderStatus.PENDING, label: 'Pending' },
    { value: OrderStatus.CONFIRMED, label: 'Confirmed' },
    { value: OrderStatus.PROCESSING, label: 'Processing' },
    { value: OrderStatus.SHIPPED, label: 'Shipped' },
    { value: OrderStatus.DELIVERED, label: 'Delivered' },
    { value: OrderStatus.CANCELLED, label: 'Cancelled' }
  ];

  totalOrders = computed(() => this.orders().length);

  pendingOrders = computed(() =>
    this.orders().filter(order => order.status === OrderStatus.PENDING).length
  );

  deliveredOrders = computed(() =>
    this.orders().filter(order => order.status === OrderStatus.DELIVERED).length
  );

  cancelledOrders = computed(() =>
    this.orders().filter(order => order.status === OrderStatus.CANCELLED).length
  );

  ngOnInit(): void {
    this.loadOrders();
  }

  loadOrders(): void {
    this.loading.set(true);
    this.errorMessage.set('');
    this.successMessage.set('');

    this.orderService.getAllOrders().subscribe({
      next: response => {
        this.orders.set(response.data ?? []);
        this.loading.set(false);
      },
      error: error => {
        this.errorMessage.set(
          error?.error?.message || 'Unable to load orders.'
        );
        this.loading.set(false);
      }
    });
  }

  updateStatus(order: Order, status: OrderStatus): void {
    if (order.status === status || this.updatingOrderId() !== null) {
      return;
    }

    this.updatingOrderId.set(order.id);
    this.errorMessage.set('');
    this.successMessage.set('');

    this.orderService.updateOrderStatus(order.id, status).subscribe({
      next: response => {
        this.orders.update(orders =>
          orders.map(o =>
            o.id === order.id
              ? { ...o, ...(response.data ?? {}), status }
              : o
          )
        );

        this.successMessage.set(
          `Order #${order.id} status updated successfully.`
        );

        this.updatingOrderId.set(null);
      },
      error: error => {
        this.errorMessage.set(
          error?.error?.message || 'Unable to update order status.'
        );
        this.updatingOrderId.set(null);
        this.loadOrders();
      }
    });
  }

  getStatusClass(status: OrderStatus): string {
    const classes: Record<OrderStatus, string> = {
      [OrderStatus.PENDING]: 'bg-amber-50 text-amber-700 ring-amber-600/20',
      [OrderStatus.CONFIRMED]: 'bg-blue-50 text-blue-700 ring-blue-600/20',
      [OrderStatus.PROCESSING]: 'bg-violet-50 text-violet-700 ring-violet-600/20',
      [OrderStatus.SHIPPED]: 'bg-indigo-50 text-indigo-700 ring-indigo-600/20',
      [OrderStatus.DELIVERED]: 'bg-emerald-50 text-emerald-700 ring-emerald-600/20',
      [OrderStatus.CANCELLED]: 'bg-red-50 text-red-700 ring-red-600/20'
    };

    return classes[status];
  }

  formatStatus(status: OrderStatus): string {
    return status.charAt(0) + status.slice(1).toLowerCase();
  }
}
