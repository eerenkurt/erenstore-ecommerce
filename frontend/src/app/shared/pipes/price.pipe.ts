import { Pipe, PipeTransform } from '@angular/core';

const formatter = new Intl.NumberFormat('tr-TR', { style: 'currency', currency: 'TRY' });

@Pipe({ name: 'price' })
export class PricePipe implements PipeTransform {
  transform(value: number): string {
    return formatter.format(value);
  }
}
