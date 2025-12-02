-- ============================================
-- Create Cards Table Migration
-- ============================================

-- Create cards table
CREATE TABLE IF NOT EXISTS `cards` (
  `id` INT NOT NULL AUTO_INCREMENT,
  `name` VARCHAR(200) NOT NULL COMMENT 'Full name of the card',
  `shortName` VARCHAR(100) NOT NULL COMMENT 'Short name or abbreviation',
  `value` INT NOT NULL COMMENT 'Numeric value of the card',
  `suit` VARCHAR(50) NOT NULL COMMENT 'Card suit (e.g., Major Arcana, Cups, Wands, Swords, Pentacles)',
  `type` VARCHAR(50) NOT NULL COMMENT 'Card type (e.g., Major, Minor, Court)',
  `meaningUp` TEXT NULL COMMENT 'Meaning when card is upright',
  `meaningRev` TEXT NULL COMMENT 'Meaning when card is reversed',
  `desc` TEXT NULL COMMENT 'General description of the card',
  `image` TEXT NULL COMMENT 'Image URL or path',
  `enable` TINYINT(1) NOT NULL DEFAULT 1 COMMENT 'Is card enabled',
  `deleted` TINYINT(1) NOT NULL DEFAULT 0 COMMENT 'Soft delete flag',
  `createdBy` VARCHAR(100) NOT NULL DEFAULT 'SYSTEM' COMMENT 'Who created this card',
  `createdAt` TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  `updatedAt` TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_card_name` (`name`),
  UNIQUE KEY `uk_card_shortname` (`shortName`),
  INDEX `idx_suit` (`suit`),
  INDEX `idx_type` (`type`),
  INDEX `idx_enable_deleted` (`enable`, `deleted`),
  INDEX `idx_value` (`value`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Insert sample cards (Major Arcana)
INSERT INTO `cards` (`name`, `shortName`, `value`, `suit`, `type`, `meaningUp`, `meaningRev`, `desc`, `image`) VALUES
('The Fool', 'Fool', 0, 'Major Arcana', 'Major', 
  'New beginnings, innocence, spontaneity, free spirit',
  'Recklessness, taken advantage of, inconsideration',
  'The Fool represents new beginnings, having faith in the future, being inexperienced, not knowing what to expect, having beginner\'s luck, improvisation and believing in the universe.',
  NULL),

('The Magician', 'Magician', 1, 'Major Arcana', 'Major',
  'Manifestation, resourcefulness, power, inspired action',
  'Manipulation, poor planning, untapped talents',
  'The Magician is about making higher and better use of all of one\'s power. This is the card of conscious awareness, which is the first step of transformation.',
  NULL),

('The High Priestess', 'High Priestess', 2, 'Major Arcana', 'Major',
  'Intuition, sacred knowledge, divine feminine, the subconscious mind',
  'Secrets, disconnected from intuition, withdrawal and silence',
  'The High Priestess is the guardian of the unconscious. She sits at the threshold and she is the mediator of passage between the spheres.',
  NULL),

('The Empress', 'Empress', 3, 'Major Arcana', 'Major',
  'Femininity, beauty, nature, nurturing, abundance',
  'Creative block, dependence on others',
  'The Empress signifies a strong connection with our femininity, creative expression, and the power of nature to heal and renew.',
  NULL),

('The Emperor', 'Emperor', 4, 'Major Arcana', 'Major',
  'Authority, establishment, structure, father figure',
  'Domination, excessive control, lack of discipline, inflexibility',
  'The Emperor represents a powerful leader who demands respect and authority. Structure, stability and rules are important to the Emperor.',
  NULL);

-- Insert sample Minor Arcana cards
INSERT INTO `cards` (`name`, `shortName`, `value`, `suit`, `type`, `meaningUp`, `meaningRev`, `desc`, `image`) VALUES
('Ace of Cups', 'Ace Cups', 1, 'Cups', 'Minor',
  'Love, new relationships, compassion, creativity',
  'Self-love, intuition, repressed emotions',
  'The Ace of Cups represents the beginning of a new emotional journey, full of love, compassion, and creative potential.',
  NULL),

('Two of Cups', 'Two Cups', 2, 'Cups', 'Minor',
  'Unified love, partnership, mutual attraction',
  'Self-love, break-ups, disharmony, distrust',
  'The Two of Cups shows a deep connection between two people, mutual respect, and a balanced partnership.',
  NULL),

('Ace of Wands', 'Ace Wands', 1, 'Wands', 'Minor',
  'Inspiration, new opportunities, growth, potential',
  'An emerging idea, lack of direction, distractions, delays',
  'The Ace of Wands represents pure creative energy, new beginnings in action and adventure.',
  NULL),

('Ace of Swords', 'Ace Swords', 1, 'Swords', 'Minor',
  'Breakthroughs, new ideas, mental clarity, success',
  'Inner clarity, re-thinking an idea, clouded judgment',
  'The Ace of Swords represents a breakthrough moment, mental clarity, and the power of truth.',
  NULL),

('Ace of Pentacles', 'Ace Pentacles', 1, 'Pentacles', 'Minor',
  'A new financial opportunity, manifestation, abundance',
  'Lost opportunity, lack of planning, poor financial choices',
  'The Ace of Pentacles represents new financial opportunities, prosperity, and material abundance.',
  NULL);

-- Verification query
SELECT 
  COUNT(*) as total_cards,
  suit,
  type
FROM cards
GROUP BY suit, type;

-- ============================================
-- Notes:
-- 1. Add more cards as needed
-- 2. Update image paths when available
-- 3. Consider adding card_readings table for user readings
-- 4. May want to add keywords table for better search
-- ============================================

