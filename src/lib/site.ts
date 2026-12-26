export const site = {
  name: 'VoyaAfrika',
  legalName: 'VOYAAFRIKA TRAVEL SOLUTIONS',
  tagline: 'Explore Africa | Discover the World.',
  description:
    'Discover destinations, compare travel options and plan unforgettable journeys with VoyaAfrika.',
}

export type NavItem = { label: string; href: string }

export const mainNav: NavItem[] = [
  { label: 'Home', href: '/' },
  { label: 'Flights', href: '/flights' },
  { label: 'Hotels', href: '/hotels' },
  { label: 'Tours', href: '/tours' },
  { label: 'Vacations', href: '/vacations' },
  { label: 'Airport Transfers', href: '/airport-transfers' },
  { label: 'Visa Services', href: '/visa-services' },
  { label: 'Trip Tracker', href: '/trip-tracker' },
  { label: 'Travel Blog', href: '/blog' },
  { label: 'Support', href: '/support' },
]

export const companyNav: NavItem[] = [
  { label: 'About Us', href: '/about' },
  { label: 'Contact Us', href: '/contact' },
  { label: 'FAQs', href: '/faqs' },
  { label: 'Travel Blog', href: '/blog' },
]

export const legalNav: NavItem[] = [
  { label: 'Privacy Policy', href: '/legal/privacy-policy' },
  { label: 'Terms and Conditions', href: '/legal/terms-and-conditions' },
  { label: 'Refund and Cancellation Policy', href: '/legal/refund-and-cancellation' },
  { label: 'Booking Conditions', href: '/legal/booking-conditions' },
]
