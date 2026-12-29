import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { AsyncPipe } from '@angular/common';
import { BreakpointObserver } from '@angular/cdk/layout';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { ActivatedRoute } from '@angular/router';
import { TranslateModule } from '@ngx-translate/core';
import { combineLatest, finalize, map, Observable } from 'rxjs';
import { EventDto } from '../../../api/models';
import { EventsService, EventTypesService } from '../../../api/services';
import { APP_SETTINGS } from '../../../app.settings';
import { LocalLoadingIndicatorComponent } from '../../../shared/components/local-loading-indicator/local-loading-indicator.component';
import { EventListPublicComponent } from '../event-list-public/event-list-public.component';
import { EventTilesPublicComponent } from '../event-tiles-public/event-tiles-public.component';

// Same width as Tailwind's `md` breakpoint, where the navbar switches to its desktop version
const DESKTOP_QUERY = '(min-width: 48rem)';
const VIEW_TYPE_STORAGE_KEY = 'eventViewType';
const TYPE_FILTER_STORAGE_KEY = 'eventTypeFilter';

type EventViewType = 'list' | 'tiles';

@Component({
  selector: 'app-events-public',
  imports: [
    AsyncPipe,
    TranslateModule,
    MatFormFieldModule,
    MatSelectModule,
    MatSlideToggleModule,
    LocalLoadingIndicatorComponent,
    EventListPublicComponent,
    EventTilesPublicComponent
  ],
  templateUrl: './events-public.component.html'
})
export class EventsPublicComponent implements OnInit {
  private eventService = inject(EventsService);
  private eventTypesService = inject(EventTypesService);
  private activatedRoute = inject(ActivatedRoute);
  private breakpointObserver = inject(BreakpointObserver);

  events$: Observable<EventDto[]> | undefined;
  appSettings = inject(APP_SETTINGS);
  year: number = this.appSettings.eventYear;
  loading = signal(false);

  eventTypes$ = this.eventTypesService.getEventTypes();
  // An empty selection shows all events
  selectedTypes = signal<EventDto['eventTypes']>(this.getStoredTypes());
  private selectedTypes$ = toObservable(this.selectedTypes);

  isDesktop = toSignal(this.breakpointObserver.observe(DESKTOP_QUERY).pipe(map((state) => state.matches)), {
    initialValue: this.breakpointObserver.isMatched(DESKTOP_QUERY)
  });
  // The list is the default unless the tiles were explicitly selected before
  viewType = signal<EventViewType>(localStorage.getItem(VIEW_TYPE_STORAGE_KEY) === 'tiles' ? 'tiles' : 'list');
  showTiles = computed(() => !this.isDesktop() || this.viewType() === 'tiles');

  ngOnInit(): void {
    const yearParam = Number(this.activatedRoute.snapshot.paramMap.get('year'));
    if (yearParam) {
      this.year = yearParam;
    }

    this.loading.set(true);
    this.events$ = combineLatest([
      this.eventService.getEvents({ year: this.year }).pipe(finalize(() => this.loading.set(false))),
      this.selectedTypes$
    ]).pipe(map(([events, types]) => this.filterByType(events, types)));
  }

  private filterByType(events: EventDto[], types: EventDto['eventTypes']): EventDto[] {
    return types.length === 0
      ? events
      : events.filter((event) => event.eventTypes.some((type) => types.includes(type)));
  }

  private getStoredTypes(): EventDto['eventTypes'] {
    try {
      const stored = JSON.parse(localStorage.getItem(TYPE_FILTER_STORAGE_KEY) ?? '[]');
      return Array.isArray(stored) ? stored : [];
    } catch {
      return [];
    }
  }

  selectTypes(types: EventDto['eventTypes']): void {
    this.selectedTypes.set(types);
    localStorage.setItem(TYPE_FILTER_STORAGE_KEY, JSON.stringify(types));
  }

  selectViewType(viewType: EventViewType): void {
    this.viewType.set(viewType);
    localStorage.setItem(VIEW_TYPE_STORAGE_KEY, viewType);
  }
}
