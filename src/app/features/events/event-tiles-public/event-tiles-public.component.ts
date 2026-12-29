import { Component, computed, inject, input } from '@angular/core';
import { EventDto } from '../../../api/models';
import { Language, LanguageService } from '../../../core/services/language.service';
import { EventCardComponent } from '../event-card/event-card.component';

interface MonthGroup {
  key: string;
  label: string;
  events: EventDto[];
}

@Component({
  selector: 'app-event-tiles-public',
  imports: [EventCardComponent],
  templateUrl: './event-tiles-public.component.html'
})
export class EventTilesPublicComponent {
  private languageService = inject(LanguageService);

  readonly events = input.required<EventDto[]>();

  groups = computed(() => this.groupByMonth(this.events(), this.languageService.currentLanguage()));

  private groupByMonth(events: EventDto[], language: Language): MonthGroup[] {
    const groups = new Map<string, MonthGroup>();
    for (const event of events) {
      const date = event.startDate ? new Date(event.startDate) : null;
      const key = date ? `${date.getFullYear()}-${String(date.getMonth()).padStart(2, '0')}` : 'zzzz-unknown';
      let group = groups.get(key);
      if (!group) {
        group = {
          key,
          label: date ? date.toLocaleDateString(language, { month: 'long' }) : '',
          events: []
        };
        groups.set(key, group);
      }
      group.events.push(event);
    }
    return [...groups.values()].sort((a, b) => a.key.localeCompare(b.key));
  }
}
