import { MapPin, Phone, Mail, ArrowUpRight } from 'lucide-react';
import { EnquiryForm } from '@/components/enquiry-form';
import { address, additionalContactPhones, phoneHref, phoneNumber } from '@/data/healthcare';
export function Contact(){return <section className="section wide contact-grid" id="contact"><div id="branches"><span className="eyebrow">OUR CENTRAL CLINIC & OHC HUB</span><h2>Let’s build a<br/>healthier partnership.</h2><p>For your people, your plant and your peace of mind. Connect with our clinical and occupational healthcare team.</p><div className="contact-item"><MapPin/><div><h3>Vitthalapur, Ahmedabad</h3><p>{address}</p><a className="text-link" href="https://www.google.com/maps/search/?api=1&query=New+Shakti+Arcade+Vitthalapur+Gujarat" target="_blank" rel="noreferrer">Get directions <ArrowUpRight size={16}/></a></div></div><div className="contact-item"><Phone/><div><span className="eyebrow emergency-text">24x7 HELPLINE / EMERGENCY</span><a className="contact-phone" href={phoneHref}>{phoneNumber}</a>
{additionalContactPhones.length > 0 && (
  <div className="contact-extra-phones">
    {additionalContactPhones.map(({ number, href }) => (
      <a key={href} className="contact-phone contact-phone-secondary" href={href}>{number}</a>
    ))}
  </div>
)}</div></div><div className="contact-item"><Mail/><a className='email' href="mailto:info@aksharhealthcare.in">info@aksharhealthcare.in</a></div><p className="fine-print">Home blood sample collection and factory health camps are subject to location and team availability.</p></div><EnquiryForm/></section>}
