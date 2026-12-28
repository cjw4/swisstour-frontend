import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { AsyncPipe } from '@angular/common';
import { BreakpointObserver } from '@angular/cdk/layout';
import { toSignal } from '@angular/core/rxjs-interop';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { ActivatedRoute } from '@angular/router';
import { TranslateModule } from '@ngx-translate/core';
import { finalize, map, Observable } from 'rxjs';
import { EventDto } from '../../../api/models';
import { EventsService } from '../../../api/services';
import { APP_SETTINGS } from '../../../app.settings';
import { LocalLoadingIndicatorComponent } from '../../../shared/components/local-loading-indicator/local-loading-indicator.component';
import { EventListPublicComponent } from '../event-list-public/event-list-public.component';
import { EventTilesPublicComponent } from '../event-tiles-public/event-tiles-public.component';

// Same width as Tailwind's `md` breakpoint, where the navbar switches to its desktop version
const DESKTOP_QUERY = '(min-width: 48rem)';
const VIEW_TYPE_STORAGE_KEY = 'eventViewType';

type EventViewType = 'list' | 'tiles';

@Component({
  selector: 'app-events-public',
  imports: [
    AsyncPipe,
    TranslateModule,
    MatSlideToggleModule,
    LocalLoadingIndicatorComponent,
    EventListPublicComponent,
    EventTilesPublicComponent
  ],
  templateUrl: './events-public.component.html'
})
export class EventsPublicComponent implements OnInit {
  private eventService = inject(EventsService);
  private activatedRoute = inject(ActivatedRoute);
  private breakpointObserver = inject(BreakpointObserver);

  events$: Observable<EventDto[]> | undefined;
  appSettings = inject(APP_SETTINGS);
  year: number = this.appSettings.eventYear;
  loading = signal(false);

  isDesktop = toSignal(this.breakpointObserver.observe(DESKTOP_QUERY).pipe(map((state) => state.matches)), {
    initialValue: this.breakpointObserver.isMatched(DESKTOP_QUERY)
  });
  // Tiles are the default unless the list was explicitly selected before
  viewType = signal<EventViewType>(localStorage.getItem(VIEW_TYPE_STORAGE_KEY) === 'list' ? 'list' : 'tiles');
  showTiles = computed(() => !this.isDesktop() || this.viewType() === 'tiles');

  ngOnInit(): void {
    const yearParam = Number(this.activatedRoute.snapshot.paramMap.get('year'));
    if (yearParam) {
      this.year = yearParam;
    }

    this.loading.set(true);
    this.events$ = this.eventService.getEvents({ year: this.year }).pipe(finalize(() => this.loading.set(false)));
  }

  selectViewType(viewType: EventViewType): void {
    this.viewType.set(viewType);
    localStorage.setItem(VIEW_TYPE_STORAGE_KEY, viewType);
  }
}
