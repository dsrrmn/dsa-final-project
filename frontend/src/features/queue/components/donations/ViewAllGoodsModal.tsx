import closeIcon from '../../../../assets/close.svg';
import donationBoxIcon from '../../../../assets/queue/donation-box.png';
import { Button } from '../../../../components/Button';
import { Modal } from '../../../../components/Modal';
import { allSponsorsTotal, type Sponsor, type SponsorId } from '../../../../data/queue';
import { SponsorSection } from './SponsorSection';

interface ViewAllGoodsModalProps {
  onClose: () => void;
  onOpenSponsor: (id: SponsorId) => void;
  sponsors: readonly Sponsor[];
}

/** "Sponsor Donations & Relief Inventory" popup over Queue (Figma 1354:6988), 15% larger. */
export function ViewAllGoodsModal({ onClose, onOpenSponsor, sponsors }: ViewAllGoodsModalProps) {
  return (
    <Modal onClose={onClose} labelledBy="view-all-goods-title">
      <div className="flex h-view-goods-h w-view-goods flex-col overflow-hidden rounded-view-goods bg-white font-sans shadow-modal">
        <header className="relative flex h-36.75 shrink-0 items-start gap-4.75 px-15.25 pt-9.75">
          <img src={donationBoxIcon} alt="" className="size-14.5" />
          <div className="mt-1">
            <h2 id="view-all-goods-title" className="text-black font-heading text-display">
              Sponsor Donations &amp; Relief Inventory
            </h2>
            <p className="mt-1.5 text-body text-donation-muted">
              Complete breakdown of donated relief goods by partner sponsors
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="absolute top-12.75 right-14.75 flex size-8 cursor-pointer items-center justify-center rounded-full bg-card hover:bg-panel-grey"
          >
            <img src={closeIcon} alt="" className="size-5" />
          </button>
          <span aria-hidden className="absolute right-10.25 bottom-5 left-10.25 border-t border-panel-grey" />
        </header>

        <div className="flex min-h-0 flex-1 flex-col gap-7.25 overflow-y-auto px-14.5 pt-6.25 pb-6">
          {sponsors.map((sponsor) => (
            <SponsorSection key={sponsor.id} sponsor={sponsor} onOpen={() => onOpenSponsor(sponsor.id)} />
          ))}
        </div>

        <footer className="relative flex h-26.75 shrink-0 items-center justify-between pt-3 pr-11 pl-14">
          <span aria-hidden className="absolute top-5 right-10.25 left-10.25 border-t border-panel-grey" />
          <p className="text-body font-bold text-donation-total">
            Total Sponsor Relief Supplies: {allSponsorsTotal(sponsors).toLocaleString('en-US')} Units
          </p>
          <Button variant="darken" size="bare" onClick={onClose} className="h-12.75 w-35.75 rounded-aid text-card-title font-bold">
            Close
          </Button>
        </footer>
      </div>
    </Modal>
  );
}
