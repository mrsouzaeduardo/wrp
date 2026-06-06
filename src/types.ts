export interface PortfolioItem {
  id: string;
  title: string;
  category: string;
  location: string;
  area: string;
  imageUrl: string;
  description: string;
  highlights: string[];
}

export interface PortfolioCategory {
  id: string;
  name: string;
}

export interface Review {
  id: string;
  name: string;
  role: string;
  text: string;
  rating: number;
}

export interface AboutContent {
  subtitle: string;
  title: string;
  paragraph1: string;
  paragraph2: string;
  paragraph3: string;
  quote: string;
  quoteAuthor: string;
}
