import { z } from 'zod';
import nodemailer from 'nodemailer';
import { apiError, json, withApi } from '@/lib/api.server';
import { clientIdentifier, createRateLimiter } from '@/lib/rate-limit.server';

const limit = createRateLimiter({ maxRequests: 5, windowSeconds: 300 });
const mailbox = 'info@aksharhealthcare.in';

const enquirySchema = z.object({
	name: z.string().trim().min(3).max(120),
	phone: z.string().regex(/^\+[1-9][0-9]{7,14}$/),
	email: z.union([z.literal(''), z.email().max(254)]),
	company: z.string().trim().max(200),
	enquiry_type: z.enum(['OHC partnership', 'Diagnostic enquiry']),
	collection_mode: z.enum(['', 'Clinic visit', 'Home sample collection', 'Factory health camp']),
	message: z.string().trim().max(2500),
	consent: z.literal(true),
}).refine(data => data.enquiry_type !== 'OHC partnership' || data.company.length > 0);

export const action = withApi(async ({ request }) => {
	if (request.method !== 'POST') return apiError(405, 'Method not allowed');
	if (!(await limit(clientIdentifier(request)))) return apiError(429, 'Too many enquiries. Please try again later.');
	const parsed = enquirySchema.safeParse(await request.json().catch(() => null));
	if (!parsed.success) return apiError(400, 'Invalid enquiry details');

	const password = process.env.ENQUIRY_SMTP_PASSWORD;
	if (!password) return apiError(503, 'Enquiry email is unavailable');

	const enquiry = parsed.data;
	const transport = nodemailer.createTransport({
		host: 'smtp.hostinger.com',
		port: 465,
		secure: true,
		auth: { user: mailbox, pass: password },
		connectionTimeout: 10000,
		greetingTimeout: 10000,
		socketTimeout: 15000,
	});
	try {
		const result = await transport.sendMail({
			from: mailbox,
			to: mailbox,
			subject: `Website enquiry - ${enquiry.enquiry_type}`,
			...(enquiry.email ? { replyTo: enquiry.email } : {}),
			text: [
				`Name: ${enquiry.name}`,
				`Phone: ${enquiry.phone}`,
				enquiry.email && `Email: ${enquiry.email}`,
				enquiry.company && `Company: ${enquiry.company}`,
				enquiry.collection_mode && `Collection preference: ${enquiry.collection_mode}`,
				enquiry.message && `\nMessage:\n${enquiry.message}`,
			].filter(Boolean).join('\n'),
		});
		if (!result.accepted.length) return apiError(502, 'Enquiry email could not be sent');
		return json({ ok: true });
	} catch {
		return apiError(502, 'Enquiry email could not be sent');
	}
});
