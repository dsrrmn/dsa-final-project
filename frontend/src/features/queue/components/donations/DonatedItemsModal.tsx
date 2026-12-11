import { Button } from '../../../../components/Button';
import { Modal } from '../../../../components/Modal';
import { sponsorTotal, type Sponsor } from '../../../../data/queue';

interface DonatedItemsModalProps {
  sponsor: Sponsor;
  onClose: () => void;
}

/**
 * "DONATED RELIEF ITEMS" popup for one sponsor (Figma 1340:4621 Red Cross, 1340:4668 DSWD,
 * 1340:4723 SM Foundation), 25% larger. Only the logo, items and total change per sponsor.
 */
export function DonatedItemsModal({ sponsor, onClose }: DonatedItemsModalProps) {
  return (
    <Modal onClose={onClose} labelledBy="donated-items-title">
      <div className="flex h-donated-h w-donated flex-col items-center rounded-donated bg-white font-display shadow-modal">
        <div className="flex h-47.5 shrink-0 justify-center">
          <img src={sponsor.logo} alt={sponsor.logoAlt} className={`object-contain ${sponsor.popupLogoClass}`} />
        </div>

        <section className="h-129.75 w-219 overflow-hidden rounded-donated-panel border border-donated-border bg-donated-panel">
          <div className="relative flex h-29.75 items-center justify-center border-b border-donated-border">
            <h2 id="donated-items-title" className="text-black font-heading text-display">
              DONATED RELIEF ITEMS
            </h2>
            <span className="absolute right-11.25 flex h-9.75 w-37.5 items-center justify-center rounded-full border border-donated-badge-border bg-white text-card-title font-bold text-donated-badge-ink">
              {sponsorTotal(sponsor)} total units
            </span>
          </div>
          <ul className="flex flex-col gap-3.75 px-11.75 pt-7">
            {sponsor.items.map((item) => (
              <li
                key={item.name}
                className="flex h-22.25 items-center rounded-slide border border-primary bg-white pr-3 pl-12"
              >
                <span aria-hidden className="size-3.5 shrink-0 rounded-full bg-primary" />
                <span className="ml-8.25 w-112 type-row-title text-black">{item.name}</span>
                <span className="ml-auto flex h-9.75 w-37.5 items-center justify-center rounded-full border border-donated-chip-border bg-donated-panel text-card-title font-bold text-donated-chip-ink">
                  {item.quantity} {item.unit}
                </span>
              </li>
            ))}
          </ul>
        </section>

        <Button
          variant="darken"
          size="bare"
          onClick={onClose}
          className="mt-6.5 mr-29.75 h-13.75 w-38.75 self-end rounded-aid font-sans text-card-title font-bold"
        >
          Close
        </Button>
      </div>
    </Modal>
  );
}
