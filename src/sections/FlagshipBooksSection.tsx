import { type FC } from 'react';
import FlagshipBooks from '../components/FlagshipBooks';

interface FlagshipBooksSectionProps {
  onViewPlate?: (plateIndex: number) => void;
}

export const FlagshipBooksSection: FC<FlagshipBooksSectionProps> = ({ onViewPlate }) => {
  return (
    <div className="w-full relative overflow-hidden">
      <FlagshipBooks onViewPlate={onViewPlate} />
    </div>
  );
};

export default FlagshipBooksSection;
