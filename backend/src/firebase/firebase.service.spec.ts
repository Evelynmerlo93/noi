import { Test, TestingModule } from '@nestjs/testing';
import { cert, initializeApp, deleteApp } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import { FirebaseService } from './firebase.service.js';

vi.mock('firebase-admin/app', () => ({
  cert: vi.fn(),
  initializeApp: vi.fn(),
  deleteApp: vi.fn(),
}));

vi.mock('firebase-admin/auth', () => ({
  getAuth: vi.fn(),
}));

describe('FirebaseService', () => {
  let service: FirebaseService;
  let module: TestingModule;

  const appMock = {
    name: 'noi-admin',
  };

  const credentialMock = {};

  const authMock = {
    verifyIdToken: vi.fn(),
  };

  beforeEach(async () => {
    vi.resetAllMocks();

    vi.stubEnv('FIREBASE_PROJECT_ID', 'test-project');
    vi.stubEnv('FIREBASE_CLIENT_EMAIL', 'test@example.com');
    vi.stubEnv('FIREBASE_PRIVATE_KEY', 'test-private-key');

    vi.mocked(cert).mockReturnValue(
      credentialMock as ReturnType<typeof cert>,
    );

    vi.mocked(initializeApp).mockReturnValue(
      appMock as ReturnType<typeof initializeApp>,
    );

    vi.mocked(getAuth).mockReturnValue(
      authMock as unknown as ReturnType<typeof getAuth>,
    );

    vi.mocked(deleteApp).mockResolvedValue(undefined);

    module = await Test.createTestingModule({
      providers: [FirebaseService],
    }).compile();

    service = module.get<FirebaseService>(FirebaseService);
  });

  afterEach(async () => {
    try {
      await module.close();
    } finally {
      vi.unstubAllEnvs();
    }
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('should initialize Firebase Admin with the configured credentials', () => {
    expect(cert).toHaveBeenCalledWith({
      projectId: 'test-project',
      clientEmail: 'test@example.com',
      privateKey: 'test-private-key',
    });

    expect(initializeApp).toHaveBeenCalledWith(
      { credential: credentialMock },
      'noi-admin',
    );

    expect(getAuth).toHaveBeenCalledWith(appMock);
  });

  it.each([
    'FIREBASE_PROJECT_ID',
    'FIREBASE_CLIENT_EMAIL',
    'FIREBASE_PRIVATE_KEY',
  ])('should throw an error when %s is missing', (variable) => {
    vi.stubEnv(variable, '');

    expect(() => new FirebaseService()).toThrow(
      'Firebase Admin credentials are not configured',
    );
  });

  it('should return the decoded token when the ID token is valid', async () => {
    const decodedToken = {
      uid: 'test-user-id',
      email: 'user@example.com',
      email_verified: true,
    };

    authMock.verifyIdToken.mockResolvedValue(decodedToken);

    const result = await service.verifyIdToken('valid-token');

    expect(authMock.verifyIdToken).toHaveBeenCalledWith('valid-token');
    expect(result).toEqual(decodedToken);
  });

  it('should reject an invalid ID token', async () => {
    authMock.verifyIdToken.mockRejectedValue(
      new Error('Invalid ID token'),
    );

    await expect(
      service.verifyIdToken('invalid-token'),
    ).rejects.toThrow('Invalid ID token');
  });

  it('should delete the Firebase app when the service is destroyed', async () => {
    await service.onModuleDestroy();

    expect(deleteApp).toHaveBeenCalledWith(appMock);
  });
});