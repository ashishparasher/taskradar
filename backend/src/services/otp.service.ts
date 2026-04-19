import { env } from '../config/env';
import { redis } from '../config/redis';
import twilio from 'twilio';

const twilioClient =
  env.TWILIO_ACCOUNT_SID && env.TWILIO_AUTH_TOKEN
    ? twilio(env.TWILIO_ACCOUNT_SID, env.TWILIO_AUTH_TOKEN)
    : null;

export const otpService = {
  async sendOtp(phone: string) {
    if (twilioClient && env.TWILIO_VERIFY_SERVICE_SID) {
      try {
        await twilioClient.verify.v2
          .services(env.TWILIO_VERIFY_SERVICE_SID)
          .verifications.create({ to: phone, channel: 'sms' });
        return { success: true };
      } catch (error) {
        console.error('Twilio OTP error:', error);
      }
    }

    // Dev Fallback
    const mockOtp = '123456';
    await redis.set(`otp:${phone}`, mockOtp, 'EX', 600); // 10 mins
    return { success: true, dev_otp: mockOtp };
  },

  async verifyOtp(phone: string, code: string) {
    if (twilioClient && env.TWILIO_VERIFY_SERVICE_SID) {
      try {
        const verification = await twilioClient.verify.v2
          .services(env.TWILIO_VERIFY_SERVICE_SID)
          .verificationChecks.create({ to: phone, code });
        return verification.status === 'approved';
      } catch (error) {
        console.error('Twilio Verify error:', error);
      }
    }

    const storedOtp = await redis.get(`otp:${phone}`);
    if (storedOtp === code) {
      await redis.del(`otp:${phone}`);
      return true;
    }

    return false;
  },
};
