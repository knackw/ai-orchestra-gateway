'use client';

/**
 * SVG Filters for Color Blindness Simulation
 * 
 * These filters simulate different types of color blindness.
 * Based on scientifically accurate color transformation matrices.
 * 
 * Include this component once in your app layout.
 */
export function ColorBlindnessFilters() {
    return (
        <svg className="a11y-svg-filters" aria-hidden="true">
            <defs>
                {/* Protanopia (Red-Blindness) - ~1% of males */}
                <filter id="protanopia-filter">
                    <feColorMatrix
                        type="matrix"
                        values="0.567, 0.433, 0,     0, 0
                    0.558, 0.442, 0,     0, 0
                    0,     0.242, 0.758, 0, 0
                    0,     0,     0,     1, 0"
                    />
                </filter>

                {/* Deuteranopia (Green-Blindness) - ~1% of males */}
                <filter id="deuteranopia-filter">
                    <feColorMatrix
                        type="matrix"
                        values="0.625, 0.375, 0,   0, 0
                    0.7,   0.3,   0,   0, 0
                    0,     0.3,   0.7, 0, 0
                    0,     0,     0,   1, 0"
                    />
                </filter>

                {/* Tritanopia (Blue-Blindness) - ~0.001% of population */}
                <filter id="tritanopia-filter">
                    <feColorMatrix
                        type="matrix"
                        values="0.95, 0.05,  0,     0, 0
                    0,    0.433, 0.567, 0, 0
                    0,    0.475, 0.525, 0, 0
                    0,    0,     0,     1, 0"
                    />
                </filter>
            </defs>
        </svg>
    );
}
