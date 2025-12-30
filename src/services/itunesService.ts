// iTunes Search API Service
// Used for getting album artwork and preview URLs

const ITUNES_API_URL = 'https://itunes.apple.com/search';

interface iTunesSearchResult {
  trackId: number;
  trackName: string;
  artistName: string;
  collectionName: string;
  artworkUrl100: string;
  previewUrl: string;
  trackViewUrl: string;
}

interface iTunesSearchResponse {
  resultCount: number;
  results: iTunesSearchResult[];
}

export const searchSong = async (
  title: string,
  artist: string
): Promise<iTunesSearchResult | null> => {
  try {
    const query = encodeURIComponent(`${title} ${artist}`);
    const url = `${ITUNES_API_URL}?term=${query}&media=music&entity=song&limit=5`;

    const response = await fetch(url);

    if (!response.ok) {
      throw new Error(`iTunes API error: ${response.status}`);
    }

    const data: iTunesSearchResponse = await response.json();

    if (data.resultCount === 0) {
      return null;
    }

    // Try to find exact match first
    const exactMatch = data.results.find(
      (result) =>
        result.trackName.toLowerCase() === title.toLowerCase() &&
        result.artistName.toLowerCase().includes(artist.toLowerCase())
    );

    if (exactMatch) {
      return exactMatch;
    }

    // Return first result as fallback
    return data.results[0];
  } catch (error) {
    console.error('iTunes search error:', error);
    return null;
  }
};

export const getHighResArtwork = (artworkUrl: string, size: number = 600): string => {
  // iTunes artwork URLs can be modified to get different sizes
  // Default is 100x100, we want larger
  return artworkUrl.replace('100x100', `${size}x${size}`);
};

export const generateShareUrl = (
  title: string,
  artist: string,
  service: 'spotify' | 'appleMusic' | 'youtubeMusic'
): string => {
  const query = encodeURIComponent(`${title} ${artist}`);

  switch (service) {
    case 'spotify':
      return `https://open.spotify.com/search/${query}`;
    case 'appleMusic':
      return `https://music.apple.com/search?term=${query}`;
    case 'youtubeMusic':
      return `https://music.youtube.com/search?q=${query}`;
    default:
      return '';
  }
};
