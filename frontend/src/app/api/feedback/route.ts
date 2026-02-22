import { NextRequest, NextResponse } from 'next/server';

/**
 * API Endpoint: POST /api/feedback
 * 
 * Handles user feedback submissions (bugs, features, questions)
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    
    const { type, rating, subject, message, email, page, userAgent, timestamp } = body;
    
    // Validate required fields
    if (!subject || !message || !type) {
      return NextResponse.json(
        { error: 'Missing required fields: type, subject, message' },
        { status: 400 }
      );
    }
    
    // Log feedback (in production, store in database)
    console.log('[Feedback]', JSON.stringify({
      type,
      rating,
      subject,
      message: message.slice(0, 200), // Truncate for logging
      email: email ? '[PROVIDED]' : undefined,
      page,
      userAgent: userAgent?.slice(0, 100),
      timestamp,
    }));
    
    // TODO: Store in Supabase
    // const supabase = createClient();
    // await supabase.from('feedback').insert({
    //   type,
    //   rating,
    //   subject,
    //   message,
    //   email,
    //   page,
    //   user_agent: userAgent,
    //   created_at: timestamp || new Date().toISOString(),
    // });
    
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('[Feedback API Error]', error);
    return NextResponse.json(
      { error: 'Failed to process feedback' },
      { status: 500 }
    );
  }
}
