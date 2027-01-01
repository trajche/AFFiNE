import { Button } from '@affine/admin/components/ui/button';
import { useCallback, useRef } from 'react';

// keep in sync with the `branding` config of the server
const MAX_IMAGE_BYTES = 512 * 1024;
const ACCEPTED_TYPES = [
  'image/png',
  'image/jpeg',
  'image/webp',
  'image/svg+xml',
  'image/x-icon',
  'image/vnd.microsoft.icon',
];

/** Stores the picked image as a data url. */
export function ImageInput({
  defaultValue,
  onChange,
  onValidationChange,
}: {
  defaultValue: any;
  onChange: (value?: any) => void;
  onValidationChange?: (error?: string) => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const value = typeof defaultValue === 'string' ? defaultValue : '';

  const onPick = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      // allow picking the same file again
      e.target.value = '';
      if (!file) {
        return;
      }
      if (!ACCEPTED_TYPES.includes(file.type)) {
        onValidationChange?.('Use a PNG, JPEG, WebP, SVG or ICO image');
        return;
      }
      if (file.size > MAX_IMAGE_BYTES) {
        onValidationChange?.('Image must be 512 KB or smaller');
        return;
      }
      const reader = new FileReader();
      reader.onload = () => {
        onValidationChange?.(undefined);
        onChange(reader.result);
      };
      reader.onerror = () => onValidationChange?.('Could not read the file');
      reader.readAsDataURL(file);
    },
    [onChange, onValidationChange]
  );

  return (
    <div className="flex items-center gap-3">
      {value ? (
        <img
          src={value}
          alt=""
          className="h-16 w-16 rounded-lg border border-border object-contain"
        />
      ) : null}
      <input
        ref={inputRef}
        type="file"
        accept={ACCEPTED_TYPES.join(',')}
        className="hidden"
        onChange={onPick}
      />
      <Button
        type="button"
        variant="outline"
        onClick={() => inputRef.current?.click()}
      >
        {value ? 'Replace image' : 'Choose image'}
      </Button>
      {value ? (
        <Button
          type="button"
          variant="ghost"
          onClick={() => {
            onValidationChange?.(undefined);
            onChange('');
          }}
        >
          Remove
        </Button>
      ) : null}
    </div>
  );
}
