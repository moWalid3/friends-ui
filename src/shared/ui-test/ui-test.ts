import { NgClass, NgFor } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { ButtonModule } from '@openng/optimus-ui/button';
import { DataViewModule } from '@openng/optimus-ui/dataview';
import { TagModule } from '@openng/optimus-ui/tag';
import { ThemeService } from '../../core/services/theme-service';

@Component({
  imports: [ButtonModule, DataViewModule, TagModule, NgClass, NgFor],
  selector: 'app-ui-test',
  styleUrl: './ui-test.css',
  templateUrl: './ui-test.html',
})
export class UiTest {
  protected themeService = inject(ThemeService);

  products = signal<any>([
    {
      name: 'Test 1',
      category: 'Category1',
      rating: 4.4,
      price: 33,
      inventoryStatus: 'INSTOCK',
      image:
        'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSsuHAJCW-qz5sZZQS8fORe9zNEXzjZm9WTJerrJwOx1A&s=10',
    },
    {
      name: 'Test 1',
      category: 'Category1',
      rating: 4.4,
      price: 33,
      inventoryStatus: 'LOWSTOCK',
      image:
        'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSsuHAJCW-qz5sZZQS8fORe9zNEXzjZm9WTJerrJwOx1A&s=10',
    },
    {
      name: 'Test 1',
      category: 'Category1',
      rating: 4.4,
      price: 33,
      inventoryStatus: 'OUTOFSTOCK',
      image:
        'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSsuHAJCW-qz5sZZQS8fORe9zNEXzjZm9WTJerrJwOx1A&s=10',
    },
  ]);

  getSeverity(product: any) {
    switch (product.inventoryStatus) {
      case 'INSTOCK':
        return 'success';

      case 'LOWSTOCK':
        return 'warn';

      case 'OUTOFSTOCK':
        return 'danger';

      default:
        return null;
    }
  }
}
