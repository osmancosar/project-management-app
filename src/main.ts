// src/main.ts
import { bootstrapApplication } from '@angular/platform-browser';
import { provideRouter, withEnabledBlockingInitialNavigation } from '@angular/router';
import { importProvidersFrom } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';

import { AppComponent } from './app/app.component';
import { routes } from './app/app.routes';

// Services
import { AuthService } from './app/core/services/auth.service';
import { NotificationService } from './app/core/services/notification.service';

bootstrapApplication(AppComponent, {
  providers: [
    provideRouter(routes, withEnabledBlockingInitialNavigation()),
    importProvidersFrom(
      ReactiveFormsModule,
      BrowserAnimationsModule
    ),
    AuthService,
    NotificationService
  ]
}).catch((err: any) => console.error(err));