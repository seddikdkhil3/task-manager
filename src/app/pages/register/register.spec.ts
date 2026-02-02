import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { signal } from '@angular/core';

import { Register } from './register';
import { AuthService } from '../../services/auth-service';

describe('Register', () => {
  let component: Register;
  let fixture: ComponentFixture<Register>;

  const mockAuthService = {
    isLoading: signal(false),
    error: signal<string | null>(null),
    register: jasmine.createSpy('register').and.returnValue(Promise.resolve({ success: true, message: 'Registration successful' })),
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Register],
      providers: [
        provideRouter([]),
        { provide: AuthService, useValue: mockAuthService },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(Register);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should have a register form with all required controls', () => {
    expect(component['registerForm'].contains('displayName')).toBe(true);
    expect(component['registerForm'].contains('email')).toBe(true);
    expect(component['registerForm'].contains('password')).toBe(true);
    expect(component['registerForm'].contains('confirmPassword')).toBe(true);
  });
});
