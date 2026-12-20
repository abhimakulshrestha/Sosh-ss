'use client';
import { useRef, useState } from 'react';
import { Select } from '@base-ui/react/select';
import { Check, ChevronDown } from 'lucide-react';
type Option = { value: string; label: string };
export function MenuSelect({ label, name, value, defaultValue, options, onChange }: {
  label: string; name?: string; value?: string; defaultValue?: string;
  options: Option[]; onChange?: (value: string) => void;
}) {
  const trigger = useRef<HTMLButtonElement>(null);
  const [portalContainer, setPortalContainer] = useState<HTMLElement | null>(null);
  // Native modal dialogs make body-level portals inert and hide them behind the backdrop.
  return <Select.Root name={name} value={value} defaultValue={defaultValue || options[0]?.value} items={options} onOpenChange={open => { if (open) setPortalContainer(trigger.current?.closest('dialog') ?? null); }} onValueChange={next => { if (next !== null) onChange?.(next); }}>
    <Select.Trigger ref={trigger} className="menu-select-trigger" aria-label={label}><Select.Value /><Select.Icon><ChevronDown size={15} /></Select.Icon></Select.Trigger>
    <Select.Portal container={portalContainer}><Select.Positioner sideOffset={6} className="select-positioner" alignItemWithTrigger={false}><Select.Popup className="select-popup"><Select.List>{options.map(option => <Select.Item key={option.value} value={option.value} className="select-item"><Select.ItemText>{option.label}</Select.ItemText><Select.ItemIndicator><Check size={15} /></Select.ItemIndicator></Select.Item>)}</Select.List></Select.Popup></Select.Positioner></Select.Portal>
  </Select.Root>;
}
