import { NextResponse } from 'next/server';
import gplay from 'google-play-scraper';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const appId = searchParams.get('appId');

  if (!appId) {
    return NextResponse.json({ error: 'Missing appId query parameter' }, { status: 400 });
  }

  try {
    // Fetch top 100 recent reviews using the Node.js scraper
    const response = await gplay.reviews({
      appId: appId,
      sort: (gplay.sort as any).NEWEST,
      num: 150,
    });

    const reviews = response.data || [];

    // Filter to only capture negative reviews (1 and 2 stars)
    // and prefer reviews with some text length
    const negativeReviews = reviews.filter((r: any) => r.score <= 2 && r.text && r.text.length > 15);

    // Format them for our frontend
    const formattedReviews = negativeReviews.slice(0, 30).map((r: any) => ({
      id: r.id,
      userName: r.userName,
      text: r.text,
      score: r.score,
      date: new Date(r.date).toLocaleDateString(),
    }));

    return NextResponse.json({ reviews: formattedReviews });
  } catch (error: any) {
    console.error('Scraper Error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch reviews from Play Store. Check the App ID.' },
      { status: 500 }
    );
  }
}
