import { Component, inject, signal } from '@angular/core';
import {NavigationEnd, Router, RouterOutlet} from '@angular/router';
import {Header} from '../components/header/header';
import {ProductList} from '../features/products/product-list/product-list';
import {ImageList} from '../features/images/image-list/image-list';
import {UploadImageForm} from '../features/images/upload-image-form/upload-image-form';
import {ProductDetails} from '../features/products/product-details/product-details';
import {ReviewList} from '../features/review/review-list/review-list';
import {filter} from 'rxjs';

@Component({
  imports: [RouterOutlet, Header, ProductList, ImageList, UploadImageForm, ProductDetails, ReviewList],
  selector: 'app-root',
  styleUrl: './app.css',
  templateUrl: './app.html',
})
export class App{
  private router = inject(Router);
  showHeader = true;

  constructor() {
    this.router.events.pipe(
      filter(event => event instanceof NavigationEnd)
    ).subscribe(() => {
      this.showHeader = !['/login', '/register'].includes(this.router.url.split('?')[0]);
    });
  }
}
