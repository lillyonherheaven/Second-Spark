// Generated from design/second-spark.dna.json by npm run tokens. Do not edit.
export const tokens = {
  "color": {
    "paper": "rgb(245, 240, 230)",
    "paperLight": "rgb(251, 248, 241)",
    "paperDeep": "rgb(237, 229, 215)",
    "surfaceRaised": "rgb(255, 252, 246)",
    "ink": "rgb(41, 39, 32)",
    "inkSoft": "rgb(81, 77, 67)",
    "inkMuted": "rgb(103, 95, 82)",
    "inkFaint": "rgb(162, 154, 140)",
    "line": "rgb(217, 208, 193)",
    "lineStrong": "rgb(191, 179, 159)",
    "terracotta": "rgb(185, 99, 67)",
    "terracottaSoft": "rgb(231, 197, 180)",
    "terracottaInk": "rgb(138, 65, 40)",
    "sage": "rgb(119, 131, 106)",
    "sageSoft": "rgb(221, 227, 212)",
    "sageInk": "rgb(78, 91, 67)",
    "amber": "rgb(195, 146, 63)",
    "amberSoft": "rgb(240, 223, 192)",
    "amberInk": "rgb(110, 78, 20)",
    "slate": "rgb(115, 124, 128)",
    "slateSoft": "rgb(223, 227, 226)",
    "slateInk": "rgb(76, 86, 89)",
    "scrim": "rgba(41,39,32,0.38)"
  },
  "typography": {
    "heading": "Newsreader, Georgia, serif",
    "body": "Inter, system-ui, sans-serif",
    "bodySize": "0.95rem",
    "bodyLineHeight": 1.65,
    "metaSize": "0.72rem",
    "metaTransform": "uppercase",
    "metaTracking": "0.06em"
  },
  "spacing": [
    4,
    8,
    12,
    16,
    24,
    32,
    48
  ],
  "radius": {
    "sm": 5,
    "md": 10,
    "lg": 15
  },
  "elevation": {
    "e0": "none",
    "e1": "0 2px 5px rgba(53,43,27,.05), 0 12px 28px rgba(53,43,27,.07)",
    "e2": "0 4px 8px rgba(53,43,27,.07), 0 16px 36px rgba(53,43,27,.10)",
    "e3": "0 6px 12px rgba(53,43,27,.09), 0 24px 48px rgba(53,43,27,.14)"
  },
  "layout": {
    "content": 1180,
    "sidebar": 220,
    "drawer": 420,
    "modal": 560,
    "settings": 640
  },
  "motion": {
    "micro": 120,
    "short": 200,
    "max": 240,
    "stagger": 30,
    "ease": "cubic-bezier(.22,.61,.36,1)"
  },
  "style": {
    "background": "paper",
    "text": "ink",
    "secondaryText": "inkSoft",
    "mutedText": "inkMuted",
    "decorationOnly": [
      "inkFaint"
    ]
  },
  "effects": {
    "overlay": "scrim"
  },
  "components": {
    "blockerState": {
      "resolved": {
        "background": "sageSoft",
        "text": "sageInk",
        "label": "Done"
      },
      "unresolved": {
        "background": "terracottaSoft",
        "text": "terracottaInk",
        "label": "Open"
      },
      "unknown": {
        "background": "slateSoft",
        "text": "slateInk",
        "label": "Unknown"
      }
    },
    "provenance": {
      "observed": {
        "border": "1px solid",
        "text": "inkSoft",
        "label": "OBSERVED"
      },
      "reconstructed": {
        "border": "1px dashed",
        "text": "inkSoft",
        "label": "RECONSTRUCTED FROM CHANGELOG"
      },
      "inferred": {
        "border": "1px dotted",
        "text": "inkSoft",
        "label": "INFERRED"
      },
      "unknown": {
        "background": "slateSoft",
        "text": "slateInk",
        "label": "UNKNOWN"
      }
    },
    "freshness": {
      "fresh": "sageInk",
      "aging": "inkSoft",
      "stale": "amberInk"
    },
    "stamp": {
      "WORTH REOPENING": "terracottaInk",
      "NEW EVIDENCE": "sageInk",
      "NEEDS A HUMAN REVIEW": "amberInk",
      "ALREADY REVIVED": "ink"
    }
  }
} as const;
export const { color, typography, spacing, radius, elevation, layout, motion, style, effects, components } = tokens;

// DNA durations are milliseconds. GSAP uses seconds.
export const seconds = (key: Exclude<keyof typeof motion, "ease">) => motion[key] / 1000;
