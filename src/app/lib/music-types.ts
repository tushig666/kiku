
export interface Song {
  id: string;
  title: string;
  artistId: string;
  artistName: string;
  albumId?: string;
  coverUrl: string;
  audioUrl: string;
  duration?: number;
  genre?: string;
  playCount: number;
  likeCount: number;
  createdAt: string;
}

export interface Artist {
  id: string;
  name: string;
  avatarUrl?: string;
  bannerUrl?: string;
  bio?: string;
  verified: boolean;
  followerCount: number;
}

export interface Album {
  id: string;
  title: string;
  artistId: string;
  coverUrl: string;
  releaseDate: string;
}

export interface Playlist {
  id: string;
  ownerId: string;
  title: string;
  description?: string;
  coverUrl?: string;
  songIds: string[];
}
