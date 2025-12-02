# 🔮 Aura - AI Tarot Web App Components

## 📦 Reusable Components Created

### 1. **Input Component** (`src/components/Input.tsx`)

A reusable input field with integrated submit button.

**Props:**

- `placeholder`: string - Placeholder text
- `value`: string - Input value
- `onChange`: function - Change handler
- `onSubmit`: function (optional) - Submit handler
- `buttonText`: string (default: "Ask") - Button text

**Usage:**

```tsx
<Input
  placeholder="Ask your question..."
  value={question}
  onChange={(e) => setQuestion(e.target.value)}
  onSubmit={handleSubmit}
  buttonText="Ask"
/>
```

---

### 2. **Logo Component** (`src/components/Logo.tsx`)

Displays the Aura logo with customizable size.

**Props:**

- `size`: number (default: 80) - Logo size
- `className`: string - Additional CSS classes

**Usage:**

```tsx
<Logo size={100} className="absolute top-8 left-8" />
```

---

### 3. **PageHeader Component** (`src/components/PageHeader.tsx`)

Displays page header text with consistent styling.

**Props:**

- `text`: string - Header text
- `className`: string - Additional CSS classes

**Usage:**

```tsx
<PageHeader text="Ask the Universe a Question" />
```

---

### 4. **ChatBubble Component** (`src/components/ChatBubble.tsx`)

Chat-style message bubble for conversations.

**Props:**

- `children`: ReactNode - Content
- `className`: string - Additional CSS classes
- `variant`: "default" | "highlight" - Visual style

**Usage:**

```tsx
<ChatBubble variant="highlight">Should I accept the new job offer?</ChatBubble>
```

---

### 5. **ActionButton Component** (`src/components/ActionButton.tsx`)

Reusable button with primary/secondary variants.

**Props:**

- `children`: ReactNode - Button content
- `onClick`: function - Click handler
- `variant`: "primary" | "secondary" (default: "primary")
- `className`: string - Additional CSS classes
- `disabled`: boolean (default: false)

**Usage:**

```tsx
<ActionButton variant="primary" onClick={handleClick}>
  Continue
</ActionButton>
```

---

### 6. **TarotCardBack Component** (`src/components/TarotCardBack.tsx`)

Individual tarot card back display with hover effects.

**Props:**

- `onClick`: function - Click handler
- `className`: string - Additional CSS classes
- `isHovered`: boolean - Hover state

**Usage:**

```tsx
<TarotCardBack onClick={handleCardClick} isHovered={true} />
```

---

### 7. **CardDeck Component** (`src/components/CardDeck.tsx`)

Displays a spread of tarot cards with interactive selection.

**Props:**

- `onCardSelect`: function - Card selection handler
- `cardCount`: number (default: 20) - Number of cards

**Usage:**

```tsx
<CardDeck onCardSelect={(index) => console.log(index)} cardCount={20} />
```

---

## 🖼️ Screen Components

### 8. **CardSelectionScreen** (`src/components/CardSelectionScreen.tsx`)

Main screen for selecting a tarot card from the deck.

**Props:**

- `question`: string - User's question
- `onCardSelect`: function - Card selection handler
- `onClose`: function - Close handler

**Features:**

- Displays card deck
- Side chat interface
- Input field for questions

---

### 9. **CardAnimationScreen** (`src/components/CardAnimationScreen.tsx`)

Screen showing card selection with animation state.

**Props:**

- `message`: string - Display message
- `onComplete`: function - Completion handler

**Features:**

- Animated card deck
- Dynamic messages
- Chat interface

---

### 10. **CardRevealModal** (`src/components/CardRevealModal.tsx`)

Modal displaying the revealed card with its description.

**Props:**

- `cardName`: string - Card name
- `cardDescription`: string - Card description
- `cardImage`: string - Card image path
- `onContinue`: function - Continue handler
- `isVisible`: boolean - Visibility state

**Features:**

- Full-screen modal
- Card image display
- Card description
- Continue button

---

### 11. **ReadingResultScreen** (`src/components/ReadingResultScreen.tsx`)

Displays the tarot reading results.

**Props:**

- `cardName`: string - Selected card name
- `cardImage`: string - Card image path
- `question`: string - User's question
- `reading`: string[] - Reading paragraphs
- `onUnlock`: function - Unlock more handler

**Features:**

- Card display on left
- Reading text on right
- Chat-style interface
- Unlock more section

---

### 12. **ExpandedReadingScreen** (`src/components/ExpandedReadingScreen.tsx`)

Extended reading view with full details.

**Props:**

- `cardName`: string - Card name
- `cardImage`: string - Card image path
- `question`: string - User's question
- `fullReading`: string[] - Full reading paragraphs
- `onUnlock`: function - Unlock handler

**Features:**

- Complete reading display
- Progress indicator
- Full conversation view

---

## 🎨 Design System

### Colors

```css
--primary-text: #D2C8E0 (Lavender)
--secondary-text: #E5C68B (Gold)
--background: #0a0a0a (Dark)
```

### Typography

- Font Family: Josefin Sans (300, 400, 500, 600, 700)
- Usage: Applied via `var(--font-josefin)`

### Images Used

- `hero_bg.svg` - Desktop background
- `mobile_hero_bg.svg` - Mobile background
- `cosmic_wheel.svg` - Cosmic wheel decoration
- `logo.svg` - Aura logo
- `card.svg` - Tarot card back
- `fortuneWheel.svg` - Sample tarot card

---

## 🚀 Demo Page

Visit `/demo` to see all screens in action with a navigation panel.

**Available at:** `http://localhost:3000/demo`

The demo includes:

1. Hero Screen (Initial question entry)
2. Card Selection Screen
3. Card Animation Screen
4. Card Reveal Modal
5. Reading Result Screen
6. Expanded Reading Screen

---

## 📱 Responsive Design

All components are fully responsive:

- Mobile: Single column, stacked layout
- Tablet: Optimized spacing
- Desktop: Side-by-side layouts, chat panels

---

## 🎯 Next Steps

To implement functionality:

1. **State Management**: Add context/store for app state
2. **API Integration**: Connect to tarot reading backend
3. **Animations**: Add framer-motion transitions
4. **Card Data**: Create tarot card database
5. **Payment**: Integrate payment flow
6. **Authentication**: Add user accounts

---

## 💡 Component Architecture

All components are:

- ✅ Independent and reusable
- ✅ TypeScript typed
- ✅ Fully responsive
- ✅ Consistently styled
- ✅ Ready for integration

---

## 🛠️ Development

```bash
# Start development server
npm run dev

# View demo page
open http://localhost:3000/demo

# View main app
open http://localhost:3000
```
