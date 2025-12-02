# 🎯 Quick Start Guide - Aura Tarot Components

## 🚀 Getting Started

Your development server is running at: **http://localhost:3000**

### View All Screens

Navigate to: **http://localhost:3000/demo**

This demo page allows you to:

- Switch between all screens using the bottom navigation
- See all components in action
- Test responsive layouts

---

## 📋 Component Overview

### ✨ Basic Components (Building Blocks)

1. **Input** - Question input with submit button
2. **Logo** - Aura brand logo
3. **PageHeader** - Consistent page headers
4. **ChatBubble** - Conversation-style messages
5. **ActionButton** - Primary/secondary buttons
6. **TarotCardBack** - Individual card display
7. **CardDeck** - Spread of selectable cards
8. **Icons** - StarIcon, DownArrowIcon, CloseIcon
9. **ScreenLayout** - Consistent page wrapper

### 🖼️ Screen Components (Full Pages)

1. **Hero** - Initial landing page
2. **CardSelectionScreen** - Choose your card
3. **CardAnimationScreen** - Card selection animation
4. **CardRevealModal** - Reveal selected card
5. **ReadingResultScreen** - Show reading results
6. **ExpandedReadingScreen** - Full reading view

---

## 💡 Usage Examples

### Example 1: Using Input Component

```tsx
import Input from "@/components/Input";

const [question, setQuestion] = useState("");

<Input
  placeholder="Ask your question..."
  value={question}
  onChange={(e) => setQuestion(e.target.value)}
  onSubmit={() => console.log(question)}
  buttonText="Ask"
/>;
```

### Example 2: Using CardDeck Component

```tsx
import CardDeck from "@/components/CardDeck";

<CardDeck
  onCardSelect={(index) => {
    console.log("Selected card:", index);
  }}
  cardCount={20}
/>;
```

### Example 3: Using ActionButton

```tsx
import ActionButton from "@/components/ActionButton";

<ActionButton variant="primary" onClick={() => console.log("Clicked!")}>
  Continue
</ActionButton>;
```

### Example 4: Building a Screen

```tsx
import ScreenLayout from "@/components/ScreenLayout";
import Logo from "@/components/Logo";
import PageHeader from "@/components/PageHeader";

<ScreenLayout showLogo={true} showHeader={true} headerText="Ask the Universe a Question">
  {/* Your content here */}
</ScreenLayout>;
```

---

## 🎨 Styling Guide

### Colors Available

```tsx
// Tailwind classes
className="text-primary"    // #D2C8E0 (Lavender)
className="text-secondary"  // #E5C68B (Gold)

// Inline styles
style={{ color: "#D2C8E0" }}  // Primary
style={{ color: "#E5C68B" }}  // Secondary
```

### Font Usage

```tsx
// Already applied globally
style={{ fontFamily: "var(--font-josefin)" }}
```

---

## 📱 Screen Flow

```
1. Hero
   ↓ (User enters question)
2. Focus Modal
   ↓ (User confirms)
3. CardSelectionScreen
   ↓ (User selects card)
4. CardAnimationScreen
   ↓ (Animation plays)
5. CardRevealModal
   ↓ (User clicks continue)
6. ReadingResultScreen
   ↓ (User unlocks more)
7. ExpandedReadingScreen
```

---

## 🗂️ File Structure

```
src/
├── app/
│   ├── globals.css          # Global styles
│   ├── layout.tsx           # Root layout
│   ├── page.tsx             # Home page
│   └── demo/
│       └── page.tsx         # Demo page
├── components/
│   ├── Input.tsx            # ✅ Reusable
│   ├── Logo.tsx             # ✅ Reusable
│   ├── PageHeader.tsx       # ✅ Reusable
│   ├── ChatBubble.tsx       # ✅ Reusable
│   ├── ActionButton.tsx     # ✅ Reusable
│   ├── TarotCardBack.tsx    # ✅ Reusable
│   ├── CardDeck.tsx         # ✅ Reusable
│   ├── Icons.tsx            # ✅ Reusable
│   ├── ScreenLayout.tsx     # ✅ Reusable
│   ├── Hero.tsx             # 🖼️ Screen
│   ├── CardSelectionScreen.tsx      # 🖼️ Screen
│   ├── CardAnimationScreen.tsx      # 🖼️ Screen
│   ├── CardRevealModal.tsx          # 🖼️ Screen
│   ├── ReadingResultScreen.tsx      # 🖼️ Screen
│   └── ExpandedReadingScreen.tsx    # 🖼️ Screen
├── constants/
│   ├── images.ts            # Image paths
│   └── app.ts               # App constants
└── types/
    └── index.ts             # TypeScript types
```

---

## 🔧 Customization

### Change Colors

Edit `tailwind.config.js`:

```js
theme: {
  extend: {
    colors: {
      primary: "#D2C8E0",    // Change this
      secondary: "#E5C68B",  // Change this
    },
  },
}
```

### Change Fonts

Edit `src/app/layout.tsx`:

```tsx
import { Josefin_Sans } from "next/font/google";

const josefinSans = Josefin_Sans({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-josefin",
});
```

### Add New Images

Add to `src/constants/images.ts`:

```ts
const images = {
  // ... existing images
  newImage: "/images/new-image.svg",
};
```

---

## 🐛 Troubleshooting

### Images Not Loading

Make sure images are in `public/images/` folder:

- `card.svg`
- `cosmic_wheel.svg`
- `fortuneWheel.svg`
- `hero_bg.svg`
- `logo.svg`
- `mobile_hero_bg.svg`

### Styles Not Applying

1. Check if dev server is running
2. Clear Next.js cache: `rm -rf .next`
3. Restart dev server: `npm run dev`

### TypeScript Errors

Run type checking: `npx tsc --noEmit`

---

## 📚 Next Steps

1. ✅ All UI components created
2. ⏭️ Implement state management
3. ⏭️ Add API integration
4. ⏭️ Implement animations
5. ⏭️ Add payment flow
6. ⏭️ Create tarot card database

---

## 🎉 You're All Set!

All components are ready to use. Check out the demo at:
**http://localhost:3000/demo**

For detailed component documentation, see `COMPONENTS.md`
