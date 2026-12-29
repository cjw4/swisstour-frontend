import { ChangeDetectorRef, Component, inject, input, OnInit, output, signal } from '@angular/core';
import { EventsService } from '../../../api/services/events.service';
import { finalize, map, Observable } from 'rxjs';
import { EventDto } from '../../../api/models/event-dto';
import { APP_SETTINGS, appSettings } from '../../../app.settings';
import { AsyncPipe, NgClass } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { BannerService, BannerType } from '../../../core/services/banner.service';
import { LoadingService } from '../../../core/services/loading.service';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { LanguageService } from '../../../core/services/language.service';
import { DateRangePipe } from '../../../shared/pipes/date-range.pipe';

@Component({
  selector: 'app-event-list',
  imports: [NgClass, AsyncPipe, TranslateModule, DateRangePipe],
  templateUrl: './event-list.component.html',
  styleUrl: './event-list.component.css',
  providers: [{ provide: APP_SETTINGS, useValue: appSettings }]
})
export class EventListComponent implements OnInit {
  // inject services
  private eventService = inject(EventsService);
  private bannerService = inject(BannerService);
  private router = inject(Router);
  private activatedRoute = inject(ActivatedRoute);
  private loadingService = inject(LoadingService);
  private translateService = inject(TranslateService);
  private cdr = inject(ChangeDetectorRef);
  appSettings = inject(APP_SETTINGS);
  language = inject(LanguageService).currentLanguage;

  // inputs and outputs
  events = input<EventDto[]>();
  addedResults = output<number | null>();
  deletedEvent = output<EventDto>();
  selectedEvent = output<number>();

  // variables
  year = signal<number | undefined>(undefined);

  // observables
  allYears = signal<number[]>([]);
  event$: Observable<EventDto> | undefined;
  events$: Observable<EventDto[]> | undefined;

  // lifecycle hooks
  ngOnInit(): void {
    // Get unique event years first
    this.eventService
      .getEvents()
      .pipe(
        map((response) => {
          const years = response.map((e) => e.year!);
          return Array.from(new Set(years));
        })
      )
      .subscribe((years) => {
        this.allYears.set(years);

        // Now that allYears is set, handle the year logic
        const yearParam = this.activatedRoute.snapshot.paramMap.get('year');
        if (yearParam) {
          this.year.set(Number(yearParam));
          this.events$ = this.eventService.getEvents({ year: this.year()! });
        } else {
          this.year.set(this.appSettings.eventYear);
          this.events$ = this.eventService.getEvents({ year: this.year()! });
        }
      });
  }

  // functions
  addEvent() {
    this.router.navigate(['/event/input']);
  }

  editEvent(id: number) {
    this.router.navigate(['/event/input', id]);
  }

  public getEvent(id: number) {
    this.selectedEvent.emit(id);
  }

  // Results are fetched from PDGA and only count for the swisstour
  canAddResults(event: EventDto): boolean {
    return event.isSwisstour && !!event.eventId;
  }

  public addResults(id: number) {
    this.loadingService.loadingOn();
    this.eventService
      .getEventResults({ id })
      .pipe(finalize(() => this.loadingService.loadingOff()))
      .subscribe({
        next: () => {
          const message = this.translateService.instant('banners.resultsSaved');
          this.bannerService.updateBanner(message, BannerType.SUCCESS);
          this.events$ = this.eventService.getEvents({ year: this.year()! });
        },
        error: (err) => {
          const message = this.translateService.instant('banners.resultsSaveError', { error: err });
          this.bannerService.updateBanner(message, BannerType.ERROR);
        }
      });
  }

  public removeResults(id: number) {
    this.loadingService.loadingOn();
    this.eventService
      .deleteEventResults({ id })
      .pipe(finalize(() => this.loadingService.loadingOff()))
      .subscribe({
        next: () => {
          const message = this.translateService.instant('banners.resultsRemoved');
          this.bannerService.updateBanner(message, BannerType.SUCCESS);
          this.events$ = this.eventService.getEvents({ year: this.year()! });
        },
        error: (err) => {
          const message = this.translateService.instant('banners.resultsSaveError', { error: err });
          this.bannerService.updateBanner(message, BannerType.ERROR);
        }
      });
  }

  public deleteEvent(event: EventDto) {
    const confirmMessage = `${this.translateService.instant('eventList.deleteConfirm')} ${event.id}?`;
    if (confirm(confirmMessage)) {
      this.eventService.deleteEvent({ id: event.id! }).subscribe(() => {
        const message = this.translateService.instant('banners.eventDeleted');
        this.bannerService.updateBanner(message, BannerType.SUCCESS);
        this.events$ = this.eventService.getEvents({ year: this.year()! });
        this.cdr.detectChanges();
      });
    }
  }

  onYearChange(event: Event): void {
    const selectElement = event.target as HTMLSelectElement;
    this.year.set(Number(selectElement.value));
    this.router.navigate(['/events', this.year()]);
    this.events$ = this.eventService.getEvents({ year: this.year()! });
  }
}
