import { Component, inject, input } from '@angular/core';
import { EventDto } from '../../../api/models';
import { TranslateModule } from '@ngx-translate/core';
import { LanguageService } from '../../../core/services/language.service';
import { DateRangePipe } from '../../../shared/pipes/date-range.pipe';

@Component({
  selector: 'app-event-list-public',
  imports: [TranslateModule, DateRangePipe],
  templateUrl: './event-list-public.component.html',
  styleUrl: './event-list-public.component.css'
})
export class EventListPublicComponent {
  language = inject(LanguageService).currentLanguage;

  readonly events = input.required<EventDto[]>();

  today = new Date().toISOString().split('T')[0];
  weekStart = (() => {
    const d = new Date();
    const day = d.getDay();
    d.setDate(d.getDate() - (day === 0 ? 6 : day - 1));
    return d.toISOString().split('T')[0];
  })();
  weekEnd = (() => {
    const d = new Date();
    const day = d.getDay();
    d.setDate(d.getDate() + (day === 0 ? 0 : 7 - day));
    return d.toISOString().split('T')[0];
  })();
}
