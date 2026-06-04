import { authenticator } from '@otplib/preset-default';
import QRCode from 'qrcode';

export const generateSecret = (email: string) => {
  const secret = authenticator.generateSecret();
  const otpauth = authenticator.keyuri(email, 'Qubra', secret);
  return { secret, otpauth };
};

export const generateQRCode = async (otpauth: string) => {
  return await QRCode.toDataURL(otpauth);
};

export const verifyToken = (token: string, secret: string) => {
  return authenticator.verify({ token, secret });
};

export const generateBackupCodes = () => {
  const codes = [];
  for (let i = 0; i < 8; i++) {
    codes.push(Math.random().toString(36).substring(2, 10).toUpperCase());
  }
  return codes;
};
