import { Pipe, PipeTransform } from '@angular/core';

const dateOnly = new Intl.DateTimeFormat('tr-TR', { day: 'numeric', month: 'long', year: 'numeric' });
const dateAndTime = new Intl.DateTimeFormat('tr-TR', { dateStyle: 'short', timeStyle: 'short' });

@Pipe({ name: 'trDate' })
export class TrDatePipe implements PipeTransform {
  transform(value: string, withTime = false): string {
    return (withTime ? dateAndTime : dateOnly).format(new Date(value));
  }
}
