import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import {OrderService} from '../../../services/order-service/order-service';
import {Order} from '../../../entities/Order';
import {OrderStatus} from '../../../enums/OrderStatus.enum';


@Component({
  selector: 'app-order-list',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './order-list.html'
})
export class OrderListComponent implements OnInit {
  private orderService = inject(OrderService);

  orders = signal<Order[]>([]);
  searchTerm = signal('');
  selectedStatus = signal('ALL');
  loading = signal(false);
  errorMessage = signal('');

  statuses = [
    { value: 'ALL', label: 'All statuses' },
    { value: OrderStatus.PENDING, label: 'Pending' },
    { value: OrderStatus.CONFIRMED, label: 'Confirmed' },
    { value: OrderStatus.PROCESSING, label: 'Processing' },
    { value: OrderStatus.SHIPPED, label: 'Shipped' },
    { value: OrderStatus.DELIVERED, label: 'Delivered' },
    { value: OrderStatus.CANCELLED, label: 'Cancelled' }
  ];

  filteredOrders = computed(() => {
    const search = this.searchTerm().toLowerCase().trim();
    const status = this.selectedStatus();

    return this.orders().filter(order => {
      const matchesSearch =
        order.id.toString().includes(search) ||
        order.status.toLowerCase().includes(search);

      const matchesStatus =
        status === 'ALL' || order.status === status;

      return matchesSearch && matchesStatus;
    });
  });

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

    this.orderService.getAllOrders().subscribe({
      next: response => {
        this.orders.set(response.data ?? []);
        this.loading.set(false);
      },
      error: error => {
        this.errorMessage.set(error?.error?.message || 'Unable to load orders.');
        this.loading.set(false);
      }
    });
  }

  getStatusClass(status: string): string {
    const classes: Record<string, string> = {
      PENDING: 'bg-amber-50 text-amber-700 ring-amber-600/20',
      CONFIRMED: 'bg-blue-50 text-blue-700 ring-blue-600/20',
      PROCESSING: 'bg-violet-50 text-violet-700 ring-violet-600/20',
      SHIPPED: 'bg-indigo-50 text-indigo-700 ring-indigo-600/20',
      DELIVERED: 'bg-emerald-50 text-emerald-700 ring-emerald-600/20',
      CANCELLED: 'bg-red-50 text-red-700 ring-red-600/20'
    };

    return classes[status] || 'bg-gray-50 text-gray-700 ring-gray-600/20';
  }

  formatStatus(status: string): string {
    return status.charAt(0) + status.slice(1).toLowerCase();
  }
}
