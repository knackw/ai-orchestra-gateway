import { AuthLayout } from '@/components/auth/AuthLayout'
import { Metadata } from 'next'
import Link from 'next/link'
import { Info, ArrowRight } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { WaitlistForm } from '@/components/landing/WaitlistForm'

export const metadata: Metadata = {
  title: 'Registrieren | AI Legal Ops',
  description: 'Erstellen Sie ein AI Legal Ops Konto.',
}

export default function SignupPage() {
  return (
    <AuthLayout
      title="Geschlossene Beta"
      subtitle="Registrierung derzeit nicht möglich"
    >
      <div className="space-y-6">
        {/* Beta Notice */}
        <div className="rounded-lg border border-amber-300 bg-amber-50 p-4">
          <div className="flex items-start gap-3">
            <Info className="h-5 w-5 text-amber-600 mt-0.5 flex-shrink-0" />
            <div className="space-y-2">
              <p className="text-sm text-amber-800 font-medium">
                AI Legal Ops befindet sich derzeit in einer geschlossenen Beta-Phase.
              </p>
              <p className="text-sm text-amber-700">
                Die Registrierung neuer Benutzer ist vorübergehend nicht möglich.
                Wir arbeiten daran, die Plattform für den öffentlichen Start vorzubereiten.
              </p>
            </div>
          </div>
        </div>

        {/* Waitlist Form */}
        <WaitlistForm />

        {/* Already have account */}
        <div className="text-center">
          <p className="text-sm text-muted-foreground mb-4">
            Bereits ein Konto? Melden Sie sich an.
          </p>
          <Button asChild className="w-full">
            <Link href="/login">
              Zur Anmeldung
              <ArrowRight className="ml-2 h-4 w-4" />
            </Link>
          </Button>
        </div>

        {/* Back to home */}
        <div className="text-center">
          <Link
            href="/"
            className="text-sm text-muted-foreground hover:text-foreground transition-colors"
          >
            ← Zurück zur Startseite
          </Link>
        </div>
      </div>
    </AuthLayout>
  )
}
