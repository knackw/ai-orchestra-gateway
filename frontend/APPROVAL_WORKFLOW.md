# Social Post Approval Workflow (TEAM-005)

## Übersicht

Der Approval Workflow für Social Posts ermöglicht eine kontrollierte Veröffentlichung von Social Media Inhalten. Posts von Benutzern ohne `social_publish` Berechtigung müssen vor der Veröffentlichung genehmigt werden.

## Implementierte Komponenten

### 1. ApprovalStatusBadge.tsx
**Pfad:** `/frontend/src/components/admin/social/ApprovalStatusBadge.tsx`

**Funktionen:**
- Zeigt den Approval-Status eines Posts als Badge an
- Drei Status-Varianten:
  - `pending_approval` (gelb) - Wartet auf Genehmigung
  - `approved` (grün) - Genehmigt
  - `rejected` (rot) - Abgelehnt
- Tooltip mit Details:
  - Wer hat genehmigt/abgelehnt
  - Wann wurde entschieden
  - Kommentar zur Entscheidung

**Props:**
```typescript
interface ApprovalStatusBadgeProps {
  status: 'pending_approval' | 'approved' | 'rejected' | null
  approvedBy?: string | null
  approvalComment?: string | null
  approvalAt?: string | null
}
```

### 2. ApprovalDialog.tsx
**Pfad:** `/frontend/src/components/admin/social/ApprovalDialog.tsx`

**Funktionen:**
- Modal-Dialog für Genehmigung/Ablehnung eines Posts
- Post-Vorschau mit:
  - Titel und Inhalt
  - Medien-Vorschau
  - Ziel-Plattformen
- Zwei-Schritt-Prozess:
  1. Auswahl: Genehmigen oder Ablehnen
  2. Kommentar: Optional bei Genehmigung, Pflicht bei Ablehnung
- Warnung bei Ablehnung über E-Mail-Benachrichtigung

**Props:**
```typescript
interface ApprovalDialogProps {
  post: SocialPost | null
  open: boolean
  onOpenChange: (open: boolean) => void
  onApprove: (postId: string, comment?: string) => Promise<void>
  onReject: (postId: string, comment: string) => Promise<void>
}
```

### 3. ApprovalHistory.tsx
**Pfad:** `/frontend/src/components/admin/social/ApprovalHistory.tsx`

**Funktionen:**
- Zeigt die vollständige Historie aller Änderungen eines Posts
- Timeline-Ansicht mit Icons für verschiedene Aktionen:
  - Erstellt, Bearbeitet, Zur Genehmigung eingereicht
  - Genehmigt, Abgelehnt
  - Geplant, Neu geplant, Veröffentlicht
  - Fehlgeschlagen, Abgebrochen, Gelöscht
- Anzeige von Kommentaren und Änderungsdetails
- Scroll-Bereich für lange Historien

**Props:**
```typescript
interface ApprovalHistoryProps {
  entries: ApprovalHistoryEntry[]
}
```

### 4. ApprovalQueue.tsx
**Pfad:** `/frontend/src/components/admin/social/ApprovalQueue.tsx`

**Funktionen:**
- Tabellen-Ansicht aller Posts in der Approval-Queue
- Spalten:
  - Post (Titel, Inhalt-Preview, Medien-Anzahl)
  - Plattformen (Badges)
  - Status (ApprovalStatusBadge)
  - Ersteller
  - Erstellt (relative Zeit)
  - Aktionen
- Schnellaktionen für Benutzer mit `social_publish`:
  - Ansehen
  - Genehmigen (grüner Button)
  - Ablehnen (roter Button)
- Leerer Zustand wenn keine Posts vorhanden

**Props:**
```typescript
interface ApprovalQueueProps {
  posts: SocialPost[]
  canApprove: boolean
  onView: (post: SocialPost) => void
  onApprove: (post: SocialPost) => void
  onReject: (post: SocialPost) => void
}
```

### 5. Approvals Page
**Pfad:** `/frontend/src/app/(admin)/admin/marketing/social/approvals/page.tsx`

**Funktionen:**
- Haupt-Seite für Post-Genehmigungen
- Statistik-Cards:
  - Ausstehend (mit Icon)
  - Genehmigt
  - Abgelehnt
- Filter-Funktionen:
  - Nach Ersteller
  - Von/Bis Datum
  - Filter zurücksetzen
- Tabs für verschiedene Approval-Status:
  - Ausstehend (mit Badge-Counter)
  - Genehmigt
  - Abgelehnt
- Integration mit ApprovalQueue, ApprovalDialog und ApprovalHistory

## Server Actions

### Erweiterte Actions in social.ts
**Pfad:** `/frontend/src/lib/actions/admin/social.ts`

**Neue Funktionen:**
```typescript
// Get posts pending approval
getPostsForApproval(): Promise<SocialPost[]>

// Get posts by approval status
getPostsByApprovalStatus(status: 'pending' | 'approved' | 'rejected'): Promise<SocialPost[]>

// Get filtered posts
getPostsFiltered(filters: {
  creatorId?: string
  startDate?: string
  endDate?: string
  approvalStatus?: 'pending' | 'approved' | 'rejected'
}): Promise<SocialPost[]>

// Approve post
approvePost(id: string, comment?: string): Promise<SocialPost>

// Reject post
rejectPost(id: string, comment: string): Promise<SocialPost>

// Get approval history
getApprovalHistory(postId: string): Promise<PostHistoryEntry[]>

// Submit post for approval
submitPostForApproval(postId: string): Promise<SocialPost>

// Check if user needs approval
needsApproval(): Promise<boolean>

// Get post creators for filtering
getPostCreators(): Promise<Array<{ id: string; email: string; full_name: string | null }>>
```

## Workflow

### 1. Post-Erstellung
```
User ohne social_publish -> Erstellt Draft
User mit social_create_draft -> Kann Draft erstellen
```

### 2. Einreichung zur Genehmigung
```
User ohne social_publish -> Klickt "Zur Genehmigung einreichen"
Status: draft -> pending_approval
approval_status: null -> pending
```

### 3. Genehmigung
```
User mit social_publish -> Öffnet Approval Queue
Wählt Post -> Öffnet ApprovalDialog
Genehmigt mit optionalem Kommentar
Status: pending_approval -> approved
approval_status: pending -> approved
approved_by: user_id
approval_at: timestamp
approval_comment: optional
```

### 4. Ablehnung
```
User mit social_publish -> Öffnet Approval Queue
Wählt Post -> Öffnet ApprovalDialog
Lehnt ab mit Pflicht-Kommentar
Status: pending_approval -> draft
approval_status: pending -> rejected
approved_by: user_id
approval_at: timestamp
approval_comment: required (Grund)
```

### 5. Historie
```
Alle Aktionen werden automatisch in social_post_history protokolliert:
- created, edited
- submitted_for_approval
- approved, rejected
- scheduled, rescheduled
- published, failed
- cancelled, deleted
```

## Berechtigungen

### social_view
- Kann Posts und Approval-Queue sehen
- Erforderlich für alle Approval-Seiten

### social_create_draft
- Kann Posts erstellen und bearbeiten
- Kann Posts zur Genehmigung einreichen

### social_publish
- Kann Posts genehmigen
- Kann Posts ablehnen
- Kann direkt veröffentlichen (ohne Approval)

### social_schedule
- Kann genehmigte Posts planen

## Datenbank-Schema

### social_posts Tabelle
```sql
-- Approval Workflow Felder
approval_status VARCHAR(50) CHECK (approval_status IN ('pending', 'approved', 'rejected'))
approved_by UUID REFERENCES auth.users(id)
approval_comment TEXT
approval_at TIMESTAMP WITH TIME ZONE
```

### social_post_history Tabelle
```sql
-- Protokolliert alle Änderungen
id UUID PRIMARY KEY
post_id UUID REFERENCES social_posts(id) ON DELETE CASCADE
action VARCHAR(50) -- created, approved, rejected, etc.
changed_by UUID REFERENCES auth.users(id)
changes JSONB -- Details der Änderung
comment TEXT -- Kommentar (z.B. Ablehnungsgrund)
created_at TIMESTAMP
```

## Benachrichtigungen (TODO)

### E-Mail bei Genehmigung
```
An: Post-Ersteller
Betreff: Ihr Post wurde genehmigt
Inhalt: Post-Details, Kommentar (falls vorhanden), nächste Schritte
```

### E-Mail bei Ablehnung
```
An: Post-Ersteller
Betreff: Ihr Post wurde abgelehnt
Inhalt: Post-Details, Ablehnungsgrund, Überarbeitungshinweise
```

### E-Mail bei neuer Einreichung
```
An: Alle Benutzer mit social_publish
Betreff: Neuer Post wartet auf Genehmigung
Inhalt: Post-Vorschau, Link zur Approval-Queue
```

## Integration

### Navigation
Die Approval-Seite sollte in die Admin-Sidebar integriert werden:

```typescript
{
  title: 'Marketing',
  children: [
    {
      title: 'Social Publishing',
      children: [
        { title: 'Übersicht', href: '/admin/marketing/social' },
        { title: 'Posts', href: '/admin/marketing/social/posts' },
        { title: 'Genehmigungen', href: '/admin/marketing/social/approvals' }, // NEU
        { title: 'Kalender', href: '/admin/marketing/social/calendar' },
        { title: 'Analytics', href: '/admin/marketing/social/analytics' },
      ]
    }
  ]
}
```

### Badge-Counter in Navigation
```typescript
const pendingCount = await getPostsForApproval()
// Zeige Badge mit Anzahl wenn > 0
```

## Testing

### Testfälle
1. **User ohne social_publish:**
   - Erstellt Draft -> Reicht ein -> Status = pending_approval
   - Kann eigene Posts nicht genehmigen

2. **User mit social_publish:**
   - Sieht Approval-Queue
   - Kann Posts genehmigen/ablehnen
   - Muss Kommentar bei Ablehnung angeben

3. **Post-Workflow:**
   - Draft -> Pending -> Approved -> Scheduled -> Published
   - Draft -> Pending -> Rejected -> (zurück zu Draft)

4. **Filter:**
   - Nach Ersteller filtern
   - Nach Datum filtern
   - Kombinierte Filter

5. **Historie:**
   - Alle Aktionen werden protokolliert
   - Timeline zeigt chronologische Reihenfolge

## Abhängigkeiten

### NPM Packages
- `date-fns` - Datum-Formatierung (bereits installiert)
- `lucide-react` - Icons (bereits installiert)
- `sonner` - Toast-Benachrichtigungen (bereits installiert)

### shadcn/ui Components
- Dialog
- Badge
- Textarea
- Button
- Tabs
- Select
- Input
- Label
- Card
- Table
- Tooltip
- ScrollArea

## Nächste Schritte

1. **E-Mail-Benachrichtigungen implementieren**
   - Bei Genehmigung
   - Bei Ablehnung
   - Bei neuer Einreichung

2. **Navigation-Integration**
   - Link in Admin-Sidebar
   - Badge-Counter für ausstehende Posts

3. **Tests schreiben**
   - Unit-Tests für Komponenten
   - Integration-Tests für Workflow
   - E2E-Tests für komplette User-Journey

4. **Performance-Optimierung**
   - Server-seitige Paginierung für große Listen
   - Caching von Statistiken
   - Optimistische Updates

## Status

✅ **TEAM-005: Approval Workflow für Social Posts** - ABGESCHLOSSEN

- ✅ Komponenten erstellt
- ✅ Server Actions implementiert
- ✅ Approvals Page erstellt
- ✅ Datenbank-Schema (bereits in Migration 018)
- ⏳ E-Mail-Benachrichtigungen (TODO)
- ⏳ Navigation-Integration (TODO)
