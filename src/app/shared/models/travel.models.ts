export interface Category {
  title: string;
  description: string;
  image: string;
}

export interface Destination {
  name: string;
  image: string;
  featured?: boolean;
}

export interface Trip {
  title: string;
  description: string;
  image: string;
  days: number;
  price: string;
  tag: string;
}

export interface Inspiration {
  category: string;
  title: string;
  image: string;
}

export interface ValueProp {
  number: string;
  title: string;
  description: string;
}

export interface Testimonial {
  quote: string;
  name: string;
  location: string;
  avatar: string;
}

export interface HeroMedia {
  image: string;
  alt?: string;
}

export interface TripSearchRequest {
  destination: string;
  travelDate: string;
  travellers: string;
}

export interface TripSearchResult {
  message?: string;
  items?: Trip[];
}