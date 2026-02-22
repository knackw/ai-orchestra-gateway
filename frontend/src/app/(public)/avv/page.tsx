'use client'

import Link from 'next/link';

// Metadata moved to layout or separate generateMetadata function for client components

export default function AVVPage() {
  const lastUpdated = '04.01.2026';

  return (
    <div className="container mx-auto max-w-4xl py-12">
      {/* Header */}
      <div className="mb-8 border-b pb-8">
        <h1 className="mb-4 text-4xl font-bold">
          Auftragsverarbeitungsvertrag (AVV)
        </h1>
        <p className="mb-2 text-sm text-muted-foreground">
          Gemäß Art. 28 DSGVO
        </p>
        <p className="text-sm text-muted-foreground">
          Zuletzt aktualisiert: {lastUpdated}
        </p>
      </div>

      {/* Download/Accept Section */}
      <div className="mb-8 rounded-lg border bg-primary/5 p-6">
        <h2 className="mb-2 text-lg font-semibold">Digitaler AVV-Abschluss</h2>
        <p className="mb-4 text-sm text-muted-foreground">
          Dieser Auftragsverarbeitungsvertrag wird automatisch mit Ihrer Registrierung
          wirksam. Sie können den Vertrag jederzeit herunterladen und archivieren.
        </p>
        <div className="flex gap-4">
          <button className="rounded-md bg-primary px-4 py-2 text-sm text-primary-foreground hover:bg-primary/90">
            AVV als PDF herunterladen
          </button>
          <button className="rounded-md border px-4 py-2 text-sm hover:bg-muted">
            Signierte Version anfordern
          </button>
        </div>
      </div>

      {/* Table of Contents */}
      <div className="mb-12 rounded-lg border bg-muted/50 p-6">
        <h2 className="mb-4 text-lg font-semibold">Inhaltsverzeichnis</h2>
        <nav className="space-y-2" aria-label="Inhaltsverzeichnis">
          <a href="#gegenstand" className="block text-sm text-primary hover:underline">
            1. Gegenstand und Dauer
          </a>
          <a href="#zweck" className="block text-sm text-primary hover:underline">
            2. Art und Zweck der Verarbeitung
          </a>
          <a href="#datenarten" className="block text-sm text-primary hover:underline">
            3. Art der personenbezogenen Daten
          </a>
          <a href="#kategorien" className="block text-sm text-primary hover:underline">
            4. Kategorien betroffener Personen
          </a>
          <a href="#pflichten" className="block text-sm text-primary hover:underline">
            5. Pflichten des Auftragsverarbeiters
          </a>
          <a href="#tom" className="block text-sm text-primary hover:underline">
            6. Technische und organisatorische Maßnahmen
          </a>
          <a href="#unterauftragnehmer" className="block text-sm text-primary hover:underline">
            7. Unterauftragnehmer
          </a>
          <a href="#rechte" className="block text-sm text-primary hover:underline">
            8. Rechte der betroffenen Personen
          </a>
          <a href="#loeschung" className="block text-sm text-primary hover:underline">
            9. Löschung und Rückgabe
          </a>
          <a href="#nachweis" className="block text-sm text-primary hover:underline">
            10. Nachweispflichten
          </a>
          <a href="#ki-regelungen" className="block text-sm text-primary hover:underline">
            11. KI-spezifische Regelungen (EU AI Act)
          </a>
        </nav>
      </div>

      {/* Content */}
      <article className="prose prose-slate max-w-none dark:prose-invert">
        <div className="mb-8 rounded-lg border bg-muted/30 p-6">
          <h3 className="mb-2 text-lg font-semibold">Vertragsparteien</h3>
          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <p className="mb-1 text-sm font-semibold">Auftraggeber (Verantwortlicher)</p>
              <p className="text-sm text-muted-foreground">
                Der registrierte Kunde gemäß
                <br />
                den bei der Registrierung angegebenen Daten
              </p>
            </div>
            <div>
              <p className="mb-1 text-sm font-semibold">Auftragnehmer (Auftragsverarbeiter)</p>
              <p className="text-sm text-muted-foreground">
                AI Legal Ops GmbH
                <br />
                Musterstraße 123
                <br />
                10115 Berlin, Deutschland
              </p>
            </div>
          </div>
        </div>

        <section id="gegenstand" className="mb-8">
          <h2 className="mb-4 text-2xl font-bold">1. Gegenstand und Dauer</h2>

          <h3 className="mb-2 text-xl font-semibold">1.1 Gegenstand</h3>
          <p>
            Dieser Vertrag regelt die Rechte und Pflichten der Vertragsparteien bei der
            Verarbeitung personenbezogener Daten im Rahmen der Nutzung des AI Legal Ops
            Gateway (nachfolgend &quot;Plattform&quot;). Der Auftragnehmer verarbeitet personenbezogene
            Daten ausschließlich im Auftrag und nach Weisung des Auftraggebers.
          </p>

          <h3 className="mb-2 text-xl font-semibold">1.2 Dauer</h3>
          <p>
            Dieser Vertrag tritt mit der Registrierung des Auftraggebers in Kraft und endet
            automatisch mit der Beendigung des Hauptvertrages (Nutzungsvertrag). Die
            Bestimmungen zur Löschung und Rückgabe von Daten gelten auch nach Vertragsende
            fort.
          </p>

          <h3 className="mb-2 text-xl font-semibold">1.3 Rangfolge</h3>
          <p>
            Dieser AVV ist Bestandteil des Hauptvertrages und geht den Regelungen in den AGB
            vor, soweit datenschutzrechtliche Fragen betroffen sind.
          </p>
        </section>

        <section id="zweck" className="mb-8">
          <h2 className="mb-4 text-2xl font-bold">2. Art und Zweck der Verarbeitung</h2>

          <h3 className="mb-2 text-xl font-semibold">2.1 Verarbeitungstätigkeiten</h3>
          <p>
            Der Auftragnehmer verarbeitet personenbezogene Daten für folgende Zwecke:
          </p>
          <ul>
            <li>
              <strong>API-Gateway-Dienste:</strong> Weiterleitung von API-Anfragen an
              KI-Provider
            </li>
            <li>
              <strong>Privacy Shield:</strong> Erkennung und Pseudonymisierung von PII
              (personenbezogene Daten) vor der Weiterleitung
            </li>
            <li>
              <strong>Nutzungsverwaltung:</strong> Abrechnung, Credit-Management,
              Nutzungsstatistiken
            </li>
            <li>
              <strong>Logging und Monitoring:</strong> Protokollierung von API-Anfragen
              für Fehleranalyse und Sicherheit
            </li>
            <li>
              <strong>Technischer Support:</strong> Fehleranalyse und Kundenbetreuung
            </li>
          </ul>

          <h3 className="mb-2 text-xl font-semibold">2.2 Ort der Verarbeitung</h3>
          <p>
            Die Verarbeitung erfolgt in Rechenzentren innerhalb der Europäischen Union:
          </p>
          <ul>
            <li>Primärer Standort: Frankfurt am Main, Deutschland</li>
            <li>Backup-Standort: Paris, Frankreich</li>
            <li>Datenbank: Supabase (EU-Region)</li>
          </ul>
        </section>

        <section id="datenarten" className="mb-8">
          <h2 className="mb-4 text-2xl font-bold">3. Art der personenbezogenen Daten</h2>
          <p>
            Folgende Kategorien personenbezogener Daten werden verarbeitet:
          </p>

          <h3 className="mb-2 text-xl font-semibold">3.1 Bestandsdaten des Auftraggebers</h3>
          <ul>
            <li>Firmenname / Name</li>
            <li>Adresse</li>
            <li>Kontaktperson</li>
            <li>E-Mail-Adresse</li>
            <li>Telefonnummer</li>
          </ul>

          <h3 className="mb-2 text-xl font-semibold">3.2 Nutzungsdaten</h3>
          <ul>
            <li>Benutzername / User-ID</li>
            <li>API-Keys und Zugangstoken</li>
            <li>Zeitstempel der API-Nutzung</li>
            <li>IP-Adressen</li>
            <li>Nutzungsstatistiken (Credits, Anfragen)</li>
          </ul>

          <h3 className="mb-2 text-xl font-semibold">3.3 Inhaltsdaten (vom Auftraggeber übermittelt)</h3>
          <ul>
            <li>API-Request-Payloads (Textinhalte, Prompts)</li>
            <li>API-Response-Daten (KI-generierte Antworten)</li>
            <li>Ggf. darin enthaltene personenbezogene Daten der Endnutzer des Auftraggebers</li>
          </ul>
          <p>
            <strong>Hinweis:</strong> Der Auftragnehmer wendet Privacy-Shield-Technologie an,
            um PII in Inhaltsdaten automatisch zu erkennen und zu pseudonymisieren, bevor
            diese an Unterauftragnehmer (KI-Provider) weitergeleitet werden.
          </p>

          <h3 className="mb-2 text-xl font-semibold">3.4 Zahlungsdaten</h3>
          <ul>
            <li>Rechnungsadresse</li>
            <li>Zahlungsinformationen (über Zahlungsdienstleister verarbeitet)</li>
          </ul>
        </section>

        <section id="kategorien" className="mb-8">
          <h2 className="mb-4 text-2xl font-bold">4. Kategorien betroffener Personen</h2>
          <ul>
            <li>
              <strong>Mitarbeiter des Auftraggebers:</strong> Nutzer, Administratoren
            </li>
            <li>
              <strong>Endnutzer des Auftraggebers:</strong> Personen, deren Daten vom
              Auftraggeber über die Plattform verarbeitet werden
            </li>
            <li>
              <strong>Geschäftspartner des Auftraggebers:</strong> Soweit deren Daten
              übermittelt werden
            </li>
          </ul>
        </section>

        <section id="pflichten" className="mb-8">
          <h2 className="mb-4 text-2xl font-bold">5. Pflichten des Auftragsverarbeiters</h2>

          <h3 className="mb-2 text-xl font-semibold">5.1 Weisungsgebundenheit</h3>
          <p>
            Der Auftragnehmer verarbeitet personenbezogene Daten ausschließlich nach den
            dokumentierten Weisungen des Auftraggebers. Die Nutzung der Plattform gemäß den
            AGB und dieser AVV gilt als dokumentierte Weisung.
          </p>
          <p>
            Der Auftragnehmer informiert den Auftraggeber unverzüglich, wenn er der Ansicht
            ist, dass eine Weisung gegen datenschutzrechtliche Vorschriften verstößt.
          </p>

          <h3 className="mb-2 text-xl font-semibold">5.2 Vertraulichkeit</h3>
          <p>
            Der Auftragnehmer verpflichtet sich, die Vertraulichkeit personenbezogener Daten
            zu wahren. Alle mit der Verarbeitung betrauten Personen wurden auf die
            Vertraulichkeit verpflichtet oder unterliegen einer entsprechenden gesetzlichen
            Verschwiegenheitspflicht.
          </p>

          <h3 className="mb-2 text-xl font-semibold">5.3 Datensicherheit</h3>
          <p>
            Der Auftragnehmer trifft alle erforderlichen technischen und organisatorischen
            Maßnahmen gemäß Art. 32 DSGVO, um ein dem Risiko angemessenes Schutzniveau zu
            gewährleisten (siehe Abschnitt 6).
          </p>

          <h3 className="mb-2 text-xl font-semibold">5.4 Unterstützungspflichten</h3>
          <p>
            Der Auftragnehmer unterstützt den Auftraggeber bei:
          </p>
          <ul>
            <li>
              Der Beantwortung von Anträgen betroffener Personen auf Wahrnehmung ihrer Rechte
              (Auskunft, Berichtigung, Löschung, etc.)
            </li>
            <li>
              Der Einhaltung der Pflichten aus Art. 32-36 DSGVO (Sicherheit, Meldung von
              Datenschutzverletzungen, Datenschutz-Folgenabschätzung)
            </li>
          </ul>

          <h3 className="mb-2 text-xl font-semibold">5.5 Meldung von Datenschutzverletzungen</h3>
          <p>
            Der Auftragnehmer meldet dem Auftraggeber unverzüglich (innerhalb von 24 Stunden)
            jede Verletzung des Schutzes personenbezogener Daten und stellt alle erforderlichen
            Informationen zur Verfügung, damit der Auftraggeber seiner Meldepflicht gemäß
            Art. 33 DSGVO nachkommen kann.
          </p>
        </section>

        <section id="tom" className="mb-8">
          <h2 className="mb-4 text-2xl font-bold">
            6. Technische und organisatorische Maßnahmen (TOM)
          </h2>
          <p>
            Der Auftragnehmer hat folgende technische und organisatorische Maßnahmen gemäß
            Art. 32 DSGVO implementiert:
          </p>

          <h3 className="mb-2 text-xl font-semibold">6.1 Vertraulichkeit (Art. 32 Abs. 1 lit. b DSGVO)</h3>
          <ul>
            <li>
              <strong>Zutrittskontrolle:</strong> Physische Sicherung der Rechenzentren durch
              zertifizierte Hosting-Provider (ISO 27001)
            </li>
            <li>
              <strong>Zugangskontrolle:</strong> Authentifizierung via Benutzername/Passwort,
              Optional: Zwei-Faktor-Authentifizierung (2FA)
            </li>
            <li>
              <strong>Zugriffskontrolle:</strong> Rollenbasierte Zugriffskontrolle (RBAC),
              Least-Privilege-Prinzip
            </li>
            <li>
              <strong>Trennungskontrolle:</strong> Multi-Tenant-Architektur mit strikter
              Datenisolierung (Row Level Security)
            </li>
          </ul>

          <h3 className="mb-2 text-xl font-semibold">6.2 Integrität (Art. 32 Abs. 1 lit. b DSGVO)</h3>
          <ul>
            <li>
              <strong>Weitergabekontrolle:</strong> TLS 1.3 Verschlüsselung für alle
              Datenübertragungen
            </li>
            <li>
              <strong>Eingabekontrolle:</strong> Audit-Logging aller relevanten Operationen,
              unveränderliche Log-Einträge
            </li>
          </ul>

          <h3 className="mb-2 text-xl font-semibold">6.3 Verfügbarkeit (Art. 32 Abs. 1 lit. b DSGVO)</h3>
          <ul>
            <li>
              <strong>Verfügbarkeitskontrolle:</strong> Redundante Systeme, automatische
              Failover-Mechanismen
            </li>
            <li>
              <strong>Datensicherung:</strong> Tägliche automatisierte Backups,
              verschlüsselte Speicherung, geografisch getrennte Backup-Standorte
            </li>
            <li>
              <strong>Wiederherstellung:</strong> Disaster Recovery Plan, RTO: 4 Stunden,
              RPO: 24 Stunden
            </li>
          </ul>

          <h3 className="mb-2 text-xl font-semibold">6.4 Belastbarkeit (Art. 32 Abs. 1 lit. b DSGVO)</h3>
          <ul>
            <li>
              <strong>Monitoring:</strong> 24/7 Überwachung der Systemverfügbarkeit und
              Sicherheitsereignisse
            </li>
            <li>
              <strong>Incident Response:</strong> Dokumentiertes Verfahren zur Behandlung
              von Sicherheitsvorfällen
            </li>
          </ul>

          <h3 className="mb-2 text-xl font-semibold">6.5 Datenschutz durch Technik</h3>
          <ul>
            <li>
              <strong>Privacy Shield:</strong> Automatische Erkennung und Pseudonymisierung
              von PII vor Weiterleitung an KI-Provider
            </li>
            <li>
              <strong>Datenminimierung:</strong> Nur notwendige Daten werden verarbeitet
            </li>
            <li>
              <strong>Verschlüsselung:</strong> Sensitive Daten werden verschlüsselt
              gespeichert (AES-256)
            </li>
          </ul>

          <h3 className="mb-2 text-xl font-semibold">6.6 Verfahren zur Überprüfung</h3>
          <ul>
            <li>Jährliche interne Audits der TOM</li>
            <li>Penetrationstests durch externe Sicherheitsexperten</li>
            <li>Regelmäßige Überprüfung und Aktualisierung der Sicherheitsmaßnahmen</li>
          </ul>
        </section>

        <section id="unterauftragnehmer" className="mb-8">
          <h2 className="mb-4 text-2xl font-bold">7. Unterauftragnehmer</h2>

          <h3 className="mb-2 text-xl font-semibold">7.1 Einwilligung</h3>
          <p>
            Der Auftraggeber erteilt dem Auftragnehmer die generelle Genehmigung, weitere
            Auftragsverarbeiter (Unterauftragnehmer) einzusetzen. Der Auftragnehmer informiert
            den Auftraggeber über beabsichtigte Änderungen mit einer Frist von 30 Tagen.
          </p>

          <h3 className="mb-2 text-xl font-semibold">7.2 Liste der Unterauftragnehmer</h3>
          <p>
            Aktuell werden folgende Unterauftragnehmer eingesetzt:
          </p>

          <div className="overflow-x-auto">
            <table className="min-w-full border">
              <thead className="bg-muted">
                <tr>
                  <th className="border px-4 py-2 text-left text-sm font-semibold">
                    Unterauftragnehmer
                  </th>
                  <th className="border px-4 py-2 text-left text-sm font-semibold">
                    Dienstleistung
                  </th>
                  <th className="border px-4 py-2 text-left text-sm font-semibold">
                    Standort
                  </th>
                </tr>
              </thead>
              <tbody className="text-sm">
                <tr>
                  <td className="border px-4 py-2">Supabase Inc.</td>
                  <td className="border px-4 py-2">Datenbank-Hosting</td>
                  <td className="border px-4 py-2">EU (Frankfurt)</td>
                </tr>
                <tr>
                  <td className="border px-4 py-2">Vercel Inc.</td>
                  <td className="border px-4 py-2">Application Hosting</td>
                  <td className="border px-4 py-2">EU (Frankfurt)</td>
                </tr>
                <tr>
                  <td className="border px-4 py-2">Anthropic PBC</td>
                  <td className="border px-4 py-2">KI-API (Claude)</td>
                  <td className="border px-4 py-2">USA (SCC)</td>
                </tr>
                <tr>
                  <td className="border px-4 py-2">Scaleway SAS</td>
                  <td className="border px-4 py-2">KI-API</td>
                  <td className="border px-4 py-2">Frankreich (EU)</td>
                </tr>
                <tr>
                  <td className="border px-4 py-2">Stripe Inc.</td>
                  <td className="border px-4 py-2">Zahlungsabwicklung</td>
                  <td className="border px-4 py-2">USA (SCC)</td>
                </tr>
              </tbody>
            </table>
          </div>

          <p className="mt-4">
            <strong>Hinweis:</strong> Die aktuelle Liste ist jederzeit im Dashboard unter
            &quot;Einstellungen → Unterauftragnehmer&quot; einsehbar.
          </p>

          <h3 className="mb-2 text-xl font-semibold">7.3 Verpflichtungen</h3>
          <p>
            Der Auftragnehmer stellt sicher, dass:
          </p>
          <ul>
            <li>
              Mit allen Unterauftragnehmern Verträge geschlossen wurden, die dieselben
              Datenschutzpflichten wie in diesem AVV enthalten
            </li>
            <li>
              Die Einhaltung der Datenschutzpflichten durch Unterauftragnehmer regelmäßig
              überprüft wird
            </li>
            <li>
              Der Auftragnehmer gegenüber dem Auftraggeber für die Einhaltung der
              Datenschutzpflichten durch Unterauftragnehmer haftet
            </li>
          </ul>

          <h3 className="mb-2 text-xl font-semibold">7.4 Widerspruchsrecht</h3>
          <p>
            Der Auftraggeber kann innerhalb von 14 Tagen nach Benachrichtigung der Hinzuziehung
            eines neuen Unterauftragnehmers Widerspruch einlegen, wenn er begründete Bedenken
            bezüglich der Datenschutz-Compliance hat.
          </p>
        </section>

        <section id="rechte" className="mb-8">
          <h2 className="mb-4 text-2xl font-bold">8. Rechte der betroffenen Personen</h2>

          <h3 className="mb-2 text-xl font-semibold">8.1 Unterstützung bei Betroffenenrechten</h3>
          <p>
            Der Auftragnehmer unterstützt den Auftraggeber mit geeigneten technischen und
            organisatorischen Maßnahmen bei der Erfüllung von Anträgen betroffener Personen
            auf Wahrnehmung ihrer Rechte gemäß Kapitel III DSGVO:
          </p>
          <ul>
            <li>Auskunftsrecht (Art. 15 DSGVO)</li>
            <li>Recht auf Berichtigung (Art. 16 DSGVO)</li>
            <li>Recht auf Löschung (Art. 17 DSGVO)</li>
            <li>Recht auf Einschränkung der Verarbeitung (Art. 18 DSGVO)</li>
            <li>Recht auf Datenübertragbarkeit (Art. 20 DSGVO)</li>
          </ul>

          <h3 className="mb-2 text-xl font-semibold">8.2 Weiterleitung von Anfragen</h3>
          <p>
            Anfragen betroffener Personen, die direkt an den Auftragnehmer gerichtet werden,
            werden unverzüglich an den Auftraggeber weitergeleitet, soweit eine Zuordnung
            möglich ist.
          </p>

          <h3 className="mb-2 text-xl font-semibold">8.3 Self-Service-Tools</h3>
          <p>
            Der Auftragnehmer stellt im Dashboard Self-Service-Funktionen bereit, mit denen
            der Auftraggeber eigenständig Daten abrufen, korrigieren oder löschen kann.
          </p>
        </section>

        <section id="loeschung" className="mb-8">
          <h2 className="mb-4 text-2xl font-bold">9. Löschung und Rückgabe von Daten</h2>

          <h3 className="mb-2 text-xl font-semibold">9.1 Löschung nach Vertragsende</h3>
          <p>
            Nach Beendigung des Hauptvertrages löscht der Auftragnehmer alle personenbezogenen
            Daten des Auftraggebers innerhalb von 30 Tagen, es sei denn, gesetzliche
            Aufbewahrungspflichten erfordern eine längere Speicherung.
          </p>

          <h3 className="mb-2 text-xl font-semibold">9.2 Datenexport vor Vertragsende</h3>
          <p>
            Der Auftraggeber hat das Recht, vor Vertragsende alle seine Daten über die
            Export-Funktion im Dashboard in einem strukturierten, gängigen und
            maschinenlesbaren Format (JSON, CSV) herunterzuladen.
          </p>

          <h3 className="mb-2 text-xl font-semibold">9.3 Bestätigung der Löschung</h3>
          <p>
            Auf Anfrage bestätigt der Auftragnehmer die vollständige Löschung aller Daten
            schriftlich. Dies umfasst auch die Löschung bei Unterauftragnehmern.
          </p>

          <h3 className="mb-2 text-xl font-semibold">9.4 Ausnahmen</h3>
          <p>
            Ausgenommen von der Löschungspflicht sind:
          </p>
          <ul>
            <li>
              Daten, die aufgrund gesetzlicher Aufbewahrungspflichten gespeichert werden
              müssen (z.B. Rechnungsdaten für 10 Jahre)
            </li>
            <li>
              Anonymisierte Daten für statistische Zwecke, die keinen Personenbezug mehr
              aufweisen
            </li>
          </ul>
        </section>

        <section id="nachweis" className="mb-8">
          <h2 className="mb-4 text-2xl font-bold">10. Nachweispflichten und Kontrollen</h2>

          <h3 className="mb-2 text-xl font-semibold">10.1 Nachweispflichten</h3>
          <p>
            Der Auftragnehmer führt ein Verzeichnis aller Kategorien von im Auftrag des
            Auftraggebers durchgeführten Verarbeitungstätigkeiten gemäß Art. 30 Abs. 2 DSGVO.
          </p>

          <h3 className="mb-2 text-xl font-semibold">10.2 Kontrollrechte</h3>
          <p>
            Der Auftraggeber hat das Recht, die Einhaltung der Datenschutzbestimmungen durch
            den Auftragnehmer zu kontrollieren. Dies umfasst:
          </p>
          <ul>
            <li>
              Einsicht in relevante Dokumentationen (TOM, Verarbeitungsverzeichnis)
            </li>
            <li>
              Durchführung von Audits nach vorheriger Ankündigung (14 Tage)
            </li>
            <li>
              Beauftragung externer Auditoren (auf Kosten des Auftraggebers)
            </li>
          </ul>

          <h3 className="mb-2 text-xl font-semibold">10.3 Informationspflichten</h3>
          <p>
            Der Auftragnehmer informiert den Auftraggeber unverzüglich über:
          </p>
          <ul>
            <li>Datenschutzverletzungen</li>
            <li>Wesentliche Änderungen der TOM</li>
            <li>Behördliche Anordnungen bezüglich der verarbeiteten Daten</li>
            <li>Kontrollen durch Aufsichtsbehörden</li>
          </ul>

          <h3 className="mb-2 text-xl font-semibold">10.4 Zertifizierungen</h3>
          <p>
            Der Auftragnehmer verfügt über folgende Zertifizierungen bzw. plant deren
            Erlangung:
          </p>
          <ul>
            <li>ISO 27001 (Informationssicherheit) - über Hosting-Provider</li>
            <li>SOC 2 Type II (geplant für 2026)</li>
          </ul>
        </section>

        <section id="ki-regelungen" className="mb-8">
          <h2 className="mb-4 text-2xl font-bold">
            11. KI-spezifische Regelungen (EU AI Act Compliance)
          </h2>

          <div className="mb-6 rounded-lg border border-blue-200 bg-blue-50 p-4 dark:border-blue-800 dark:bg-blue-950">
            <p className="text-sm text-blue-800 dark:text-blue-200">
              <strong>Hinweis:</strong> Die nachfolgenden Regelungen ergänzen die DSGVO-Bestimmungen
              dieses AVV um spezifische Anforderungen gemäß der Verordnung (EU) 2024/1689
              (EU AI Act), insbesondere hinsichtlich Transparenz (Art. 50) und
              Verantwortlichkeiten bei KI-generierten Inhalten.
            </p>
          </div>

          <h3 className="mb-2 text-xl font-semibold">11.1 Ausschluss der Verwendung für KI-Training</h3>
          <p>
            Der Auftragnehmer sichert zu, dass:
          </p>
          <ul>
            <li>
              <strong>Keine Trainingsdaten:</strong> Sämtliche vom Auftraggeber übermittelten Daten
              (Prompts, Inhaltsdaten, API-Anfragen) werden <strong>nicht</strong> zum Training,
              Feintuning oder zur Verbesserung von KI-Modellen verwendet.
            </li>
            <li>
              <strong>Vertragliche Absicherung mit Unterauftragnehmern:</strong> Gleichlautende
              Verpflichtungen wurden mit allen eingesetzten KI-Providern (Unterauftragnehmern)
              vertraglich vereinbart. Insbesondere:
              <ul className="mt-2 ml-4">
                <li>
                  Anthropic: Zero Data Retention Policy für API-Nutzung
                </li>
                <li>
                  Scaleway: Keine Verwendung für Modelltraining (EU-Hosting)
                </li>
                <li>
                  Google Vertex AI: Enterprise-Vereinbarung ohne Datennutzung für Training
                </li>
              </ul>
            </li>
            <li>
              <strong>Technische Maßnahmen:</strong> Durch den Privacy Shield werden personenbezogene
              Daten vor der Übermittlung an KI-Provider pseudonymisiert, sodass selbst bei
              hypothetischer Verletzung dieser Zusicherung keine identifizierbaren
              personenbezogenen Daten betroffen wären.
            </li>
            <li>
              <strong>Audit-Recht:</strong> Der Auftraggeber hat das Recht, Nachweise über die
              Einhaltung dieser Verpflichtung anzufordern, einschließlich relevanter
              Vertragsauszüge mit Unterauftragnehmern.
            </li>
          </ul>

          <h3 className="mb-2 mt-6 text-xl font-semibold">11.2 Haftung für KI-generierte Inhalte</h3>
          <p>
            Die Haftung für KI-generierte Inhalte wird wie folgt geregelt:
          </p>

          <h4 className="mb-2 mt-4 text-lg font-semibold">11.2.1 Haftungsausschluss für Inhalte</h4>
          <p>
            Der Auftragnehmer haftet <strong>nicht</strong> für:
          </p>
          <ul>
            <li>
              Die sachliche Richtigkeit, Vollständigkeit oder Angemessenheit von KI-generierten
              Antworten
            </li>
            <li>
              Entscheidungen, die der Auftraggeber oder dessen Endnutzer auf Basis von
              KI-generierten Inhalten treffen
            </li>
            <li>
              Schäden, die durch die Verwendung von KI-generierten Inhalten in kritischen
              oder hochriskanten Anwendungsbereichen entstehen
            </li>
            <li>
              Urheberrechtsverletzungen in KI-generierten Inhalten, soweit diese durch die
              zugrunde liegenden KI-Modelle der Unterauftragnehmer verursacht werden
            </li>
          </ul>

          <h4 className="mb-2 mt-4 text-lg font-semibold">11.2.2 Haftung des Auftragnehmers</h4>
          <p>
            Der Auftragnehmer haftet für:
          </p>
          <ul>
            <li>
              Die ordnungsgemäße Funktionalität der technischen Infrastruktur (Gateway, API,
              Privacy Shield)
            </li>
            <li>
              Die Einhaltung der zugesicherten Datenschutzmaßnahmen gemäß diesem AVV
            </li>
            <li>
              Die Einhaltung der EU AI Act Transparenzpflichten gemäß Art. 50 (Kennzeichnung
              von KI-generierten Inhalten)
            </li>
            <li>
              Die korrekte Weiterleitung von Anfragen an die konfigurierten KI-Provider
            </li>
          </ul>

          <h4 className="mb-2 mt-4 text-lg font-semibold">11.2.3 Pflichten des Auftraggebers</h4>
          <p>
            Der Auftraggeber verpflichtet sich:
          </p>
          <ul>
            <li>
              KI-generierte Inhalte als solche zu kennzeichnen, wenn diese gegenüber Dritten
              verwendet werden (Art. 50 EU AI Act)
            </li>
            <li>
              Endnutzer darüber zu informieren, wenn sie mit KI-Systemen interagieren
            </li>
            <li>
              Die Plattform nicht für Anwendungen zu nutzen, die gemäß Art. 5 EU AI Act
              verboten sind (insbesondere: Social Scoring, unterschwellige Manipulation,
              Ausnutzung von Vulnerabilitäten)
            </li>
            <li>
              Bei Einsatz in hochriskanten Bereichen (gemäß Anhang III EU AI Act) eigenständig
              die erforderliche Konformitätsbewertung durchzuführen
            </li>
            <li>
              KI-generierte Inhalte vor der Verwendung in kritischen Entscheidungsprozessen
              angemessen zu überprüfen
            </li>
          </ul>

          <h4 className="mb-2 mt-4 text-lg font-semibold">11.2.4 Haftungsbeschränkung</h4>
          <p>
            Die Haftung des Auftragnehmers ist in jedem Fall begrenzt auf:
          </p>
          <ul>
            <li>
              Den Betrag der vom Auftraggeber in den letzten 12 Monaten gezahlten
              Nutzungsentgelte, maximal jedoch EUR 100.000,00
            </li>
            <li>
              Diese Beschränkung gilt nicht bei Vorsatz, grober Fahrlässigkeit oder
              Verletzung von Leben, Körper oder Gesundheit
            </li>
          </ul>

          <h3 className="mb-2 mt-6 text-xl font-semibold">11.3 Transparenzpflichten (Art. 50 EU AI Act)</h3>
          <p>
            Der Auftragnehmer erfüllt die Transparenzanforderungen des EU AI Act durch:
          </p>
          <ul>
            <li>
              <strong>HTTP-Header:</strong> Alle API-Antworten enthalten den Header
              <code className="mx-1 rounded bg-muted px-1">X-AI-Generated: true</code> sowie
              weitere Metadaten zur Nachvollziehbarkeit
            </li>
            <li>
              <strong>Response-Metadaten:</strong> Jede Antwort enthält Felder zur
              Identifikation des verwendeten Modells, Providers und einen Content-Hash
              zur Authentizitätsprüfung
            </li>
            <li>
              <strong>Nutzerhinweise:</strong> Im Admin-Bereich werden Nutzer durch
              permanente Banner darauf hingewiesen, dass sie mit einem KI-System interagieren
            </li>
            <li>
              <strong>Dokumentation:</strong> Die eingesetzten KI-Systeme sind im Impressum
              und in der technischen Dokumentation vollständig aufgeführt
            </li>
          </ul>

          <h3 className="mb-2 mt-6 text-xl font-semibold">11.4 Risikomanagement</h3>
          <p>
            Der Auftragnehmer klassifiziert die Plattform als{' '}
            <strong>GPAI-System mit beschränktem Risiko</strong> (nicht hochriskant) gemäß
            EU AI Act. Der Auftraggeber ist verantwortlich für:
          </p>
          <ul>
            <li>
              Die Risikobewertung seiner spezifischen Anwendungsfälle
            </li>
            <li>
              Die Einhaltung branchenspezifischer Regulierungen (z.B. bei medizinischen,
              rechtlichen oder finanziellen Anwendungen)
            </li>
            <li>
              Die Information der zuständigen Aufsichtsbehörden bei hochriskanten Anwendungen
            </li>
          </ul>
        </section>

        <div className="mt-12 rounded-lg border bg-primary/5 p-6">
          <h3 className="mb-2 text-lg font-semibold">Vertragsabschluss und Gültigkeit</h3>
          <p className="text-sm">
            Dieser Auftragsverarbeitungsvertrag wird mit der Registrierung und Nutzung der
            Plattform automatisch wirksam. Die aktuelle Version ist jederzeit unter
            <Link href="/avv" className="mx-1 text-primary hover:underline">
              https://ailegalops.de/avv
            </Link>
            abrufbar.
          </p>
          <p className="mt-2 text-sm">
            Änderungen dieses AVV werden dem Auftraggeber mit einer Frist von 30 Tagen
            mitgeteilt. Der Auftraggeber hat das Recht, bei wesentlichen Änderungen den
            Vertrag außerordentlich zu kündigen.
          </p>
        </div>
      </article>

      {/* Back to Home */}
      <div className="mt-12 border-t pt-8">
        <Link
          href="/"
          className="inline-flex items-center text-sm text-primary hover:underline"
        >
          ← Zurück zur Startseite
        </Link>
      </div>

      {/* Print Styles */}
      <style jsx>{`
        @media print {
          header,
          footer,
          .no-print {
            display: none;
          }
          .prose {
            max-width: none;
          }
        }
      `}</style>
    </div>
  );
}
