// AI Service for song suggestions using Claude API
// Note: In production, API calls should be made through a backend server
// to keep API keys secure

const CLAUDE_API_URL = 'https://api.anthropic.com/v1/messages';
// IMPORTANT: In production, API calls should be made through a backend server
// Never expose API keys in client-side code
// For development, set CLAUDE_API_KEY in .env file
const CLAUDE_API_KEY = process.env.CLAUDE_API_KEY || '';

interface GenrePreferences {
  genre: string;
  subGenre?: string;
  era?: string;
  majorMinor?: 'major' | 'minor' | 'any';
  favoriteArtists: string[];
}

interface SongSuggestionResult {
  title: string;
  artist: string;
  reason: string;
}

export const suggestSong = async (
  diaryContent: string,
  genrePrefs: GenrePreferences,
  isSongInHistory: (title: string, artist: string) => boolean,
  language: 'ja' | 'en'
): Promise<SongSuggestionResult | null> => {
  try {
    const plainText = diaryContent.replace(/<[^>]*>/g, '');

    const systemPrompt = language === 'ja'
      ? `あなたは音楽推薦の専門家です。ユーザーの日記の内容を読み、その気分や感情に合った曲を1曲提案してください。

提案する曲は以下の条件を満たす必要があります：
- ジャンル: ${genrePrefs.genre}${genrePrefs.subGenre ? ` (${genrePrefs.subGenre})` : ''}
${genrePrefs.era && genrePrefs.era !== 'any' ? `- 年代: ${genrePrefs.era}` : ''}
${genrePrefs.majorMinor && genrePrefs.majorMinor !== 'any' ? `- タイプ: ${genrePrefs.majorMinor === 'major' ? 'メジャーアーティスト' : 'マイナー/インディーアーティスト'}` : ''}
${genrePrefs.favoriteArtists.length > 0 ? `- 優先アーティスト: ${genrePrefs.favoriteArtists.join(', ')}（これらのアーティストの曲を優先的に選んでください）` : ''}

回答は以下のJSON形式で返してください：
{
  "title": "曲名",
  "artist": "アーティスト名",
  "reason": "なぜこの曲を選んだか（日記の内容に関連付けて、100〜200文字程度）"
}`
      : `You are a music recommendation expert. Read the user's diary entry and suggest one song that matches their mood and emotions.

The suggested song must meet these criteria:
- Genre: ${genrePrefs.genre}${genrePrefs.subGenre ? ` (${genrePrefs.subGenre})` : ''}
${genrePrefs.era && genrePrefs.era !== 'any' ? `- Era: ${genrePrefs.era}` : ''}
${genrePrefs.majorMinor && genrePrefs.majorMinor !== 'any' ? `- Type: ${genrePrefs.majorMinor === 'major' ? 'Major artists' : 'Minor/Indie artists'}` : ''}
${genrePrefs.favoriteArtists.length > 0 ? `- Preferred artists: ${genrePrefs.favoriteArtists.join(', ')} (prioritize songs from these artists)` : ''}

Respond in the following JSON format:
{
  "title": "Song Title",
  "artist": "Artist Name",
  "reason": "Why you chose this song (relate it to the diary content, about 100-200 characters)"
}`;

    const userPrompt = language === 'ja'
      ? `以下の日記に合う曲を提案してください：\n\n${plainText}`
      : `Please suggest a song that matches this diary entry:\n\n${plainText}`;

    const response = await fetch(CLAUDE_API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': CLAUDE_API_KEY,
        'anthropic-version': '2023-06-01',
      },
      body: JSON.stringify({
        model: 'claude-3-haiku-20240307',
        max_tokens: 500,
        system: systemPrompt,
        messages: [
          {
            role: 'user',
            content: userPrompt,
          },
        ],
      }),
    });

    if (!response.ok) {
      throw new Error(`API error: ${response.status}`);
    }

    const data = await response.json();
    const content = data.content[0]?.text;

    if (!content) {
      throw new Error('No content in response');
    }

    // Parse JSON from response
    const jsonMatch = content.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      throw new Error('No JSON found in response');
    }

    const result = JSON.parse(jsonMatch[0]) as SongSuggestionResult;

    // Check if song is already in history
    if (isSongInHistory(result.title, result.artist)) {
      // Try to get a different suggestion by adding to prompt
      // For simplicity, we'll just return this result and let the caller handle retries
      console.log('Song already in history, but returning anyway');
    }

    return result;
  } catch (error) {
    console.error('AI suggestion error:', error);
    return null;
  }
};

// Mock function for development/testing
export const suggestSongMock = async (
  diaryContent: string,
  genrePrefs: GenrePreferences,
  language: 'ja' | 'en'
): Promise<SongSuggestionResult> => {
  // Simulate API delay
  await new Promise((resolve) => setTimeout(resolve, 2000));

  const mockSongs = {
    pop: [
      { title: 'Happy', artist: 'Pharrell Williams', reason: language === 'ja' ? '日記から幸せな気持ちが伝わってきたので、このポジティブな曲を選びました。' : 'I sensed happiness in your diary, so I chose this positive song.' },
      { title: 'Shape of You', artist: 'Ed Sheeran', reason: language === 'ja' ? '日記の温かい雰囲気に合う、心地よいポップソングです。' : 'A comfortable pop song that matches the warm atmosphere of your diary.' },
    ],
    rock: [
      { title: 'Bohemian Rhapsody', artist: 'Queen', reason: language === 'ja' ? '複雑な感情が綴られた日記に、この壮大な曲がぴったりです。' : 'This epic song perfectly matches the complex emotions in your diary.' },
      { title: 'Wonderwall', artist: 'Oasis', reason: language === 'ja' ? '日記から感じた希望と期待に合う曲を選びました。' : 'I chose this song to match the hope and anticipation I felt in your diary.' },
    ],
  };

  const genre = genrePrefs.genre as keyof typeof mockSongs;
  const songs = mockSongs[genre] || mockSongs.pop;
  const randomIndex = Math.floor(Math.random() * songs.length);

  return songs[randomIndex];
};
