
import { Component, inject, signal, OnInit } from '@angular/core';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { Category } from '../../entities/Category';
import { CategoryService } from '../../services/category-service/category-service';
import { ProductService } from '../../services/product-service/product-service';
import { CartService } from '../../services/cart-service/cart-service';
import { AuthService } from '../../services/auth-service/auth-service';

@Component({
  imports: [
    RouterLink,
    RouterLinkActive
  ],
  selector: 'app-header',
  styleUrl: './header.css',
  templateUrl: './header.html',
})
export class Header implements OnInit {

  categories = signal<Category[]>([]);

  categoryService = inject(CategoryService);
  cartService = inject(CartService);
  productService = inject(ProductService);
  authService = inject(AuthService);

  private router = inject(Router);

  isMenuOpen = false;
  NumberOfItemsInCart = signal<number>(0);

  private currentCartId: number | null = null;

  ngOnInit(): void {

    this.loadUserCart();

    this.cartService.cartUpdated$.subscribe(() => {
      if (this.currentCartId !== null) {
        this.getNumberOfItemsInCartById(this.currentCartId);
      } else {
        this.loadUserCart();
      }
    });
  }

  loadUserCart(): void {

    const userId = this.authService.getUserId();

    if (!userId) {
      this.currentCartId = null;
      this.NumberOfItemsInCart.set(0);
      return;
    }

    this.cartService.getOrCreateCart(userId).subscribe({
      next: (response) => {

        if (response.success && response.data) {

          this.currentCartId = response.data.id;

          this.getNumberOfItemsInCartById(this.currentCartId);
        }
      },
      error: (err) => {
        console.error('Error loading user cart:', err);
      }
    });
  }

  getNumberOfItemsInCartById(cartId: number): void {

    this.cartService.getNumberOfCartItemsByCartId(cartId).subscribe({
      next: (response) => {
        this.NumberOfItemsInCart.set(response.data);
      },
      error: (err) => {
        console.error('Error retrieving cart items count:', err);
      }
    });
  }

  toggleMenu(): void {
    this.isMenuOpen = !this.isMenuOpen;
  }

  closeMenu(): void {
    this.isMenuOpen = false;
  }

  getAllCategories(): void {
    this.categoryService.getAllCategories().subscribe({
      next: response => {
        this.categories.set(response.data);
      },
      error: err => {
        console.error(err);
      }
    });
  }

  logOut(): void {
    if (confirm('Are you sure you want to logout?')) {
      this.authService.logout();
      this.currentCartId = null;
      this.NumberOfItemsInCart.set(0);
      this.router.navigate(['/login']);
    }
  }
}
