import {Component, inject, signal} from '@angular/core';
import {Router, RouterLink, RouterLinkActive} from '@angular/router';
import {Category} from '../../entities/Category';
import {CategoryService} from '../../services/category-service/category-service';
import {ProductService} from '../../services/product-service/product-service';
import {CartService} from '../../services/cart-service/cart-service';
import {Subject} from 'rxjs';
import {AuthService} from '../../services/auth-service/auth-service';

@Component({
  imports: [
    RouterLink,
    RouterLinkActive
  ],
  selector: 'app-header',
  styleUrl: './header.css',
  templateUrl: './header.html',
})
export class Header {
  categories= signal<Category[]>([]) ;
  categoryService = inject(CategoryService);
  cartService = inject(CartService);
  productService = inject(ProductService);
  authService = inject(AuthService);
  private router = inject(Router);
  isMenuOpen = false;
  NumberOfItemsInCart = signal<number>(0);

  ngOnInit(): void {
    this.getNumberOfItemsInCartById(1);
    this.cartService.cartUpdated$.subscribe(() => {
      this.getNumberOfItemsInCartById(1);
    });
  }

  toggleMenu(): void {
    this.isMenuOpen = !this.isMenuOpen;
  }

  closeMenu(): void {
    this.isMenuOpen = false;
  }


  getAllCategories() : void {
    this.categoryService.getAllCategories().subscribe({
      next: response => {
        console.log(response);
        this.categories.set(response.data);
      },
      error: err => {
        console.log(err);
      }
    })
  }

  getNumberOfItemsInCartById(number : number) : void {
    this.cartService.getNumberOfCartItemsByCartId(number).subscribe({
      next: (response) => {
        this.NumberOfItemsInCart.set(response.data);
      },
      error: err => {
        console.error(err);
      }
    })
  }

  logOut(): void {
    if(confirm("Are you sure you want to logout?")){
      this.authService.logout();
      this.router.navigate(['/login']);
    }
  }
}
