import { OrderStatus } from '../enums/OrderStatus.enum';
import { User } from './User';
import { OrderItem } from './Orderitem';
import {Payment} from './Payment';

export interface Order {
  id: number;
  orderDate: string;
  totalAmount: number;
  status: OrderStatus;
  user: User;
  orderItems: OrderItem[];
  payment: Payment | null;
}
