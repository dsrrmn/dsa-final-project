import bedIcon from '../../../assets/evacuation/bed.svg';
import medkitIcon from '../../../assets/evacuation/medkit.svg';
import restroomIcon from '../../../assets/evacuation/restroom.svg';
import waterIcon from '../../../assets/evacuation/water.svg';
import type { Amenity } from '../../../types/dashboard';

const AMENITIES: Record<Amenity, { icon: string; label: string }> = {
  water: { icon: waterIcon, label: 'Drinking water' },
  medical: { icon: medkitIcon, label: 'First aid' },
  restroom: { icon: restroomIcon, label: 'Restrooms' },
  bed: { icon: bedIcon, label: 'Sleeping area' },
};

interface AmenityIconsProps {
  amenities: readonly Amenity[];
}

/** Row of facility icons under an evacuation center. */
export function AmenityIcons({ amenities }: AmenityIconsProps) {
  return (
    <ul className="flex gap-2.75" aria-label="Facilities">
      {amenities.map((amenity) => (
        <li key={amenity}>
          <img src={AMENITIES[amenity].icon} alt={AMENITIES[amenity].label} title={AMENITIES[amenity].label} className="size-4.25" />
        </li>
      ))}
    </ul>
  );
}
