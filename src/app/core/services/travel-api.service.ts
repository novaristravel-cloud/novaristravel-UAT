import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, catchError, of } from 'rxjs';
import { API_BASE_URL } from '../tokens/api-base-url.token';
import type {
  Category,
  Destination,
  HeroMedia,
  Inspiration,
  Testimonial,
  Trip,
  TripSearchRequest,
  TripSearchResult,
  ValueProp,
} from '../../shared/models/travel.models';
import {
  CATEGORIES,
  DESTINATIONS,
  HERO_MEDIA,
  INSPIRATIONS,
  TESTIMONIALS,
  TRIPS,
  VALUE_PROPS,
} from '../../shared/data';

@Injectable()
export class TravelApiService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = inject(API_BASE_URL);

  getHeroMedia(): Observable<HeroMedia> {
    return this.http.get<HeroMedia>(`${this.baseUrl}/hero`).pipe(catchError(() => of(HERO_MEDIA)));
  }

  getCategories(): Observable<Category[]> {
    return this.http
      .get<Category[]>(`${this.baseUrl}/categories`)
      .pipe(catchError(() => of(CATEGORIES)));
  }

  getDestinations(): Observable<Destination[]> {
    return this.http
      .get<Destination[]>(`${this.baseUrl}/destinations`)
      .pipe(catchError(() => of(DESTINATIONS)));
  }

  getTrips(): Observable<Trip[]> {
    return this.http.get<Trip[]>(`${this.baseUrl}/trips`).pipe(catchError(() => of(TRIPS)));
  }

  getValueProps(): Observable<ValueProp[]> {
    return this.http
      .get<ValueProp[]>(`${this.baseUrl}/value-props`)
      .pipe(catchError(() => of(VALUE_PROPS)));
  }

  getInspirations(): Observable<Inspiration[]> {
    return this.http
      .get<Inspiration[]>(`${this.baseUrl}/inspirations`)
      .pipe(catchError(() => of(INSPIRATIONS)));
  }

  getTestimonials(): Observable<Testimonial[]> {
    return this.http
      .get<Testimonial[]>(`${this.baseUrl}/testimonials`)
      .pipe(catchError(() => of(TESTIMONIALS)));
  }

  searchTrips(payload: TripSearchRequest): Observable<TripSearchResult> {
    return this.http.post<TripSearchResult>(`${this.baseUrl}/search`, payload).pipe(
      catchError(() =>
        of({
          message: 'Showing curated journeys while the API is offline.',
          items: TRIPS.slice(0, 3),
        }),
      ),
    );
  }
}