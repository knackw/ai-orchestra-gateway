'use client';

import { FeedbackWidget } from '@/components/feedback';
import { AccessibilityPanel } from '@/components/accessibility';
import { ColorBlindnessFilters } from '@/components/accessibility';

/**
 * Client-side global widgets
 * Includes AccessibilityPanel (enhanced), FeedbackWidget, and ColorBlindnessFilters
 */
export function GlobalWidgets() {
    return (
        <>
            <ColorBlindnessFilters />
            <AccessibilityPanel />
            <FeedbackWidget buttonVariant="floating" />
        </>
    );
}

export default GlobalWidgets;
