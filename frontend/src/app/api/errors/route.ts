import { NextRequest, NextResponse } from 'next/server';

/**
 * API Endpoint: POST /api/errors
 * 
 * Handles client-side error reports
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    
    const { errors } = body;
    
    if (!errors || !Array.isArray(errors)) {
      return NextResponse.json(
        { error: 'Invalid payload: expected { errors: [...] }' },
        { status: 400 }
      );
    }
    
    // Process each error
    for (const error of errors) {
      // Log error (in production, store in database or send to error tracking service)
      console.error('[Client Error]', JSON.stringify({
        level: error.level,
        message: error.message?.slice(0, 500),
        url: error.url,
        sessionId: error.sessionId,
        metadata: error.metadata,
        timestamp: error.timestamp,
      }));
      
      // TODO: Send to external service (Sentry, etc.)
      // await sendToSentry(error);
      
      // TODO: Store in Supabase for analytics
      // await supabase.from('error_logs').insert({
      //   level: error.level,
      //   message: error.message,
      //   stack_trace: error.stackTrace,
      //   url: error.url,
      //   session_id: error.sessionId,
      //   metadata: error.metadata,
      //   created_at: error.timestamp,
      // });
    }
    
    return NextResponse.json({ 
      success: true,
      received: errors.length,
    });
  } catch (error) {
    console.error('[Error API Error]', error);
    return NextResponse.json(
      { error: 'Failed to process errors' },
      { status: 500 }
    );
  }
}
