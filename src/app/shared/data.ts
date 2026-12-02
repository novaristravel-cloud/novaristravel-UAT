import type {
  Category,
  Destination,
  HeroMedia,
  Inspiration,
  Testimonial,
  Trip,
  ValueProp,
} from './models/travel.models';
import { STITCH_MEDIA } from './stitch-media';

export type {
  Category,
  Destination,
  HeroMedia,
  Inspiration,
  Testimonial,
  Trip,
  ValueProp,
} from './models/travel.models';

export const HERO_MEDIA: HeroMedia = {
  image: '/assets/hero-banner.png',
  alt: 'Traveller watching sunset over the mountains, with hot air balloons',
};

export const CATEGORIES: Category[] = [
  {
    title: 'Honeymoon Bliss',
    description: 'Intimate escapes shaped around the two of you.',
    image: STITCH_MEDIA.categories.honeymoon,
  },
  {
    title: 'Family Journeys',
    description: 'Thoughtful itineraries that delight every generation.',
    image: STITCH_MEDIA.categories.family,
  },
  {
    title: 'Winter & Wellness',
    description: 'Alpine air, spa rituals, and restorative stillness.',
    image: STITCH_MEDIA.categories.wellness,
  },
  {
    title: 'Nature & Wildlife',
    description: 'Remote landscapes and encounters that stay with you.',
    image: STITCH_MEDIA.categories.wildlife,
  },
  {
    title: 'Culture & Heritage',
    description: 'Cities, craft, cuisine, and living traditions.',
    image: STITCH_MEDIA.categories.culture,
  },
  {
    title: 'Iconic Escapes',
    description: 'Landmark destinations with uncommon access.',
    image: STITCH_MEDIA.categories.iconic,
  },
];

export const DESTINATIONS: Destination[] = [
  {
    name: 'Switzerland',
    image: 'https://images.unsplash.com/photo-1531366936337-7c912a4589a7?auto=format&fit=crop&w=1400&q=80',
    featured: true,
  },
  {
    name: 'Maldives',
    image: 'https://images.unsplash.com/photo-1514282401047-d79a71a590e8?auto=format&fit=crop&w=900&q=80',
  },
  {
    name: 'Dubai',
    image: 'https://images.unsplash.com/photo-1512453979798-5ea266f8880c?auto=format&fit=crop&w=900&q=80',
  },
  {
    name: 'Sri Lanka',
    image: 'https://images.unsplash.com/photo-1588598198321-9735fd3aca84?auto=format&fit=crop&w=900&q=80',
  },
  {
    name: 'Japan',
    image: 'https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?auto=format&fit=crop&w=900&q=80',
  },
  {
    name: 'Mt. Fuji',
    image: 'https://images.unsplash.com/photo-1490806843957-31f4c9a91c65?auto=format&fit=crop&w=900&q=80',
  },
];

export const TRIPS: Trip[] = [
  {
    title: 'Stay in a Luxury Resort Near the Coast of Mauritius',
    description:
      'Private villas, lagoon mornings, and chef-led dinners overlooking the Indian Ocean.',
    image: 'https://images.unsplash.com/photo-1582719508461-905c673771fd?auto=format&fit=crop&w=1000&q=80',
    days: 7,
    price: '$12,450',
    tag: 'Beach & Sun',
  },
  {
    title: 'Alpine Retreat Across the Swiss Peaks',
    description:
      'Train journeys, mountain chalets, and spa evenings framed by snow-dusted ridgelines.',
    image: 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=1000&q=80',
    days: 8,
    price: '$14,200',
    tag: 'Winter Escape',
  },
  {
    title: 'Quiet Islands and Reef Days in the Maldives',
    description:
      'Overwater suites, sunrise paddles, and underwater dinners under a canopy of stars.',
    image: 'https://images.unsplash.com/photo-1573843981267-be1999ff37cd?auto=format&fit=crop&w=1000&q=80',
    days: 6,
    price: '$16,800',
    tag: 'Honeymoon',
  },
  {
    title: 'Cultural Immersion Through Kyoto and Beyond',
    description:
      'Temple mornings, tea ceremonies, and private guides through Kyoto’s oldest neighborhoods.',
    image: 'https://images.unsplash.com/photo-1528164344705-47542687000d?auto=format&fit=crop&w=1000&q=80',
    days: 10,
    price: '$11,900',
    tag: 'Culture',
  },
];

export const VALUE_PROPS: ValueProp[] = [
  {
    number: '01',
    title: 'Professional Guidance',
    description: 'Specialists who know the destinations intimately and design with intention.',
  },
  {
    number: '02',
    title: 'Seamless Logistics',
    description: 'Transfers, reservations, and timing handled quietly in the background.',
  },
  {
    number: '03',
    title: 'Tailored Experience',
    description: 'Every journey shaped around how you travel, not a fixed template.',
  },
  {
    number: '04',
    title: 'Authentic Access',
    description: 'Local hosts, private openings, and moments you cannot book online.',
  },
  {
    number: '05',
    title: 'Thoughtful Pace',
    description: 'Itineraries that leave room to linger, wander, and truly arrive.',
  },
  {
    number: '06',
    title: 'Always Supported',
    description: 'A dedicated team available before, during, and after your trip.',
  },
];

export const INSPIRATIONS: Inspiration[] = [
  {
    category: 'Honeymoon',
    title: 'Seven Quiet Islands Made for Two',
    image: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=800&q=80',
  },
  {
    category: 'Food & Travel',
    title: 'A Slow Food Tour Through Coastal Italy',
    image: 'https://images.unsplash.com/photo-1523906834658-6e24ef2386f9?auto=format&fit=crop&w=800&q=80',
  },
  {
    category: 'Adventure',
    title: 'Just a Boat: The Ultimate Yacht Week',
    image: 'https://images.unsplash.com/photo-1567899378494-47b22a2ae96a?auto=format&fit=crop&w=800&q=80',
  },
  {
    category: 'Culture',
    title: 'Hidden Courtyards and Craft in Marrakech',
    image: 'https://images.unsplash.com/photo-1489749798305-4fea3ae63d43?auto=format&fit=crop&w=800&q=80',
  },
];

export const TESTIMONIALS: Testimonial[] = [
  {
    quote:
      'Every detail felt intentional. From the first planning call to our final evening, Novaris made the trip feel effortless and deeply personal.',
    name: 'Amelia & James',
    location: 'Honeymoon, Maldives',
    avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=200&q=80',
  },
  {
    quote:
      'We travel often, but this was the first itinerary that truly matched how our family moves through the world. Unforgettable.',
    name: 'Priya Kapoor',
    location: 'Family Journey, Japan',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&q=80',
  },
];

export const SEARCH_TAGS = ['Solo', 'Honeymoon', 'Adventure', 'Family', 'Culture'] as const;