import { TestBed } from '@angular/core/testing';
import { Auth } from '@angular/fire/auth';

import { AuthService } from './auth-service';

describe('AuthService', () => {
  let service: AuthService;

  const mockAuth = {
    currentUser: null,
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        { provide: Auth, useValue: mockAuth },
      ],
    });
    service = TestBed.inject(AuthService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should have isLoading signal initialized to false', () => {
    expect(service.isLoading()).toBe(false);
  });

  it('should have error signal initialized to null', () => {
    expect(service.error()).toBeNull();
  });
});
