import { BookOpen, Shirt, Calculator, Armchair, FlaskConical, Dumbbell, Backpack, Package, LayoutGrid, Recycle, Gift } from 'lucide-react';
const MAP = { 'book-open': BookOpen, shirt: Shirt, calculator: Calculator, armchair: Armchair, 'flask-conical': FlaskConical, dumbbell: Dumbbell, backpack: Backpack, package: Package, all: LayoutGrid, recycle: Recycle, gift: Gift };
export default function CategoryIcon({ name, className = 'h-5 w-5' }) {
  const I = MAP[name] || Package;
  return <I className={className} />;
}
