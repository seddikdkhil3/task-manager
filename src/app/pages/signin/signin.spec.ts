import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { signal } from '@angular/core';

import { Signin } from './signin';
import { AuthService } from '../../services/auth-service';

describe('Signin', () => {
  let component: Signin;
  let fixture: ComponentFixture<Signin>;

  const mockAuthService = {
    isLoading: signal(false),
    error: signal<string | null>(null),
    signin: jasmine.createSpy('signin').and.returnValue(Promise.resolve({ success: true, message: 'Login successful' })),
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Signin],
      providers: [
        provideRouter([]),
        { provide: AuthService, useValue: mockAuthService },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(Signin);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should have a login form with email and password controls', () => {
    expect(component['loginForm'].contains('email')).toBe(true);
    expect(component['loginForm'].contains('password')).toBe(true);
  });
});
