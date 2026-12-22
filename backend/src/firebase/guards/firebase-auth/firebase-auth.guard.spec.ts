import {
  ExecutionContext,
  UnauthorizedException,
} from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { FirebaseService } from '../../firebase.service.js';
import {
  FirebaseAuthGuard,
  type AuthenticatedRequest,
} from './firebase-auth.guard.js';

describe('FirebaseAuthGuard', () => {
  let guard: FirebaseAuthGuard;
  let module: TestingModule;

  const firebaseMock = {
    verifyIdToken: vi.fn(),
  };

  function createContext(authorization?: string) {
    const request = {
      headers: { authorization },
    } as AuthenticatedRequest;

    const context = {
      switchToHttp: () => ({
        getRequest: () => request,
      }),
    } as unknown as ExecutionContext;

    return { context, request };
  }

  beforeEach(async () => {
    vi.resetAllMocks();

    module = await Test.createTestingModule({
      providers: [
        FirebaseAuthGuard,
        {
          provide: FirebaseService,
          useValue: firebaseMock,
        },
      ],
    }).compile();

    guard = module.get<FirebaseAuthGuard>(FirebaseAuthGuard);
  });

  afterEach(async () => {
    await module.close();
  });

  it('should be defined', () => {
    expect(guard).toBeDefined();
  });

  it('should reject a request without an authorization header', async () => {
    const { context } = createContext();

    await expect(
      guard.canActivate(context),
    ).rejects.toThrow(UnauthorizedException);

    expect(firebaseMock.verifyIdToken).not.toHaveBeenCalled();
  });

  it.each([
    'Basic test-token',
    'Bearer',
    'Bearer token-one token-two',
  ])('should reject a malformed authorization header: %s', async (header) => {
    const { context } = createContext(header);

    await expect(
      guard.canActivate(context),
    ).rejects.toThrow(UnauthorizedException);

    expect(firebaseMock.verifyIdToken).not.toHaveBeenCalled();
  });

  it('should reject an invalid ID token', async () => {
    const { context, request } = createContext('Bearer invalid-token');

    firebaseMock.verifyIdToken.mockRejectedValue(
      new Error('Invalid ID token'),
    );

    await expect(
      guard.canActivate(context),
    ).rejects.toThrow(UnauthorizedException);

    expect(firebaseMock.verifyIdToken).toHaveBeenCalledWith(
      'invalid-token',
    );

    expect(request.user).toBeUndefined();
  });

  it('should reject an expired ID token', async () => {
    const { context, request } = createContext('Bearer expired-token');

    firebaseMock.verifyIdToken.mockRejectedValue(
      new Error('Expired ID token'),
    );

    await expect(
      guard.canActivate(context),
    ).rejects.toThrow(UnauthorizedException);

    expect(request.user).toBeUndefined();
  });

  it('should allow access and attach the decoded user when the token is valid', async () => {
    const { context, request } = createContext('Bearer valid-token');

    const decodedToken = {
      uid: 'test-user-id',
      email: 'user@example.com',
      email_verified: true,
    };

    firebaseMock.verifyIdToken.mockResolvedValue(decodedToken);

    const result = await guard.canActivate(context);

    expect(result).toBe(true);

    expect(firebaseMock.verifyIdToken).toHaveBeenCalledWith(
      'valid-token',
    );

    expect(request.user).toEqual(decodedToken);
  });
});