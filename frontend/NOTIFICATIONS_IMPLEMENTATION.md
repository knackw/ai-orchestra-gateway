# Benachrichtigungssystem - Implementierung (Phase 4)

## Übersicht

Das Benachrichtigungssystem wurde erfolgreich für die Marketing Suite implementiert. Es ermöglicht:
- In-App Benachrichtigungen mit Echtzeit-Badge
- E-Mail Benachrichtigungen (Template-System vorbereitet)
- Granulare Benutzereinstellungen pro Benachrichtigungstyp
- Vollständige Benachrichtigungsverwaltung im Admin-Dashboard

## 1. Datenbank-Schema

**Datei:** `/root/Projekte/ai-orchestra-gateway/migrations/019_notifications.sql`

### Tabellen

#### `notification_templates`
Template-System für wiederverwendbare Benachrichtigungen:
- `id` (UUID, Primary Key)
- `name` (VARCHAR, UNIQUE) - Template-Name
- `type` (VARCHAR) - email, in_app, both
- `subject` (VARCHAR) - E-Mail Betreff
- `body_template` (TEXT) - Nachrichtentemplate mit Platzhaltern
- `variables` (JSONB) - Verfügbare Template-Variablen
- `is_active` (BOOLEAN) - Aktiv/Inaktiv
- `created_at`, `updated_at` (TIMESTAMP)

#### `user_notifications`
Benutzerbenachrichtigungen:
- `id` (UUID, Primary Key)
- `user_id` (UUID, Foreign Key zu auth.users)
- `tenant_id` (UUID, Foreign Key zu tenants)
- `type` (VARCHAR) - Benachrichtigungstyp
- `title` (VARCHAR) - Titel
- `message` (TEXT) - Nachrichtentext
- `data` (JSONB) - Zusätzliche Metadaten
- `is_read` (BOOLEAN) - Gelesen-Status
- `read_at` (TIMESTAMP) - Zeitpunkt des Lesens
- `created_at` (TIMESTAMP)

**Unterstützte Typen:**
- `post_published` - Beitrag erfolgreich veröffentlicht
- `post_failed` - Veröffentlichung fehlgeschlagen
- `token_expiring` - API-Token läuft bald ab
- `seo_warning` - SEO-Warnungen
- `weekly_report` - Wöchentlicher Bericht
- `system` - System-Benachrichtigungen
- `billing` - Abrechnungs-Benachrichtigungen
- `security` - Sicherheitswarnungen

#### `notification_preferences`
Benutzereinstellungen für Benachrichtigungen:
- `id` (UUID, Primary Key)
- `user_id` (UUID, Foreign Key zu auth.users)
- `notification_type` (VARCHAR) - Typ der Benachrichtigung
- `email_enabled` (BOOLEAN) - E-Mail aktiviert
- `in_app_enabled` (BOOLEAN) - In-App aktiviert
- `created_at`, `updated_at` (TIMESTAMP)
- UNIQUE Constraint auf (user_id, notification_type)

### RLS Policies

Vollständige Row Level Security Policies implementiert:
- **notification_templates**: Nur System-Admins (CRUD)
- **user_notifications**: Benutzer können nur eigene Benachrichtigungen sehen/bearbeiten
- **notification_preferences**: Benutzer können nur eigene Einstellungen verwalten

### Datenbank-Funktionen

1. **`get_unread_notification_count(p_user_id UUID)`**
   - Gibt Anzahl ungelesener Benachrichtigungen zurück
   - Performance-optimiert mit Index

2. **`mark_all_notifications_read(p_user_id UUID)`**
   - Markiert alle Benachrichtigungen als gelesen
   - Gibt Anzahl betroffener Zeilen zurück

3. **`create_default_notification_preferences()`**
   - Trigger-Funktion für neue Benutzer
   - Erstellt automatisch Standard-Präferenzen

### Standard-Templates

Folgende Templates sind vorkonfiguriert:
- Post Published Template
- Post Failed Template
- Token Expiring Template
- SEO Warning Template
- Weekly Report Template

### Indexes

Performance-Optimierung durch Indexes auf:
- `user_notifications.user_id`
- `user_notifications.tenant_id`
- `user_notifications.is_read`
- `user_notifications.created_at`
- `user_notifications.type`
- `notification_preferences.user_id`

## 2. Server Actions

**Datei:** `/root/Projekte/ai-orchestra-gateway/frontend/src/lib/actions/admin/notifications.ts`

Alle Server Actions sind typsicher und nutzen Supabase RLS:

### Funktionen

1. **`getNotifications(userId, filters?)`**
   - Lädt Benachrichtigungen mit optionalen Filtern
   - Filter: type, is_read, limit, offset
   - Sortierung: Neueste zuerst

2. **`markAsRead(notificationId)`**
   - Markiert einzelne Benachrichtigung als gelesen
   - Setzt read_at Timestamp

3. **`markAllAsRead(userId)`**
   - Nutzt Datenbank-Funktion für Effizienz
   - Gibt Anzahl betroffener Benachrichtigungen zurück

4. **`getUnreadCount(userId)`**
   - Nutzt Datenbank-Funktion
   - Schnelle Badge-Aktualisierung

5. **`createNotification(data)`**
   - Erstellt neue Benachrichtigung
   - Validation durch TypeScript

6. **`updatePreferences(userId, preferences)`**
   - Bulk-Update mit UPSERT
   - Verhindert Duplikate

7. **`getPreferences(userId)`**
   - Lädt Benutzereinstellungen
   - Erstellt automatisch Defaults falls nicht vorhanden

8. **`deleteNotification(notificationId)`**
   - Löscht einzelne Benachrichtigung
   - RLS prüft Berechtigung

9. **`deleteAllRead(userId)`**
   - Löscht alle gelesenen Benachrichtigungen
   - Aufräumen von alten Benachrichtigungen

### TypeScript Types

Vollständige Type-Definitionen:
- `NotificationType` - Union Type aller Typen
- `Notification` - Benachrichtigungs-Interface
- `NotificationPreference` - Einstellungs-Interface
- `NotificationFilters` - Filter-Interface

## 3. React Components

### NotificationBell

**Datei:** `/root/Projekte/ai-orchestra-gateway/frontend/src/components/admin/notifications/NotificationBell.tsx`

**Features:**
- Glocken-Icon mit Badge für ungelesene Benachrichtigungen
- Popover mit neuesten 5 Benachrichtigungen
- "Alle als gelesen"-Button
- "Alle anzeigen"-Link zur Vollansicht
- Auto-Reload beim Öffnen
- Scroll-Bereich für lange Listen

**Props:**
- `userId: string` - ID des aktuellen Benutzers

**Integration:**
- Wurde in AdminLayout Header integriert
- Ersetzt alte Dropdown-Benachrichtigungen

### NotificationItem

**Datei:** `/root/Projekte/ai-orchestra-gateway/frontend/src/components/admin/notifications/NotificationItem.tsx`

**Features:**
- Icon basierend auf Benachrichtigungstyp
- Farbcodierung nach Typ
- Ungelesen-Indikator (blauer Balken)
- "Als gelesen markieren"-Button
- "Löschen"-Button
- Zeitstempel mit date-fns (z.B. "vor 2 Stunden")
- Kompakt-Modus für Popover
- Hover-Effekte für Actions

**Props:**
- `notification: Notification` - Benachrichtigungsdaten
- `compact?: boolean` - Kompakte Darstellung
- `onUpdate?: () => void` - Callback nach Änderungen

**Icon-Mapping:**
- `post_published` → CheckCircle2 (grün)
- `post_failed` → XCircle (rot)
- `token_expiring` → AlertTriangle (gelb)
- `seo_warning` → AlertTriangle (gelb)
- `weekly_report` → FileText (blau)
- `billing` → DollarSign (lila)
- `security` → Shield (orange)
- `system` → Info (grau)

### NotificationsList

**Datei:** `/root/Projekte/ai-orchestra-gateway/frontend/src/components/admin/notifications/NotificationsList.tsx`

**Features:**
- Vollständige Benachrichtigungsliste
- Typ-Filter (Dropdown)
- Bulk-Actions:
  - Alle als gelesen markieren
  - Alle gelesenen löschen
- Statistik-Anzeige (Gesamt, Ungelesen)
- Loading States
- Empty States mit Icons
- Error Handling mit Alert
- Auto-Reload nach Actions

**Props:**
- `userId: string` - ID des aktuellen Benutzers
- `initialFilters?: NotificationFilters` - Initiale Filter

### NotificationPreferences

**Datei:** `/root/Projekte/ai-orchestra-gateway/frontend/src/components/admin/notifications/NotificationPreferences.tsx`

**Features:**
- Einstellungen pro Benachrichtigungstyp
- Separate Toggles für E-Mail und In-App
- Icon-Indikatoren (Mail, Bell)
- Beschreibungstexte für jeden Typ
- Erfolgs-/Fehler-Meldungen
- Auto-Speichern mit Feedback
- Info-Card mit Erklärungen

**Props:**
- `userId: string` - ID des aktuellen Benutzers

**Einstellbare Typen:**
1. Beitrag veröffentlicht
2. Veröffentlichung fehlgeschlagen
3. Token läuft ab
4. SEO-Warnungen
5. Wöchentlicher Bericht
6. System-Benachrichtigungen
7. Abrechnungs-Benachrichtigungen
8. Sicherheits-Benachrichtigungen

## 4. Notifications Page

**Datei:** `/root/Projekte/ai-orchestra-gateway/frontend/src/app/(admin)/admin/notifications/page.tsx`

**Features:**
- Tabs-Layout mit 3 Bereichen:
  1. **Alle** - Alle Benachrichtigungen
  2. **Ungelesen** - Nur ungelesene (mit Filter)
  3. **Einstellungen** - Benachrichtigungspräferenzen
- Server-seitige Authentifizierung
- Admin/System-Admin Check
- Responsive Design
- Metadata für SEO

**Route:** `/admin/notifications`

## 5. Integration in Admin Layout

**Änderungen in:** `/root/Projekte/ai-orchestra-gateway/frontend/src/components/admin/AdminLayout.tsx`

1. Import von NotificationBell Component
2. UseEffect Hook zum Laden der User-ID
3. Ersetzung des alten Notification-Dropdowns
4. Client-seitige Supabase-Integration

**Änderungen in:** `/root/Projekte/ai-orchestra-gateway/frontend/src/components/admin/AdminSidebar.tsx`

1. Import von Bell Icon
2. Neuer Navigationseintrag "Benachrichtigungen" (direkt nach Dashboard)

## 6. Styling & UI

### shadcn/ui Components verwendet:
- ✅ Popover
- ✅ Badge
- ✅ Switch
- ✅ Tabs
- ✅ Button
- ✅ Card
- ✅ Alert
- ✅ ScrollArea
- ✅ Select
- ✅ Label

### Responsive Design:
- Mobile: Vollbreite Komponenten
- Desktop: Max-Width Container (6xl)
- Adaptive Layouts mit Flexbox/Grid

### Accessibility:
- ARIA Labels auf interaktiven Elementen
- Keyboard Navigation Support
- Screen Reader Unterstützung
- Focus States

## 7. Deutsche Lokalisierung

Alle Texte sind vollständig auf Deutsch:
- UI-Beschriftungen
- Fehlermeldungen
- Erfolgsmeldungen
- Platzhalter
- Tooltips
- Benachrichtigungstypen
- date-fns mit deutscher Locale (z.B. "vor 2 Stunden")

## 8. Performance-Optimierungen

1. **Datenbank-Ebene:**
   - Indexes auf häufig abgefragte Spalten
   - RPC-Funktionen für komplexe Operationen
   - JSONB für flexible Metadaten

2. **Frontend-Ebene:**
   - Lazy Loading mit React Suspense
   - Optimistic Updates bei Actions
   - Debounced Updates
   - Pagination Support in API

3. **Caching:**
   - Supabase Auto-Caching
   - Next.js Server Actions Caching
   - Client-seitiges State Management

## 9. Sicherheit

1. **Row Level Security (RLS):**
   - Alle Tabellen geschützt
   - Benutzer können nur eigene Daten sehen
   - Admin-Funktionen geschützt

2. **Server Actions:**
   - Keine direkten Datenbank-Queries im Client
   - Validation auf Server-Seite
   - Type-Safety durch TypeScript

3. **Authentifizierung:**
   - Supabase Auth Integration
   - Session-basierte Authentifizierung
   - Role-basierte Autorisierung

## 10. Testing

### Empfohlene Tests:

**Unit Tests:**
- Server Actions (Mocked Supabase)
- Component Rendering
- Utility Functions

**Integration Tests:**
- Notification Flow
- Preference Updates
- Filter Functionality

**E2E Tests:**
- Benachrichtigung erstellen → anzeigen → lesen
- Einstellungen ändern → speichern → verifizieren
- Bulk Actions (alle lesen, löschen)

## 11. Zukünftige Erweiterungen

### Phase 5 - E-Mail Integration:
1. E-Mail Service Setup (z.B. SendGrid, AWS SES)
2. Template Rendering Engine
3. E-Mail Queue System
4. Delivery Tracking

### Phase 6 - Real-time Updates:
1. Supabase Realtime Subscriptions
2. WebSocket Integration
3. Push Notifications (Browser)
4. Mobile Push (PWA)

### Phase 7 - Analytics:
1. Notification Open Rates
2. Click-Through Rates
3. Preference Analytics
4. A/B Testing für Templates

## 12. Datenmigration

**Migration ausführen:**
```bash
# Via Supabase Dashboard
# 1. SQL Editor öffnen
# 2. 019_notifications.sql einfügen
# 3. Ausführen

# Oder via psql
psql $DATABASE_URL -f migrations/019_notifications.sql
```

**Rollback:**
```sql
DROP TABLE IF EXISTS notification_preferences CASCADE;
DROP TABLE IF EXISTS user_notifications CASCADE;
DROP TABLE IF EXISTS notification_templates CASCADE;
DROP FUNCTION IF EXISTS get_unread_notification_count CASCADE;
DROP FUNCTION IF EXISTS mark_all_notifications_read CASCADE;
DROP FUNCTION IF EXISTS create_default_notification_preferences CASCADE;
```

## 13. API Beispiele

### Benachrichtigung erstellen (Server-seitig):

```typescript
import { createNotification } from '@/lib/actions/admin/notifications';

await createNotification({
  user_id: 'user-uuid',
  tenant_id: 'tenant-uuid',
  type: 'post_published',
  title: 'Beitrag erfolgreich veröffentlicht',
  message: 'Ihr Beitrag "SEO Tipps 2025" wurde auf LinkedIn veröffentlicht.',
  data: {
    post_id: 'post-123',
    platform: 'LinkedIn',
    post_url: 'https://linkedin.com/...'
  }
});
```

### Benachrichtigungen abrufen:

```typescript
import { getNotifications } from '@/lib/actions/admin/notifications';

const { data, success } = await getNotifications(userId, {
  type: 'post_published',
  is_read: false,
  limit: 10,
  offset: 0
});
```

### Einstellungen aktualisieren:

```typescript
import { updatePreferences } from '@/lib/actions/admin/notifications';

await updatePreferences(userId, [
  {
    notification_type: 'post_published',
    email_enabled: true,
    in_app_enabled: true
  },
  {
    notification_type: 'seo_warning',
    email_enabled: false,
    in_app_enabled: true
  }
]);
```

## 14. Troubleshooting

### Problem: Badge zeigt nicht die richtige Anzahl
**Lösung:**
- Prüfen ob RLS Policies korrekt sind
- Datenbank-Funktion `get_unread_notification_count` testen
- Browser-Console auf Fehler prüfen

### Problem: Benachrichtigungen werden nicht geladen
**Lösung:**
- Supabase-Verbindung prüfen
- User-ID korrekt übergeben?
- RLS Policies erlauben Zugriff?

### Problem: "Alle als gelesen" funktioniert nicht
**Lösung:**
- Datenbank-Funktion `mark_all_notifications_read` existiert?
- RLS Policies erlauben UPDATE?
- User-ID korrekt?

## 15. Deployment Checklist

- [ ] Migration 019_notifications.sql ausgeführt
- [ ] RLS Policies aktiv
- [ ] Indexes erstellt
- [ ] Default Templates vorhanden
- [ ] TypeScript kompiliert ohne Fehler
- [ ] Tests erfolgreich
- [ ] Environment Variables gesetzt
- [ ] Staging getestet
- [ ] Rollback-Plan vorhanden
- [ ] Monitoring konfiguriert

## 16. Maintenance

**Regelmäßige Aufgaben:**
1. Alte gelesene Benachrichtigungen löschen (Cronjob)
2. Notification Analytics auswerten
3. Template Performance prüfen
4. Datenbank-Indexes optimieren

**Cleanup Query (Beispiel):**
```sql
-- Löscht gelesene Benachrichtigungen älter als 30 Tage
DELETE FROM user_notifications
WHERE is_read = true
AND read_at < NOW() - INTERVAL '30 days';
```

## 17. Dokumentation

Alle Dateien sind vollständig kommentiert:
- TypeScript Interfaces dokumentiert
- Server Actions mit JSDoc
- SQL Schema mit COMMENT Statements
- React Components mit Props-Beschreibungen

## Status

✅ **Phase 4 abgeschlossen:**
- Datenbank-Schema implementiert
- Server Actions erstellt
- React Components entwickelt
- Admin Layout integriert
- Vollständig lokalisiert (Deutsch)
- Performance-optimiert
- Sicherheit durch RLS

**Nächste Schritte:** Phase 5 - E-Mail Service Integration
