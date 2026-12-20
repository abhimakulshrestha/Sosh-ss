import { z } from 'zod';
export const signupDetails = z.object({
  full_name: z.string().trim().min(2).max(80),
  role: z.enum(['creator', 'brand', 'manager']),
  country: z.string().trim().min(2).max(80),
  company: z.string().trim().max(120),
  specialty: z.string().trim().min(2).max(100),
  organization_type: z.enum(['individual', 'brand', 'agency']),
}).strict().refine(value => value.role === 'creator' || value.company.length >= 2, 'Enter the name you work under.');
export function authMessage(error: { code?: string; message?: string }) {
  if (error.code === 'email_not_confirmed') return 'Confirm your email before signing in. You can resend the confirmation below.';
  if (error.code === 'over_email_send_rate_limit' || error.code === 'over_request_rate_limit') return 'Too many attempts. Wait a few minutes before requesting another email.';
  if (error.code === 'email_address_not_authorized' || /email.*not authorized|smtp|sending confirmation/i.test(error.message || '')) return 'Email delivery is unavailable. Please try again later; your account may still need confirmation.';
  return error.message || 'Unable to connect. Please try again.';
}
