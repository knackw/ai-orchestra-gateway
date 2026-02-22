'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { useTheme } from 'next-themes';
import {
    Accessibility,
    Type,
    Contrast,
    MousePointer2,
    ZoomIn,
    RotateCcw,
    Eye,
    Underline,
    Moon,
    SunMedium,
    Volume2,
    VolumeX,
    Play,
    Square,
    EyeOff,
    Glasses,
    Palette,
    BookOpen,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
    Sheet,
    SheetContent,
    SheetDescription,
    SheetHeader,
    SheetTitle,
} from '@/components/ui/sheet';
import { Slider } from '@/components/ui/slider';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { useTTS } from '@/hooks/useTTS';

// Types
type ContrastLevel = 'normal' | 'medium' | 'high' | 'maximum';
type ColorBlindMode = 'none' | 'protanopia' | 'deuteranopia' | 'tritanopia' | 'achromatopsia';

interface AccessibilitySettings {
    fontSize: number;
    highContrast: boolean;
    reducedMotion: boolean;
    largerCursor: boolean;
    underlineLinks: boolean;
    focusHighlight: boolean;
    zoom: number;
    contrastLevel: ContrastLevel;
    nightMode: boolean;
    dyslexiaFont: boolean;
    blueLightFilter: boolean;
    colorBlindMode: ColorBlindMode;
    hideMedia: boolean;
    readingMask: boolean;
    ttsEnabled: boolean;
    ttsRate: number;
}

const DEFAULT_SETTINGS: AccessibilitySettings = {
    fontSize: 100,
    highContrast: false,
    reducedMotion: false,
    largerCursor: false,
    underlineLinks: false,
    focusHighlight: false,
    zoom: 100,
    contrastLevel: 'normal',
    nightMode: false,
    dyslexiaFont: false,
    blueLightFilter: false,
    colorBlindMode: 'none',
    hideMedia: false,
    readingMask: false,
    ttsEnabled: false,
    ttsRate: 1.0,
};

const STORAGE_KEY = 'ai-orchestra-accessibility-settings';

const CONTRAST_OPTIONS: { value: ContrastLevel; label: string }[] = [
    { value: 'normal', label: 'Normal' },
    { value: 'medium', label: 'Medium' },
    { value: 'high', label: 'High (AAA)' },
    { value: 'maximum', label: 'Maximum' },
];

const COLORBLIND_OPTIONS: { value: ColorBlindMode; label: string }[] = [
    { value: 'none', label: 'None' },
    { value: 'protanopia', label: 'Protanopia (Red)' },
    { value: 'deuteranopia', label: 'Deuteranopia (Green)' },
    { value: 'tritanopia', label: 'Tritanopia (Blue)' },
    { value: 'achromatopsia', label: 'Achromatopsia' },
];

export function AccessibilityPanel() {
    const { theme, setTheme } = useTheme();
    const [mounted, setMounted] = useState(false);
    const [isOpen, setIsOpen] = useState(false);
    const [settings, setSettings] = useState<AccessibilitySettings>(DEFAULT_SETTINGS);
    const { speak, stop, speaking, supported: ttsSupported, setRate: setTTSRate } = useTTS();

    const isDark = theme === 'dark';
    const textPrimary = isDark ? 'text-gray-100' : 'text-gray-900';
    const textSecondary = isDark ? 'text-gray-400' : 'text-gray-600';
    const textMuted = isDark ? 'text-gray-300' : 'text-gray-700';
    const borderColor = isDark ? 'border-gray-600' : 'border-gray-300';
    const hoverBg = isDark ? 'hover:bg-gray-700' : 'hover:bg-gray-100';
    const sectionBg = isDark ? 'bg-gray-800/50' : 'bg-gray-50';

    useEffect(() => {
        setMounted(true);
        const stored = localStorage.getItem(STORAGE_KEY);
        if (stored) {
            try {
                const parsed = JSON.parse(stored);
                setSettings({ ...DEFAULT_SETTINGS, ...parsed });
            } catch (e) {
                console.error('Failed to parse accessibility settings:', e);
            }
        }
    }, []);

    useEffect(() => {
        if (!mounted) return;

        const root = document.documentElement;

        root.style.fontSize = `${settings.fontSize}%`;

        if (settings.zoom !== 100) {
            document.body.style.zoom = (settings.zoom / 100).toString();
        } else {
            document.body.style.zoom = '';
        }

        root.classList.remove(
            'high-contrast',
            'a11y-contrast-medium',
            'a11y-contrast-high',
            'a11y-contrast-maximum'
        );

        if (settings.contrastLevel !== 'normal') {
            root.classList.add(`a11y-contrast-${settings.contrastLevel}`);
        }
        if (settings.highContrast && settings.contrastLevel === 'normal') {
            root.classList.add('high-contrast');
        }

        root.classList.toggle('reduce-motion', settings.reducedMotion);
        root.classList.toggle('larger-cursor', settings.largerCursor);
        root.classList.toggle('underline-links', settings.underlineLinks);
        root.classList.toggle('focus-highlight', settings.focusHighlight);
        root.classList.toggle('a11y-night-mode', settings.nightMode);
        root.classList.toggle('a11y-dyslexia-font', settings.dyslexiaFont);
        root.classList.toggle('a11y-blue-light-filter', settings.blueLightFilter);

        root.classList.remove(
            'colorblind-protanopia',
            'colorblind-deuteranopia',
            'colorblind-tritanopia',
            'colorblind-achromatopsia'
        );
        if (settings.colorBlindMode !== 'none') {
            root.classList.add(`colorblind-${settings.colorBlindMode}`);
        }

        root.classList.toggle('a11y-hide-media', settings.hideMedia);
        root.classList.toggle('a11y-reading-mask', settings.readingMask);

        setTTSRate(settings.ttsRate);
        localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
    }, [settings, mounted, setTTSRate]);

    useEffect(() => {
        if (!mounted || !settings.readingMask) return;

        const handleMouseMove = (e: MouseEvent) => {
            document.documentElement.style.setProperty('--reading-mask-y', `${e.clientY}px`);
        };

        window.addEventListener('mousemove', handleMouseMove);
        return () => window.removeEventListener('mousemove', handleMouseMove);
    }, [mounted, settings.readingMask]);

    const updateSetting = useCallback(
        <K extends keyof AccessibilitySettings>(key: K, value: AccessibilitySettings[K]) => {
            setSettings((prev) => ({ ...prev, [key]: value }));
        },
        []
    );

    const resetSettings = useCallback(() => {
        setSettings(DEFAULT_SETTINGS);
        stop();
        localStorage.removeItem(STORAGE_KEY);
    }, [stop]);

    const testTTS = useCallback(() => {
        if (speaking) {
            stop();
        } else {
            speak('This is a test of the text-to-speech feature. AI Orchestra Gateway makes AI integration easy!');
        }
    }, [speak, stop, speaking]);

    if (!mounted) {
        return null;
    }

    return (
        <>
            {/* Fixed Tab on Right Edge */}
            <button
                onClick={() => setIsOpen(true)}
                className={`
          fixed right-0 top-1/2 -translate-y-1/2 z-40
          flex items-center justify-center
          w-11 h-14
          bg-primary hover:bg-primary/90
          text-primary-foreground
          rounded-l-xl
          shadow-lg hover:shadow-xl
          transition-all duration-300 ease-out
          hover:w-14
          focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2
          ${isOpen ? 'opacity-0 pointer-events-none' : 'opacity-100'}
        `}
                aria-label="Open Accessibility Settings"
                title="Accessibility"
                data-testid="accessibility-trigger"
            >
                <Accessibility className="h-6 w-6" />
            </button>

            {/* Sheet Panel */}
            <Sheet open={isOpen} onOpenChange={setIsOpen}>
                <SheetContent
                    side="right"
                    className={`w-[380px] sm:w-[440px] overflow-y-auto ${isDark ? 'bg-gray-900' : 'bg-white'}`}
                    aria-describedby="accessibility-description"
                    data-testid="accessibility-panel"
                >
                    <SheetHeader>
                        <SheetTitle className={`flex items-center gap-2 ${textPrimary}`}>
                            <Accessibility className="h-5 w-5 text-primary" />
                            Accessibility
                        </SheetTitle>
                        <SheetDescription id="accessibility-description" className={textSecondary}>
                            Customize the display to your needs
                        </SheetDescription>
                    </SheetHeader>

                    <div className="mt-6 space-y-5">
                        {/* Display Section */}
                        <div className={`p-4 rounded-lg ${sectionBg}`}>
                            <h3 className={`text-sm font-semibold mb-4 ${textPrimary}`}>Display</h3>

                            <div className="space-y-3 mb-4">
                                <div className="flex items-center justify-between">
                                    <Label htmlFor="font-size" className={`flex items-center gap-2 ${textPrimary}`}>
                                        <Type className="h-4 w-4" />
                                        Font Size
                                    </Label>
                                    <span className={`text-sm font-medium ${textSecondary}`}>{settings.fontSize}%</span>
                                </div>
                                <div className="flex items-center gap-3">
                                    <span className={`text-xs ${textMuted}`}>A</span>
                                    <Slider
                                        id="font-size"
                                        min={80}
                                        max={150}
                                        step={10}
                                        value={[settings.fontSize]}
                                        onValueChange={([value]) => updateSetting('fontSize', value)}
                                        aria-label={`Font size: ${settings.fontSize}%`}
                                        className="flex-1"
                                    />
                                    <span className={`text-lg font-bold ${textMuted}`}>A</span>
                                </div>
                            </div>

                            <div className="space-y-3">
                                <div className="flex items-center justify-between">
                                    <Label htmlFor="zoom" className={`flex items-center gap-2 ${textPrimary}`}>
                                        <ZoomIn className="h-4 w-4" />
                                        Page Zoom
                                    </Label>
                                    <span className={`text-sm font-medium ${textSecondary}`}>{settings.zoom}%</span>
                                </div>
                                <Slider
                                    id="zoom"
                                    min={100}
                                    max={200}
                                    step={10}
                                    value={[settings.zoom]}
                                    onValueChange={([value]) => updateSetting('zoom', value)}
                                    aria-label={`Page zoom: ${settings.zoom}%`}
                                    data-testid="zoom-slider"
                                />
                            </div>
                        </div>

                        {/* Contrast & Colors Section */}
                        <div className={`p-4 rounded-lg ${sectionBg}`}>
                            <h3 className={`text-sm font-semibold mb-4 ${textPrimary}`}>Contrast & Colors</h3>

                            <div className="space-y-2 mb-4">
                                <Label htmlFor="contrast-level" className={`flex items-center gap-2 ${textPrimary}`}>
                                    <Contrast className="h-4 w-4" />
                                    Contrast Level
                                </Label>
                                <Select
                                    value={settings.contrastLevel}
                                    onValueChange={(value: ContrastLevel) => updateSetting('contrastLevel', value)}
                                >
                                    <SelectTrigger id="contrast-level" data-testid="contrast-select">
                                        <SelectValue placeholder="Select contrast" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {CONTRAST_OPTIONS.map((opt) => (
                                            <SelectItem key={opt.value} value={opt.value}>
                                                {opt.label}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>

                            <ToggleSetting
                                id="night-mode"
                                icon={<Moon className="h-4 w-4" />}
                                label="Night Mode"
                                description="Warmer colors for less eye strain"
                                checked={settings.nightMode}
                                onChange={(checked) => updateSetting('nightMode', checked)}
                                textPrimary={textPrimary}
                                textSecondary={textSecondary}
                            />

                            <ToggleSetting
                                id="blue-light-filter"
                                icon={<SunMedium className="h-4 w-4" />}
                                label="Blue Light Filter"
                                description="Reduces blue light emission"
                                checked={settings.blueLightFilter}
                                onChange={(checked) => updateSetting('blueLightFilter', checked)}
                                textPrimary={textPrimary}
                                textSecondary={textSecondary}
                            />

                            <div className="space-y-2 mt-4">
                                <Label htmlFor="colorblind-mode" className={`flex items-center gap-2 ${textPrimary}`}>
                                    <Palette className="h-4 w-4" />
                                    Color Blindness Adjustment
                                </Label>
                                <Select
                                    value={settings.colorBlindMode}
                                    onValueChange={(value: ColorBlindMode) => updateSetting('colorBlindMode', value)}
                                >
                                    <SelectTrigger id="colorblind-mode" data-testid="colorblind-select">
                                        <SelectValue placeholder="Select mode" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {COLORBLIND_OPTIONS.map((opt) => (
                                            <SelectItem key={opt.value} value={opt.value}>
                                                {opt.label}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>
                        </div>

                        {/* Reading Section */}
                        <div className={`p-4 rounded-lg ${sectionBg}`}>
                            <h3 className={`text-sm font-semibold mb-4 ${textPrimary}`}>Reading</h3>

                            <ToggleSetting
                                id="dyslexia-font"
                                icon={<Glasses className="h-4 w-4" />}
                                label="Dyslexia Font"
                                description="OpenDyslexic for better readability"
                                checked={settings.dyslexiaFont}
                                onChange={(checked) => updateSetting('dyslexiaFont', checked)}
                                textPrimary={textPrimary}
                                textSecondary={textSecondary}
                            />

                            <ToggleSetting
                                id="reading-mask"
                                icon={<BookOpen className="h-4 w-4" />}
                                label="Reading Mask"
                                description="Highlights current reading line"
                                checked={settings.readingMask}
                                onChange={(checked) => updateSetting('readingMask', checked)}
                                textPrimary={textPrimary}
                                textSecondary={textSecondary}
                            />

                            <ToggleSetting
                                id="hide-media"
                                icon={<EyeOff className="h-4 w-4" />}
                                label="Hide Media"
                                description="Hides images and videos"
                                checked={settings.hideMedia}
                                onChange={(checked) => updateSetting('hideMedia', checked)}
                                textPrimary={textPrimary}
                                textSecondary={textSecondary}
                            />
                        </div>

                        {/* Navigation Section */}
                        <div className={`p-4 rounded-lg ${sectionBg}`}>
                            <h3 className={`text-sm font-semibold mb-4 ${textPrimary}`}>Navigation</h3>

                            <ToggleSetting
                                id="reduced-motion"
                                icon={<Eye className="h-4 w-4" />}
                                label="Reduce Animations"
                                description="Less motion on the page"
                                checked={settings.reducedMotion}
                                onChange={(checked) => updateSetting('reducedMotion', checked)}
                                textPrimary={textPrimary}
                                textSecondary={textSecondary}
                            />

                            <ToggleSetting
                                id="larger-cursor"
                                icon={<MousePointer2 className="h-4 w-4" />}
                                label="Larger Cursor"
                                description="More visible mouse pointer"
                                checked={settings.largerCursor}
                                onChange={(checked) => updateSetting('largerCursor', checked)}
                                textPrimary={textPrimary}
                                textSecondary={textSecondary}
                            />

                            <ToggleSetting
                                id="underline-links"
                                icon={<Underline className="h-4 w-4" />}
                                label="Underline Links"
                                description="All links visibly underlined"
                                checked={settings.underlineLinks}
                                onChange={(checked) => updateSetting('underlineLinks', checked)}
                                textPrimary={textPrimary}
                                textSecondary={textSecondary}
                            />

                            <ToggleSetting
                                id="focus-highlight"
                                icon={<ZoomIn className="h-4 w-4" />}
                                label="Focus Highlight"
                                description="Stronger focus ring for keyboard users"
                                checked={settings.focusHighlight}
                                onChange={(checked) => updateSetting('focusHighlight', checked)}
                                textPrimary={textPrimary}
                                textSecondary={textSecondary}
                            />
                        </div>

                        {/* Text-to-Speech Section */}
                        {ttsSupported && (
                            <div className={`p-4 rounded-lg ${sectionBg}`}>
                                <h3 className={`text-sm font-semibold mb-4 ${textPrimary}`}>Text-to-Speech</h3>

                                <ToggleSetting
                                    id="tts-enabled"
                                    icon={settings.ttsEnabled ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
                                    label="Read Text Aloud"
                                    description="Uses Web Speech API to read text"
                                    checked={settings.ttsEnabled}
                                    onChange={(checked) => updateSetting('ttsEnabled', checked)}
                                    textPrimary={textPrimary}
                                    textSecondary={textSecondary}
                                />

                                {settings.ttsEnabled && (
                                    <>
                                        <div className="space-y-2 mt-4">
                                            <div className="flex items-center justify-between">
                                                <Label htmlFor="tts-rate" className={`text-sm ${textPrimary}`}>
                                                    Speed
                                                </Label>
                                                <span className={`text-sm ${textSecondary}`}>
                                                    {Math.round(settings.ttsRate * 100)}%
                                                </span>
                                            </div>
                                            <Slider
                                                id="tts-rate"
                                                min={50}
                                                max={200}
                                                step={25}
                                                value={[settings.ttsRate * 100]}
                                                onValueChange={([value]) => updateSetting('ttsRate', value / 100)}
                                                aria-label={`Speech rate: ${Math.round(settings.ttsRate * 100)}%`}
                                                data-testid="tts-rate-slider"
                                            />
                                        </div>

                                        <Button
                                            variant="outline"
                                            size="sm"
                                            onClick={testTTS}
                                            className={`mt-3 w-full ${borderColor} ${textPrimary} ${hoverBg}`}
                                            data-testid="tts-test-button"
                                        >
                                            {speaking ? (
                                                <>
                                                    <Square className="h-4 w-4 mr-2" />
                                                    Stop
                                                </>
                                            ) : (
                                                <>
                                                    <Play className="h-4 w-4 mr-2" />
                                                    Test
                                                </>
                                            )}
                                        </Button>

                                        <p className={`text-xs mt-2 ${textSecondary}`}>
                                            Tip: Select text to read it aloud
                                        </p>
                                    </>
                                )}
                            </div>
                        )}

                        <Separator className={isDark ? 'bg-gray-700' : 'bg-gray-200'} />

                        {/* Theme Section */}
                        <div className="space-y-3">
                            <Label className={`flex items-center gap-2 ${textPrimary}`}>
                                <Contrast className="h-4 w-4" />
                                Color Scheme
                            </Label>
                            <div className="grid grid-cols-3 gap-2">
                                <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={() => setTheme('light')}
                                    className={`w-full ${theme === 'light' ? 'bg-primary text-primary-foreground border-primary' : `${borderColor} ${textPrimary} ${hoverBg}`}`}
                                    data-testid="theme-light"
                                >
                                    Light
                                </Button>
                                <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={() => setTheme('dark')}
                                    className={`w-full ${theme === 'dark' ? 'bg-primary text-primary-foreground border-primary' : `${borderColor} ${textPrimary} ${hoverBg}`}`}
                                    data-testid="theme-dark"
                                >
                                    Dark
                                </Button>
                                <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={() => setTheme('system')}
                                    className={`w-full ${theme === 'system' ? 'bg-primary text-primary-foreground border-primary' : `${borderColor} ${textPrimary} ${hoverBg}`}`}
                                    data-testid="theme-system"
                                >
                                    System
                                </Button>
                            </div>
                        </div>

                        <Separator className={isDark ? 'bg-gray-700' : 'bg-gray-200'} />

                        {/* Reset Button */}
                        <Button
                            variant="outline"
                            onClick={resetSettings}
                            className="w-full"
                            data-testid="reset-settings"
                        >
                            <RotateCcw className="h-4 w-4 mr-2" />
                            Reset Settings
                        </Button>
                    </div>
                </SheetContent>
            </Sheet>
        </>
    );
}

// Helper Component
interface ToggleSettingProps {
    id: string;
    icon: React.ReactNode;
    label: string;
    description: string;
    checked: boolean;
    onChange: (checked: boolean) => void;
    textPrimary: string;
    textSecondary: string;
}

function ToggleSetting({
    id,
    icon,
    label,
    description,
    checked,
    onChange,
    textPrimary,
    textSecondary,
}: ToggleSettingProps) {
    return (
        <div className="flex items-center justify-between py-2">
            <Label htmlFor={id} className={`flex items-center gap-2 cursor-pointer ${textPrimary}`}>
                {icon}
                <div>
                    <div>{label}</div>
                    <div className={`text-xs font-normal ${textSecondary}`}>{description}</div>
                </div>
            </Label>
            <Switch id={id} checked={checked} onCheckedChange={onChange} />
        </div>
    );
}

export default AccessibilityPanel;
