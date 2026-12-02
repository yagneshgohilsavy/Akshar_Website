export const heroImage = '/images/hero-doctor.png';
export const clinicImage = '/images/clinic-care.png';
export const address = 'Shop No. 38/39, New Shakti Arcade, Vitthalapur - 382130, Mandal, Ahmedabad, Gujarat.';
export const phoneNumber = '+91 8490891188';
const toPhoneHref = (number: string) => `tel:${number.replace(/[^+\d]/g, '')}`;
export const phoneHref = toPhoneHref(phoneNumber);
const additionalPhoneSlots = [
  { number: '+91 9099941978', name: 'Kalpesh Doshi' }, // Second number (+91 XXXXX XXXXX) and optional name.
  { number: '+91 9904194903', name: 'Sandip Amodwala' }, // Third number (+91 XXXXX XXXXX) and optional name.
];

export const additionalContactPhones = additionalPhoneSlots
  .map(({ number, name }) => ({ number: number.trim(), name: name.trim() }))
  .filter(({ number }) => number)
  .map(contact => ({ ...contact, href: toPhoneHref(contact.number) }));
export const catalogueImages: Record<string, string> = {
 'Specialized Biomarker Diagnostic Screening': '/images/biomarker-screening.png',
 'Urgent Care Illness Consultation': '/images/urgent-care.png',
 'DOT Physical Examination': '/images/drugs-and-alcohol.jpg',
 'Drugs and Alcohol Examination': '/images/drugs-and-alcohol.jpg',
 'Workplace Drug & Alcohol Screening': '/images/workplace-screening.png',
 'Annual Executive Health Assessment': '/images/executive-assessment.png',
 'Pre-Employment Health Screening': '/images/pre-employment.png',
 'Routine Urine Analysis': '/images/urine-analysis.png',
 'Comprehensive Blood Panel': '/images/blood-panel.png',
 'Primary Care Consultation': '/images/primary-care.png',
};
export const statutoryForms = [
 ['Form No. 15', 'Young persons & fitness register', 'Pre-work physical evaluation and record-keeping for young workers and apprentices before machinery operation. Sections 68, 69 & 73.'],
 ['Form No. 16', 'Accidents & dangerous occurrences', 'Rapid clinical incident logging, trauma records and statutory intimation documentation for the Factory Inspectorate.'],
 ['Form No. 32', 'Health register', 'Continuous health surveillance, exposure logs, toxicological findings and ongoing fitness for hazardous processes. Sections 41-C & 41-F.'],
 ['Form No. 33', 'Fitness for hazardous processes', 'Medical fitness certification by authorized Factory Medical Officers / Certifying Surgeons for chemical, noise or dust operations.'],
 ['Form No. 31 & 31-A', 'Cumulative health records', 'Long-term medical archives for cumulative exposure to dust, silica, asbestos, noise and solvents.'],
 ['Form O', 'Periodic medical examination', 'Standardized comprehensive health surveillance profiles for industrial and mining operations.'],
 ['Form No. 11 & 12', 'Adult workers & overtime logs', 'Alignment of employee duty shifts, overtime and exemption logs with physical medical clearances.']
];
