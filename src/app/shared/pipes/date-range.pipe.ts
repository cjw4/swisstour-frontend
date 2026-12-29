import { Pipe, PipeTransform } from '@angular/core';
import { Language } from '../../core/services/language.service';

@Pipe({
  name: 'dateRange',
  standalone: true
})
export class DateRangePipe implements PipeTransform {
  // The language is an argument so that this pure pipe re-runs when the user switches language
  transform(startDate: string | undefined, endDate: string | undefined, language: Language): string {
    if (!startDate) {
      return '';
    }

    const formatter = new Intl.DateTimeFormat(language, { month: 'long', day: 'numeric' });
    const start = new Date(startDate);

    return endDate ? formatter.formatRange(start, new Date(endDate)) : formatter.format(start);
  }
}
