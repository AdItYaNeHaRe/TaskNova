import React from "react";
import {
  Briefcase,
  BookOpen,
  Heart,
  Star,
  Home,
  ShoppingCart,
  Music,
  Camera,
  Code,
  Coffee,
  Dumbbell,
  Plane,
  Car,
  Gamepad2,
  Palette,
  Scissors,
  Globe,
  Zap,
  Target,
  Trophy,
  Lightbulb,
  Rocket,
  Leaf,
  Sun,
  Tag,
} from "lucide-react";

export const ICON_MAP = {
  Briefcase,
  BookOpen,
  Heart,
  Star,
  Home,
  ShoppingCart,
  Music,
  Camera,
  Code,
  Coffee,
  Dumbbell,
  Plane,
  Car,
  Gamepad2,
  Palette,
  Scissors,
  Globe,
  Zap,
  Target,
  Trophy,
  Lightbulb,
  Rocket,
  Leaf,
  Sun,
};

export const ICON_NAMES = Object.keys(ICON_MAP);

export const renderIcon = (iconName, props = {}) => {
  const Icon = ICON_MAP[iconName] || Tag;
  return Icon ? React.createElement(Icon, props) : null;
};
