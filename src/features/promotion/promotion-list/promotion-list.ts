import {Component,computed,inject,OnInit,signal} from '@angular/core';
import {DatePipe,DecimalPipe} from '@angular/common';
import {RouterLink} from '@angular/router';
import {Promotion} from '../../../entities/Promotion';
import {PromotionService} from '../../../services/promotion-service/promotion-service';
import {DiscountType} from '../../../enums/DiscountType.enum';
import {AuthService} from '../../../services/auth-service/auth-service';

@Component({
  selector:'app-promotion-list',
  standalone:true,
  imports:[RouterLink,DatePipe,DecimalPipe],
  templateUrl:'./promotion-list.html',
  styleUrl:'./promotion-list.css'
})
export class PromotionList implements OnInit {
  private promotionService=inject(PromotionService);
  private authService=inject(AuthService);

  promotions=signal<Promotion[]>([]);
  loading=signal(false);
  error=signal('');
  searchTerm=signal('');
  selectedFilter=signal('ALL');
  DiscountType=DiscountType;

  filteredPromotions=computed(()=>{
    const search=this.searchTerm().toLowerCase().trim();
    const filter=this.selectedFilter();

    return this.promotions().filter(promotion=>{
      const matchesSearch=
        promotion.name.toLowerCase().includes(search)||
        (promotion.description||'').toLowerCase().includes(search);

      const matchesFilter=
        filter==='ALL'||
        promotion.discountType===filter;

      return matchesSearch&&matchesFilter;
    });
  });

  ngOnInit():void{
    this.getAllPromotions();
  }

  isAdmin():boolean{
    return this.authService.isAdmin();
  }

  getAllPromotions():void{
    this.loading.set(true);
    this.error.set('');
    this.selectedFilter.set('ALL');

    this.promotionService.getAllPromotions().subscribe({
      next:response=>{
        this.promotions.set(response.data||[]);
        this.loading.set(false);
      },
      error:()=>{
        this.error.set('Unable to load promotions.');
        this.loading.set(false);
      }
    });
  }

  getActivePromotions():void{
    this.loading.set(true);
    this.error.set('');

    this.promotionService.getActivePromotions().subscribe({
      next:response=>{
        this.promotions.set(response.data||[]);
        this.loading.set(false);
      },
      error:()=>{
        this.error.set('Unable to load active promotions.');
        this.loading.set(false);
      }
    });
  }

  getPromotionsByDiscountType(type:DiscountType):void{
    this.loading.set(true);
    this.error.set('');

    this.promotionService.getPromotionsByDiscountType(type).subscribe({
      next:response=>{
        this.promotions.set(response.data||[]);
        this.selectedFilter.set(type);
        this.loading.set(false);
      },
      error:()=>{
        this.error.set('Unable to filter promotions.');
        this.loading.set(false);
      }
    });
  }

  searchPromotions(value:string):void{
    this.searchTerm.set(value);
  }

  filterPromotions(value:string):void{
    if(value==='ALL'){
      this.getAllPromotions();
    }else{
      this.getPromotionsByDiscountType(value as DiscountType);
    }
  }

  deletePromotion(id:number):void{
    if(!this.isAdmin())return;
    if(!confirm('Are you sure you want to delete this promotion?'))return;

    this.promotionService.deletePromotion(id).subscribe({
      next:()=>{
        this.promotions.update(items=>items.filter(p=>p.id!==id));
      },
      error:()=>{
        this.error.set('Unable to delete this promotion.');
      }
    });
  }

  getDiscountLabel(promotion:Promotion):string{
    return promotion.discountType===DiscountType.PERCENTAGE
      ?`${promotion.discountValue}%`
      :`${promotion.discountValue} MAD`;
  }

  getStatus(promotion:Promotion):string{
    return promotion.active?'Active':'Inactive';
  }
}
