import { Component, DestroyRef, ElementRef, HostListener, OnInit, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router, RouterLink, RouterLinkActive } from '@angular/router';
import { filter } from 'rxjs';
import { CartService } from '../../services/cart-service/cart-service';
import { AuthService } from '../../services/auth-service/auth-service';

interface NavLink {
  label: string;
  path: string;
  query?: Record<string, string>;
}

@Component({
  imports: [RouterLink, RouterLinkActive],
  selector: 'app-header',
  styleUrl: './header.css',
  templateUrl: './header.html',
})
export class Header implements OnInit {
  cartService = inject(CartService);
  authService = inject(AuthService);

  private router = inject(Router);
  private destroyRef = inject(DestroyRef);
  private host = inject<ElementRef<HTMLElement>>(ElementRef);

  isMenuOpen = signal(false);
  userMenuOpen = signal(false);
  searchOpen = signal(false);

  NumberOfItemsInCart = signal<number>(0);
  private currentCartId: number | null = null;

  readonly navLinks: NavLink[] = [
    { label: 'Home', path: '/home' },
    { label: 'Shop', path: '/store' },
    { label: 'Categories', path: '/store', query: { view: 'categories' } },
    { label: 'Promotions', path: '/store', query: { promo: 'true' } },
    { label: 'About Us', path: '/about' },
  ];

  readonly accountLinks = [
    { label: 'My Profile', path: '/my/profile', icon: 'person_outline' },
    { label: 'My Orders', path: '/my/orders', icon: 'inventory_2' },
    { label: 'My Wishlist', path: '/my/wishlist', icon: 'favorite_border' },
    { label: 'Settings', path: '/my/settings', icon: 'settings' },
  ];

  readonly activeOptions = {
    paths: 'exact',
    queryParams: 'exact',
    fragment: 'ignored',
    matrixParams: 'ignored',
  } as const;

  ngOnInit(): void {
    this.loadUserCart();

    this.cartService.cartUpdated$.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(() => {
      if (this.currentCartId !== null) {
        this.getNumberOfItemsInCartById(this.currentCartId);
      } else {
        this.loadUserCart();
      }
    });

    this.router.events
      .pipe(
        filter((e) => e instanceof NavigationEnd),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe(() => {
        this.closeAll();
        this.syncCartWithAuth();
      });
  }

  isAuthenticated(): boolean {
    return this.authService.isAuthenticated();
  }

  logOut(): void {
    if (confirm('Are you sure you want to logout?')) {
      this.authService.logout();
      this.currentCartId = null;
      this.NumberOfItemsInCart.set(0);
      this.closeAll();
      this.router.navigate(['/login']);
    }
  }


  private syncCartWithAuth(): void {
    if (this.isAuthenticated()) {
      if (this.currentCartId === null) {
        this.loadUserCart();
      }
    } else if (this.currentCartId !== null || this.NumberOfItemsInCart() !== 0) {
      this.currentCartId = null;
      this.NumberOfItemsInCart.set(0);
    }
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
      error: (err) => console.error('Error loading user cart:', err),
    });
  }

  getNumberOfItemsInCartById(cartId: number): void {
    this.cartService.getNumberOfCartItemsByCartId(cartId).subscribe({
      next: (response) => this.NumberOfItemsInCart.set(response.data),
      error: (err) => console.error('Error retrieving cart items count:', err),
    });
  }


  toggleMenu(): void {
    this.isMenuOpen.update((v) => !v);
    this.userMenuOpen.set(false);
  }

  closeMenu(): void {
    this.isMenuOpen.set(false);
  }

  toggleUserMenu(): void {
    this.userMenuOpen.update((v) => !v);
  }

  private closeAll(): void {
    this.isMenuOpen.set(false);
    this.userMenuOpen.set(false);
    this.searchOpen.set(false);
  }

  @HostListener('document:click', ['$event'])
  onDocumentClick(event: MouseEvent): void {
    if (this.userMenuOpen() && !this.host.nativeElement.contains(event.target as Node)) {
      this.userMenuOpen.set(false);
    }
  }

  @HostListener('document:keydown.escape')
  onEscape(): void {
    this.closeAll();
  }
}
