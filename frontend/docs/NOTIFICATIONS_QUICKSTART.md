# Benachrichtigungssystem - Quickstart Guide

## Schnellstart für Entwickler

### 1. Neue Benachrichtigung erstellen

```typescript
// In einer Server Action oder API Route
import { createNotification } from '@/lib/actions/admin/notifications';

await createNotification({
  user_id: user.id,
  tenant_id: user.tenant_id,
  type: 'post_published', // Siehe verfügbare Typen unten
  title: 'Beitrag veröffentlicht',
  message: 'Ihr Beitrag wurde erfolgreich auf LinkedIn veröffentlicht.',
  data: { // Optional: zusätzliche Metadaten
    post_id: '123',
    platform: 'LinkedIn'
  }
});
```

### 2. Verfügbare Benachrichtigungstypen

```typescript
type NotificationType =
  | 'post_published'      // Beitrag erfolgreich veröffentlicht
  | 'post_failed'         // Veröffentlichung fehlgeschlagen
  | 'token_expiring'      // API-Token läuft bald ab
  | 'seo_warning'         // SEO-Warnungen
  | 'weekly_report'       // Wöchentlicher Bericht
  | 'system'              // System-Benachrichtigungen
  | 'billing'             // Abrechnungs-Benachrichtigungen
  | 'security';           // Sicherheitswarnungen
```

### 3. NotificationBell in Layout integrieren

```tsx
import { NotificationBell } from '@/components/admin/notifications';

export function MyLayout() {
  return (
    <header>
      {/* ... andere Header-Elemente */}
      <NotificationBell userId={user.id} />
    </header>
  );
}
```

### 4. Vollständige Benachrichtigungsliste anzeigen

```tsx
import { NotificationsList } from '@/components/admin/notifications';

export function NotificationsPage() {
  return (
    <div>
      <h1>Benachrichtigungen</h1>
      <NotificationsList userId={user.id} />
    </div>
  );
}
```

### 5. Nur ungelesene Benachrichtigungen anzeigen

```tsx
<NotificationsList
  userId={user.id}
  initialFilters={{ is_read: false }}
/>
```

### 6. Benachrichtigungseinstellungen anzeigen

```tsx
import { NotificationPreferences } from '@/components/admin/notifications';

export function SettingsPage() {
  return (
    <div>
      <h1>Einstellungen</h1>
      <NotificationPreferences userId={user.id} />
    </div>
  );
}
```

### 7. Benachrichtigungen programmatisch abrufen

```typescript
import { getNotifications } from '@/lib/actions/admin/notifications';

// Alle Benachrichtigungen
const { data, success } = await getNotifications(userId);

// Mit Filtern
const { data, success } = await getNotifications(userId, {
  type: 'post_published',  // Nur bestimmter Typ
  is_read: false,          // Nur ungelesene
  limit: 10,               // Max. 10 Ergebnisse
  offset: 0                // Für Pagination
});
```

### 8. Ungelesene Anzahl abrufen

```typescript
import { getUnreadCount } from '@/lib/actions/admin/notifications';

const { count, success } = await getUnreadCount(userId);
console.log(`${count} ungelesene Benachrichtigungen`);
```

### 9. Benachrichtigungen als gelesen markieren

```typescript
import { markAsRead, markAllAsRead } from '@/lib/actions/admin/notifications';

// Einzelne Benachrichtigung
await markAsRead(notificationId);

// Alle Benachrichtigungen
await markAllAsRead(userId);
```

### 10. Benachrichtigungen löschen

```typescript
import { deleteNotification, deleteAllRead } from '@/lib/actions/admin/notifications';

// Einzelne Benachrichtigung
await deleteNotification(notificationId);

// Alle gelesenen Benachrichtigungen
await deleteAllRead(userId);
```

## Beispiel: Social Media Post Handler

```typescript
async function handlePostPublish(post: Post, user: User) {
  try {
    // Post veröffentlichen
    const result = await publishToSocialMedia(post);

    if (result.success) {
      // Erfolgs-Benachrichtigung
      await createNotification({
        user_id: user.id,
        tenant_id: user.tenant_id,
        type: 'post_published',
        title: 'Beitrag erfolgreich veröffentlicht',
        message: `Ihr Beitrag "${post.title}" wurde auf ${post.platform} veröffentlicht.`,
        data: {
          post_id: post.id,
          platform: post.platform,
          post_url: result.url,
          published_at: new Date().toISOString()
        }
      });
    } else {
      // Fehler-Benachrichtigung
      await createNotification({
        user_id: user.id,
        tenant_id: user.tenant_id,
        type: 'post_failed',
        title: 'Fehler beim Veröffentlichen',
        message: `Der Beitrag "${post.title}" konnte nicht veröffentlicht werden: ${result.error}`,
        data: {
          post_id: post.id,
          platform: post.platform,
          error: result.error
        }
      });
    }
  } catch (error) {
    console.error('Post publish error:', error);
  }
}
```

## Beispiel: Token Expiry Checker (Cronjob)

```typescript
async function checkExpiringTokens() {
  const tokens = await getTokensExpiringIn7Days();

  for (const token of tokens) {
    const user = await getUserByTokenId(token.id);

    await createNotification({
      user_id: user.id,
      tenant_id: user.tenant_id,
      type: 'token_expiring',
      title: 'API-Token läuft bald ab',
      message: `Ihr ${token.platform} API-Token läuft in 7 Tagen ab. Bitte erneuern Sie den Token.`,
      data: {
        token_id: token.id,
        platform: token.platform,
        expiry_date: token.expires_at,
        days_remaining: 7
      }
    });
  }
}
```

## Beispiel: SEO Warnung

```typescript
async function checkSEO(post: Post, user: User) {
  const warnings = await analyzeSEO(post);

  if (warnings.length > 0) {
    const warningText = warnings.map(w => w.message).join(', ');

    await createNotification({
      user_id: user.id,
      tenant_id: user.tenant_id,
      type: 'seo_warning',
      title: 'SEO-Warnung',
      message: `Beitrag "${post.title}": ${warningText}`,
      data: {
        post_id: post.id,
        warnings: warnings,
        seo_score: post.seo_score
      }
    });
  }
}
```

## Styling anpassen

### NotificationItem Icon-Farben ändern

```typescript
// In NotificationItem.tsx
function getNotificationColor(type: NotificationType) {
  switch (type) {
    case 'post_published':
      return 'text-green-500';  // Ändern Sie hier die Farbe
    // ...
  }
}
```

### Badge-Position anpassen

```tsx
// In NotificationBell.tsx
<Badge
  variant="destructive"
  className="absolute -top-1 -right-1 h-5 w-5"  // Position hier anpassen
>
  {unreadCount}
</Badge>
```

## Performance-Tipps

1. **Pagination nutzen:**
   ```typescript
   const { data } = await getNotifications(userId, {
     limit: 20,
     offset: page * 20
   });
   ```

2. **Alte Benachrichtigungen regelmäßig löschen:**
   ```sql
   -- Cronjob (z.B. täglich)
   DELETE FROM user_notifications
   WHERE is_read = true
   AND read_at < NOW() - INTERVAL '30 days';
   ```

3. **Indexes nutzen:**
   - Bereits implementiert für häufige Queries
   - Bei neuen Queries ggf. zusätzliche Indexes erstellen

## Debugging

### Console-Logs aktivieren

Alle Server Actions loggen Fehler in der Console:

```typescript
// In Browser Console
const result = await getNotifications(userId);
console.log('Result:', result);
```

### RLS Policies prüfen

```sql
-- In Supabase SQL Editor
SELECT * FROM user_notifications
WHERE user_id = 'your-user-id';
```

### Unread Count manuell prüfen

```sql
SELECT COUNT(*) FROM user_notifications
WHERE user_id = 'your-user-id'
AND is_read = false;
```

## Häufige Fehler

### "Failed to fetch notifications"
- Prüfen: Supabase-Verbindung
- Prüfen: RLS Policies
- Prüfen: User ist authentifiziert

### Badge zeigt 0, obwohl Benachrichtigungen vorhanden
- Prüfen: `get_unread_notification_count` Funktion existiert
- Prüfen: RLS Policy erlaubt Zugriff
- Browser-Cache leeren

### Benachrichtigungen erscheinen nicht sofort
- Seite neu laden oder
- Real-time Subscriptions implementieren (Phase 6)

## Weitere Ressourcen

- **Vollständige Dokumentation:** `/frontend/NOTIFICATIONS_IMPLEMENTATION.md`
- **Datenbank Schema:** `/migrations/019_notifications.sql`
- **Server Actions:** `/frontend/src/lib/actions/admin/notifications.ts`
- **Components:** `/frontend/src/components/admin/notifications/`
