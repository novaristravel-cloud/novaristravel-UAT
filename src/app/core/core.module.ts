import { NgModule, type ModuleWithProviders } from '@angular/core';
import { environment } from '../../environments/environment';
import { TravelApiService } from './services/travel-api.service';
import { API_BASE_URL } from './tokens/api-base-url.token';

@NgModule({})
export class CoreModule {
  static forRoot(): ModuleWithProviders<CoreModule> {
    return {
      ngModule: CoreModule,
      providers: [
        TravelApiService,
        { provide: API_BASE_URL, useValue: environment.apiBaseUrl },
      ],
    };
  }
}