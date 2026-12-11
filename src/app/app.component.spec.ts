import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { initializeApp, provideFirebaseApp } from '@angular/fire/app';
import { getAuth, provideAuth } from '@angular/fire/auth';
import { AppComponent } from './app.component';

describe('AppComponent', () => {
  it('should create the app', async () => {
    await TestBed.configureTestingModule({
      imports: [AppComponent],
      providers: [
        provideRouter([]),
        provideFirebaseApp(() =>
          initializeApp(
            {
              apiKey: 'test-api-key',
              authDomain: 'test.firebaseapp.com',
              projectId: 'test-project',
            },
            'app-component-test',
          ),
        ),
        provideAuth(() => getAuth()),
      ],
    }).compileComponents();
    
    const fixture = TestBed.createComponent(AppComponent);
    const app = fixture.componentInstance;
    expect(app).toBeTruthy();
  });
});
