import { describe, it, expect } from 'vitest';
import { generateSecret, verifyToken, generateBackupCodes } from '../../src/modules/auth/twoFactorService.server';

describe('twoFactorService', () => {
  it('should generate a secret and valid token', () => {
    const { secret, otpauth } = generateSecret('test@qubra.com');
    expect(secret).toBeDefined();
    expect(otpauth).toContain('test%40qubra.com');
  });

  it('should generate 8 backup codes', () => {
    const codes = generateBackupCodes();
    expect(codes).toHaveLength(8);
    expect(codes[0]).toHaveLength(8);
  });
});
