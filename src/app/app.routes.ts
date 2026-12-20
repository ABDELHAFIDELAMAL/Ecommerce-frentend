import { Routes } from '@angular/router';
import { Store } from '../components/store/store';
import { About } from '../components/about/about';
import { Home } from '../components/home/home';
import { CreateProduct } from '../features/products/create-product/create-product';
import { CartComponent } from '../features/cart-component/cart-component';
import { UploadImageForm } from '../features/images/upload-image-form/upload-image-form';
import { CreatePromotion } from '../features/promotion/create-promotion/create-promotion';
import { ReviewList } from '../features/review/review-list/review-list';
import { ProductDetails } from '../features/products/product-details/product-details';
import { Login } from '../features/authentication/login/login';
import { Register } from '../features/authentication/register/register';
import { authGuard } from '../guards/auth.guard';
import { adminGuard } from '../guards/admin.guard';
import { Profile } from '../components/profile/profile';
import {OrderListComponent} from '../features/order/order-list/order-list';
import {PromotionList} from '../features/promotion/promotion-list/promotion-list';

export const routes: Routes = [
  { path: '', component: Store },
  { path: 'home', component: Home },
  { path: 'store', component: Store },
  { path: 'about', component: About },
  { path: 'products/details/:id', component: ProductDetails },
  { path: 'reviews', component: ReviewList },

  { path: 'login', component: Login },
  { path: 'register', component: Register },

  { path: 'profile', canActivate: [authGuard], component: Profile },
  { path: 'my/cart', canActivate: [authGuard], component: CartComponent },

  { path: 'create/product', canActivate: [adminGuard], component: CreateProduct },
  { path: 'upload/image/:id', canActivate: [adminGuard], component: UploadImageForm },
  { path: 'create/promotion', canActivate: [adminGuard], component: CreatePromotion },
  { path: 'products/update/:id', canActivate: [adminGuard], component: CreateProduct },
  { path: 'orders' , component : OrderListComponent } ,
  { path: 'promotions' , component : PromotionList} ,
  { path: '**', redirectTo: '' }
];
