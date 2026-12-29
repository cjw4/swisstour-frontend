import { Component, inject, input } from '@angular/core';
import { EventDto } from '../../../api/models';
import { TranslateModule } from '@ngx-translate/core';
import { LanguageService } from '../../../core/services/language.service';
import { getEventTheme, isHighPointsEvent } from '../event-theme';
import { DateRangePipe } from '../../../shared/pipes/date-range.pipe';

@Component({
  selector: 'app-event-list-public',
  imports: [TranslateModule, DateRangePipe],
  templateUrl: './event-list-public.component.html',
  styleUrl: './event-list-public.component.css'
})
export class EventListPublicComponent {
  getEventTheme = getEventTheme;
  isHighPointsEvent = isHighPointsEvent;
  language = inject(LanguageService).currentLanguage;

  readonly events = input.required<EventDto[]>();

  today = new Date().toISOString().split('T')[0];
}
