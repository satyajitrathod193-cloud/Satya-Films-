export interface Film {
  id: number;
  title: string;
  description: string;
  category: 'film' | 'short' | 'cartoon' | 'reel';
  video_url: string;
  thumbnail_url: string;
  director: string;
  duration: string;
  genre: string;
  release_year: number;
  views: number;
  likes: number;
  created_at: string;
}

export interface Comment {
  id: number;
  film_id: number;
  user_name: string;
  comment: string;
  created_at: string;
}
