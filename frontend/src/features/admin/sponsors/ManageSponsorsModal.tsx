import { DONATION_CATEGORY_LABELS, toDonationCategory } from '../../../data/queue';
import { useEffect, useMemo, useState } from 'react';
import { Modal } from '../../../components/Modal';
import { ApiError } from '../../../services/api';
import {
  createSponsor,
  deleteSponsor,
  fetchSponsorInventoryItems,
  fetchSponsorList,
  inventoryKey,
  removeSponsorLogo,
  replaceSponsorItems,
  updateSponsor,
  uploadSponsorLogo,
  type SponsorInventoryOption,
  type SponsorItemInput,
} from '../../../services/adminSponsors';
import { toSponsor, type SponsorDto } from '../../../services/sponsors';

const TITLE_ID = 'manage-sponsors-title';
const INVENTORY_LIST_ID = 'manage-sponsors-inventory';
const MAX_LOGO_BYTES = 1024 * 1024;

interface DraftItem {
  key: string;
  name: string;
  category: string;
  quantity: string;
  unit: string;
  /** Saved before the Inventory link existed: saving adds its whole quantity to Inventory. */
  unlinked: boolean;
}

interface Draft {
  /** null = a new sponsor not saved yet. */
  id: number | null;
  name: string;
  description: string;
  items: DraftItem[];
}

type Errors = Record<string, string>;

let keySeed = 0;
const newKey = () => `item-${++keySeed}`;

const toDraft = (dto: SponsorDto): Draft => ({
  id: dto.id ?? null,
  name: dto.name,
  description: dto.description ?? '',
  items: (dto.items ?? []).map((item) => ({
    key: newKey(),
    name: item.name,
    category: toDonationCategory(item.category),
    quantity: String(item.quantity ?? 0),
    unit: item.unit ?? '',
    unlinked: item.inventoryItemId == null,
  })),
});

const EMPTY_DRAFT: Draft = { id: null, name: '', description: '', items: [] };

/** Same rules as AdminSponsorController, for instant feedback. `inventory` is null while it's loading. */
function validate(draft: Draft, inventory: Map<string, SponsorInventoryOption> | null): Errors {
  const errors: Errors = {};
  const name = draft.name.trim();
  if (!name) errors.name = 'Sponsor name is required.';
  else if (name.length > 80) errors.name = 'Name must be 80 characters or fewer.';
  if (draft.description.trim().length > 120) errors.description = 'Description must be 120 characters or fewer.';
  if (draft.items.length > 30) errors.items = 'A sponsor can have at most 30 items.';
  draft.items.forEach((item, i) => {
    if (!item.name.trim()) errors[`items.${i}.name`] = 'Required.';
    else if (item.name.trim().length > 80) errors[`items.${i}.name`] = 'Max 80 characters.';
    if (!/^\d{1,7}$/.test(item.quantity.trim()) || Number(item.quantity) > 1_000_000) errors[`items.${i}.quantity`] = '0 to 1,000,000.';
    if (item.name.trim() && inventory) {
      const match = inventory.get(inventoryKey(item.name));
      if (!match) errors[`items.${i}.name`] = `Not in Inventory. Add "${item.name.trim()}" in Inventory > Items first.`;
      else if (draft.items.slice(0, i).some((other) => inventoryKey(other.name) === inventoryKey(item.name)))
        errors[`items.${i}.name`] = `${match.name} is already listed above.`;
    }
  });
  return errors;
}

const serverErrors = (error: unknown): { message: string; errors: Errors } => {
  const body = (error instanceof ApiError ? error.body : null) as { message?: string; errors?: Errors } | null;
  return { message: body?.message ?? "Couldn't save. Please try again.", errors: body?.errors ?? {} };
};

interface ManageSponsorsModalProps {
  onClose: () => void;
  /** Phone layout: full-screen backdrop, list above the editor. */
  mobile?: boolean;
}

/**
 * Manage Sponsors (admin): add, rename or remove sponsors, upload their logos and edit the items they donated.
 * Changes are saved to the backend and appear everywhere sponsors are shown (carousel, Donated Relief Items,
 * View All Goods; desktop and mobile).
 */
export function ManageSponsorsModal({ onClose, mobile = false }: ManageSponsorsModalProps) {
  const [sponsors, setSponsors] = useState<SponsorDto[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  /** The backend sent sponsors without ids: it's running code from before Manage Sponsors. */
  const [outdatedBackend, setOutdatedBackend] = useState(false);
  const [selectedId, setSelectedId] = useState<number | 'new' | null>(null);
  const [draft, setDraft] = useState<Draft>(EMPTY_DRAFT);
  const [saved, setSaved] = useState<Draft>(EMPTY_DRAFT);
  const [errors, setErrors] = useState<Errors>({});
  const [message, setMessage] = useState<{ kind: 'error' | 'ok'; text: string } | null>(null);
  const [busy, setBusy] = useState(false);
  /** Inventory > Items, for suggestions, units and the "add it to Inventory first" warning. */
  const [inventory, setInventory] = useState<SponsorInventoryOption[] | null>(null);
  const [inventoryFailed, setInventoryFailed] = useState(false);
  const inventoryByName = useMemo(
    () => (inventory ? new Map(inventory.map((item) => [inventoryKey(item.name), item])) : null),
    [inventory],
  );

  const loadInventory = async () => {
    try {
      setInventory(await fetchSponsorInventoryItems());
      setInventoryFailed(false);
    } catch {
      setInventoryFailed(true);
    }
  };

  const load = async (select?: number | 'new' | null) => {
    setLoading(true);
    try {
      const list = await fetchSponsorList();
      setOutdatedBackend(list.some((s) => s.id == null));
      setSponsors(list);
      setLoadError(false);
      const target = select !== undefined ? select : (list[0]?.id ?? 'new');
      pick(target, list);
    } catch {
      setLoadError(true);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void load();
    void loadInventory();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const pick = (target: number | 'new' | null, list: SponsorDto[] = sponsors) => {
    const dto = typeof target === 'number' ? list.find((s) => s.id === target) : undefined;
    const next = dto ? toDraft(dto) : EMPTY_DRAFT;
    setSelectedId(dto ? target : 'new');
    setDraft(next);
    setSaved(next);
    setErrors({});
  };

  const dirty = useMemo(() => {
    const strip = (d: Draft) => JSON.stringify({ ...d, items: d.items.map(({ key: _key, ...rest }) => rest) });
    return strip(draft) !== strip(saved);
  }, [draft, saved]);

  const needsLinking = draft.items.some((item) => item.unlinked);

  const confirmDiscard = () => !dirty || window.confirm('Discard your unsaved changes to this sponsor?');

  const selectedDto = typeof selectedId === 'number' ? sponsors.find((s) => s.id === selectedId) : undefined;
  const preview = selectedDto ? toSponsor(selectedDto) : null;

  const setItem = (index: number, patch: Partial<DraftItem>) =>
    setDraft((d) => ({ ...d, items: d.items.map((item, i) => (i === index ? { ...item, ...patch } : item)) }));

  const save = async () => {
    const found = validate(draft, inventoryByName);
    setErrors(found);
    setMessage(null);
    if (Object.keys(found).length > 0) {
      setMessage({ kind: 'error', text: 'Please fix the highlighted fields.' });
      return;
    }
    setBusy(true);
    try {
      const name = draft.name.trim();
      const description = draft.description.trim();
      const base = draft.id == null ? await createSponsor(name, description) : await updateSponsor(draft.id, name, description);
      const id = base.id as number;
      if (draft.id == null) {
        // Created: remember the id so a retry (e.g. after adding a missing item in Inventory) doesn't add it twice.
        setDraft((d) => ({ ...d, id }));
        setSaved((d) => ({ ...d, id, name, description }));
        setSelectedId(id);
        setSponsors((list) => [...list, base]);
      }
      const items: SponsorItemInput[] = draft.items.map((item) => ({
        name: item.name.trim(),
        category: item.category,
        quantity: Number(item.quantity),
        unit: item.unit.trim(),
      }));
      await replaceSponsorItems(id, items);
      setMessage({ kind: 'ok', text: draft.id == null ? 'Sponsor added. Inventory was updated.' : 'Changes saved. Inventory was updated.' });
      await Promise.all([load(id), loadInventory()]);
    } catch (error) {
      const { message: text, errors: fieldErrors } = serverErrors(error);
      setErrors(fieldErrors);
      setMessage({ kind: 'error', text });
    } finally {
      setBusy(false);
    }
  };

  const remove = async () => {
    if (draft.id == null) {
      pick(sponsors[0]?.id ?? 'new');
      return;
    }
    if (
      !window.confirm(
        `Remove ${draft.name || 'this sponsor'} and all of its donated items? Their quantities will also be taken out of Inventory. This can't be undone.`,
      )
    )
      return;
    setBusy(true);
    setMessage(null);
    try {
      await deleteSponsor(draft.id);
      setMessage({ kind: 'ok', text: 'Sponsor removed. Inventory was updated.' });
      await Promise.all([load(null), loadInventory()]);
    } catch (error) {
      setMessage({ kind: 'error', text: serverErrors(error).message });
    } finally {
      setBusy(false);
    }
  };

  const onLogoPicked = async (file: File | null) => {
    if (!file || draft.id == null) return;
    setMessage(null);
    if (!/\.(png|jpe?g|webp)$/i.test(file.name)) {
      setErrors((e) => ({ ...e, logo: 'Use a PNG, JPG or WebP picture.' }));
      return;
    }
    if (file.size > MAX_LOGO_BYTES) {
      setErrors((e) => ({ ...e, logo: 'The logo is too large. The limit is 1 MB.' }));
      return;
    }
    setBusy(true);
    try {
      await uploadSponsorLogo(draft.id, file);
      setErrors((e) => {
        const { logo: _logo, ...rest } = e;
        return rest;
      });
      setMessage({ kind: 'ok', text: 'Logo updated.' });
      const list = await fetchSponsorList();
      setSponsors(list);
    } catch (error) {
      const { message: text, errors: fieldErrors } = serverErrors(error);
      setErrors((e) => ({ ...e, ...fieldErrors }));
      setMessage({ kind: 'error', text });
    } finally {
      setBusy(false);
    }
  };

  const onRemoveLogo = async () => {
    if (draft.id == null) return;
    setBusy(true);
    try {
      await removeSponsorLogo(draft.id);
      setMessage({ kind: 'ok', text: 'Uploaded logo removed.' });
      setSponsors(await fetchSponsorList());
    } catch (error) {
      setMessage({ kind: 'error', text: serverErrors(error).message });
    } finally {
      setBusy(false);
    }
  };

  const field = (key: string, extra = '') =>
    `h-9.5 w-full rounded-md border bg-white px-2.5 text-base text-black outline-none focus:border-primary ${
      errors[key] ? 'border-aq-high-title' : 'border-aq-field-border'
    } ${extra}`;
  const errorText = (key: string) =>
    errors[key] && (
      <span role="alert" className="text-xs text-aq-high-title">
        {errors[key]}
      </span>
    );
  const totalUnits = draft.items.reduce((sum, item) => sum + (Number(item.quantity) || 0), 0);

  const content = (
    <Modal onClose={() => confirmDiscard() && onClose()} labelledBy={TITLE_ID} contained tinted>
      {(close) => (
        <div
          className={`my-6 flex flex-col overflow-hidden rounded-[18px] bg-white font-sans text-black shadow-raised ${
            // No vh limit on desktop: the app is zoomed to fit, which shrinks vh-based heights twice.
            mobile ? 'max-h-[90vh] w-[calc(100vw-1.5rem)]' : 'w-[64rem]'
          }`}
        >
          <header className="flex shrink-0 items-center justify-between border-b border-aq-rule px-6 py-4">
            <div>
              <h2 id={TITLE_ID} className="font-display text-2xl font-bold">
                Manage Sponsors
              </h2>
              <p className="text-sm text-black/60">
                Changes appear on the Sponsors card, Donated Relief Items and View All Goods, and update Inventory &gt; Items.
              </p>
            </div>
            <button
              type="button"
              onClick={() => confirmDiscard() && close()}
              aria-label="Close"
              className="flex size-9 cursor-pointer items-center justify-center rounded-full text-2xl text-black/60 hover:bg-surface"
            >
              ×
            </button>
          </header>

          {loading && sponsors.length === 0 ? (
            <p className="p-8 text-center text-lg text-black/60">Loading sponsors…</p>
          ) : outdatedBackend ? (
            <div role="alert" className="p-8 text-center text-lg">
              <p className="font-bold">The backend needs to be updated before sponsors can be edited.</p>
              <p className="mt-2 text-base text-black/70">
                It is still running an older version that doesn&apos;t send sponsor ids. Copy in the new backend files
                (SponsorController and AdminSponsorController), restart the backend, then open Manage Sponsors again.
              </p>
            </div>
          ) : loadError ? (
            <p className="p-8 text-center text-lg">
              Couldn&apos;t load sponsors.{' '}
              <button type="button" onClick={() => void load()} className="cursor-pointer font-bold text-primary underline">
                Try again
              </button>
            </p>
          ) : (
            <div className={`flex min-h-0 flex-1 ${mobile ? 'flex-col overflow-y-auto' : ''}`}>
              {/* Sponsor list */}
              <nav aria-label="Sponsors" className={`shrink-0 border-aq-rule ${mobile ? 'border-b p-3' : 'w-60 border-r p-3'}`}>
                <ul className={`flex gap-1.5 ${mobile ? 'flex-wrap' : 'flex-col'}`}>
                  {sponsors.map((s) => (
                    <li key={s.id}>
                      <button
                        type="button"
                        onClick={() => confirmDiscard() && pick(s.id as number)}
                        aria-current={selectedId === s.id}
                        className={`w-full cursor-pointer rounded-md px-3 py-2 text-left text-base ${
                          selectedId === s.id ? 'bg-primary font-bold text-white' : 'hover:bg-aq-tab'
                        }`}
                      >
                        {s.name}
                      </button>
                    </li>
                  ))}
                  <li>
                    <button
                      type="button"
                      onClick={() => confirmDiscard() && pick('new')}
                      className={`w-full cursor-pointer rounded-md border border-dashed border-primary px-3 py-2 text-left text-base font-bold text-primary ${
                        selectedId === 'new' ? 'bg-aq-tab' : 'hover:bg-aq-tab'
                      }`}
                    >
                      + Add sponsor
                    </button>
                  </li>
                </ul>
              </nav>

              {/* Editor */}
              <form
                noValidate
                onSubmit={(event) => {
                  event.preventDefault();
                  void save();
                }}
                className="flex min-w-0 flex-1 flex-col p-5"
              >
                <div className={`flex gap-5 ${mobile ? 'flex-col' : ''}`}>
                  <div className="flex w-48 shrink-0 flex-col items-center gap-2">
                    <div className="flex h-28 w-48 items-center justify-center rounded-md border border-aq-field-border bg-dropzone p-2">
                      {preview ? (
                        <img src={preview.logo} alt={`${preview.name} logo`} className="max-h-full max-w-full object-contain" />
                      ) : (
                        <span className="text-center text-sm text-black/50">Save the sponsor first, then add a logo</span>
                      )}
                    </div>
                    {draft.id != null && (
                      <div className="flex flex-wrap justify-center gap-2">
                        <label className={`cursor-pointer rounded-md bg-primary px-3 py-1.5 text-sm font-bold text-white hover:bg-navy ${busy ? 'pointer-events-none opacity-60' : ''}`}>
                          Upload logo
                          <input
                            type="file"
                            accept=".png,.jpg,.jpeg,.webp,image/png,image/jpeg,image/webp"
                            className="hidden"
                            onChange={(event) => {
                              void onLogoPicked(event.target.files?.[0] ?? null);
                              event.target.value = '';
                            }}
                          />
                        </label>
                        {selectedDto?.logoUrl && (
                          <button type="button" onClick={() => void onRemoveLogo()} disabled={busy} className="cursor-pointer rounded-md border border-aq-field-border px-3 py-1.5 text-sm hover:bg-surface">
                            Remove
                          </button>
                        )}
                      </div>
                    )}
                    <span className="text-center text-xs text-black/50">PNG, JPG or WebP · max 1 MB</span>
                    {errorText('logo')}
                  </div>

                  <div className="flex min-w-0 flex-1 flex-col gap-3">
                    <label className="flex flex-col gap-1 text-sm font-bold">
                      Sponsor name
                      <input
                        type="text"
                        maxLength={80}
                        value={draft.name}
                        onChange={(e) => setDraft((d) => ({ ...d, name: e.target.value }))}
                        placeholder="e.g. Philippine Red Cross"
                        className={field('name', 'font-normal')}
                      />
                      {errorText('name')}
                    </label>
                    <label className="flex flex-col gap-1 text-sm font-bold">
                      Description <span className="font-normal text-black/50">(shown under the name)</span>
                      <input
                        type="text"
                        maxLength={120}
                        value={draft.description}
                        onChange={(e) => setDraft((d) => ({ ...d, description: e.target.value }))}
                        placeholder="e.g. Philippine Red Cross - Camarines Sur Chapter"
                        className={field('description', 'font-normal')}
                      />
                      {errorText('description')}
                    </label>
                  </div>
                </div>

                <div className="mt-5 flex items-baseline justify-between">
                  <h3 className="text-lg font-bold">Donated items</h3>
                  <span className="text-sm text-black/60">{totalUnits.toLocaleString('en-US')} total units</span>
                </div>
                <p className="text-sm text-black/60">
                  Items must already be in Inventory &gt; Items. Raising a quantity adds the difference to Inventory; lowering
                  or removing it takes it out.
                </p>
                {inventoryFailed && (
                  <p role="alert" className="text-sm text-aq-high-title">
                    Couldn&apos;t load Inventory items.{' '}
                    <button type="button" onClick={() => void loadInventory()} className="cursor-pointer font-bold underline">
                      Try again
                    </button>
                  </p>
                )}
                <datalist id={INVENTORY_LIST_ID}>
                  {inventory?.map((option) => (
                    <option key={option.id} value={option.name} />
                  ))}
                </datalist>
                {errorText('items')}
                <div className="mt-2 flex flex-col gap-2">
                  {!mobile && draft.items.length > 0 && (
                    <div className="grid grid-cols-[1fr_8.5rem_6.5rem_6.5rem_2rem] gap-2 px-0.5 text-xs font-bold text-black/60">
                      <span>Item</span>
                      <span>Category</span>
                      <span>Quantity</span>
                      <span>Unit</span>
                      <span />
                    </div>
                  )}
                  {draft.items.map((item, i) => (
                    <div
                      key={item.key}
                      className={`grid items-start gap-2 ${mobile ? 'grid-cols-2 rounded-md border border-aq-field-border p-2' : 'grid-cols-[1fr_8.5rem_6.5rem_6.5rem_2rem]'}`}
                    >
                      <div className={`flex flex-col ${mobile ? 'col-span-2' : ''}`}>
                        <input
                          aria-label={`Item ${i + 1} name`}
                          type="text"
                          maxLength={80}
                          value={item.name}
                          list={INVENTORY_LIST_ID}
                          onChange={(e) => {
                            const match = inventoryByName?.get(inventoryKey(e.target.value));
                            setItem(i, match ? { name: e.target.value, unit: match.unit, category: toDonationCategory(match.category) } : { name: e.target.value });
                          }}
                          placeholder="Type to pick an Inventory item"
                          className={field(`items.${i}.name`)}
                        />
                        {(() => {
                          if (errors[`items.${i}.name`]) return errorText(`items.${i}.name`);
                          if (!item.name.trim() || !inventoryByName) return null;
                          const match = inventoryByName.get(inventoryKey(item.name));
                          return match ? (
                            item.unlinked ? (
                              <span className="text-xs font-bold text-aq-mid-ink">
                                Not counted in Inventory yet. Save to add {Number(item.quantity || 0).toLocaleString('en-US')}{' '}
                                {match.unit} (Inventory now: {match.quantity.toLocaleString('en-US')}).
                              </span>
                            ) : (
                              <span className="text-xs text-black/55">
                                In Inventory: {match.quantity.toLocaleString('en-US')} {match.unit}
                              </span>
                            )
                          ) : (
                            <span role="alert" className="text-xs font-bold text-aq-high-title">
                              Not in Inventory. Add &quot;{item.name.trim()}&quot; in Inventory &gt; Items first.
                            </span>
                          );
                        })()}
                      </div>
                      <input
                        aria-label={`Item ${i + 1} category`}
                        readOnly
                        title="The category comes from Inventory > Items"
                        value={(() => {
                          const match = inventoryByName?.get(inventoryKey(item.name));
                          return DONATION_CATEGORY_LABELS[toDonationCategory(match ? match.category : item.category)];
                        })()}
                        className={field(`items.${i}.category`, 'cursor-default bg-surface text-black/70')}
                      />
                      <div className="flex flex-col">
                        <input
                          aria-label={`Item ${i + 1} quantity`}
                          type="text"
                          inputMode="numeric"
                          maxLength={7}
                          value={item.quantity}
                          onChange={(e) => setItem(i, { quantity: e.target.value.replace(/\D/g, '') })}
                          className={field(`items.${i}.quantity`)}
                        />
                        {errorText(`items.${i}.quantity`)}
                      </div>
                      <div className="flex flex-col">
                        <input
                          aria-label={`Item ${i + 1} unit`}
                          type="text"
                          maxLength={20}
                          value={inventoryByName?.get(inventoryKey(item.name))?.unit ?? item.unit}
                          readOnly
                          title="The unit comes from Inventory > Items"
                          placeholder="from Inventory"
                          className={field(`items.${i}.unit`, 'cursor-default bg-surface text-black/70')}
                        />
                        {errorText(`items.${i}.unit`)}
                      </div>
                      <button
                        type="button"
                        onClick={() => setDraft((d) => ({ ...d, items: d.items.filter((_, j) => j !== i) }))}
                        aria-label={`Remove item ${i + 1}`}
                        className={`flex h-9.5 cursor-pointer items-center justify-center rounded-md text-xl text-aq-high-title hover:bg-aq-high/40 ${mobile ? 'col-span-2 border border-aq-high-border text-sm' : ''}`}
                      >
                        {mobile ? 'Remove item' : '×'}
                      </button>
                    </div>
                  ))}
                  <button
                    type="button"
                    onClick={() =>
                      setDraft((d) => ({ ...d, items: [...d.items, { key: newKey(), name: '', category: 'FOOD', quantity: '0', unit: '', unlinked: false }] }))
                    }
                    className="self-start cursor-pointer rounded-md border border-dashed border-primary px-3 py-1.5 text-sm font-bold text-primary hover:bg-aq-tab"
                  >
                    + Add item
                  </button>
                </div>

                {message && (
                  <p
                    role={message.kind === 'error' ? 'alert' : 'status'}
                    className={`mt-4 rounded-md px-3 py-2 text-sm ${
                      message.kind === 'error' ? 'border border-aq-high-border bg-aq-high/40' : 'bg-aq-claimed text-aq-claimed-ink'
                    }`}
                  >
                    {message.text}
                  </p>
                )}

                <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-aq-rule pt-4">
                  <button
                    type="button"
                    onClick={() => void remove()}
                    disabled={busy}
                    className="cursor-pointer rounded-md border border-aq-high-border px-4 py-2 text-sm font-bold text-aq-high-title hover:bg-aq-high/40 disabled:opacity-60"
                  >
                    {draft.id == null ? 'Cancel' : 'Remove sponsor'}
                  </button>
                  <button
                    type="submit"
                    disabled={busy || (!dirty && !needsLinking && draft.id != null)}
                    className="cursor-pointer rounded-md bg-primary px-6 py-2 text-base font-bold text-white hover:bg-navy disabled:cursor-default disabled:opacity-50"
                  >
                    {busy ? 'Saving…' : draft.id == null ? 'Add sponsor' : 'Save changes'}
                  </button>
                </div>
              </form>
            </div>
          )}
        </div>
      )}
    </Modal>
  );

  return mobile ? <div className="fixed inset-0 z-1000">{content}</div> : content;
}
