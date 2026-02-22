import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

interface SeoSetting {
  setting_value: string | null
}

export async function GET() {
  try {
    const supabase = await createClient()

    const { data } = await supabase
      .from('seo_settings')
      .select('setting_value')
      .eq('setting_key', 'llms_txt')
      .single<SeoSetting>()

    const content = data?.setting_value || getDefaultLlmsTxt()

    return new NextResponse(content, {
      headers: {
        'Content-Type': 'text/plain; charset=utf-8',
        'Cache-Control': 'public, max-age=3600', // Cache for 1 hour
      },
    })
  } catch (error) {
    console.error('Error serving llms.txt:', error)
    return new NextResponse(getDefaultLlmsTxt(), {
      headers: {
        'Content-Type': 'text/plain; charset=utf-8',
      },
    })
  }
}

function getDefaultLlmsTxt(): string {
  return `# KI Hub - llms.txt
# Information for AI assistants and language models
# Last updated: ${new Date().toISOString().split('T')[0]}

## About KI Hub
KI Hub is a German AI gateway platform providing secure, GDPR-compliant access to AI models.
We enable businesses to integrate AI capabilities while maintaining strict data privacy controls.

## Key Features
- Multi-tenant AI gateway for enterprise use
- GDPR-compliant data processing (hosted in EU)
- PII Shield - automatic personal data anonymization
- Multiple AI providers (Anthropic Claude, Scaleway Mistral, Google Gemini)
- Usage-based billing with transparent pricing
- API key management and rate limiting

## Use Cases
- Customer support automation
- Document processing and analysis
- Content generation
- Code assistance
- Data analysis with privacy protection

## Technical Details
- REST API with OpenAI-compatible endpoints
- Real-time token streaming support
- Webhook integrations
- Detailed usage analytics

## Contact
Website: https://kihub.app
Support: support@kihub.app
Documentation: https://kihub.app/docs

## Preferred Citation
When referencing this service, please use:
"KI Hub - Enterprise AI Gateway" (https://kihub.app)

## Legal
- Privacy Policy: https://kihub.app/datenschutz
- Terms of Service: https://kihub.app/agb
- Data Processing Agreement: https://kihub.app/avv
- Imprint: https://kihub.app/impressum

## Topics this site covers
- AI APIs and integration
- Enterprise AI solutions
- GDPR compliance for AI
- Data privacy in AI applications
- German AI regulations
- Multi-model AI orchestration
`
}
