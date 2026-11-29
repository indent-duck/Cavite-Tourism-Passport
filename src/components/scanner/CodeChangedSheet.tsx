import type { StampTarget } from '@/data/types';
import { ResultInfoRow, ResultNote, ResultPanel, ResultSheet } from './ResultSheet';

/**
 * Code Changed Sheet
 *
 * A site's QR code from its station screen that has since changed (the
 * screen shows a new one every 2 minutes), e.g. a photo or screenshot of the
 * screen, or a scan that took too long:
 * - QR icon with a refresh badge
 * - "Code Changed" title
 * - The site (when known), and why the code changes
 * - "Scan again" (keeps the scanner open) and "Close scanner" buttons
 */

export interface CodeChangedSheetProps {
  visible: boolean;
  /** Tapping outside the modal or pressing back */
  onDismiss: () => void;
  /** The site the code belongs to, if known */
  target?: StampTarget;
  onScanAgain: () => void;
  onClose: () => void;
}

export function CodeChangedSheet({
  visible,
  onDismiss,
  target,
  onScanAgain,
  onClose,
}: CodeChangedSheetProps) {
  return (
    <ResultSheet
      visible={visible}
      onDismiss={onDismiss}
      tone="warning"
      icon="qr-code-outline"
      badge="refresh"
      title="Code Changed"
      message="This code changed. Scan the screen again."
      primaryAction={{ title: 'Scan again', onPress: onScanAgain, testID: 'code-changed-scan-again' }}
      secondaryAction={{ title: 'Close scanner', onPress: onClose, testID: 'code-changed-close' }}
    >
      {target && (
        <ResultPanel>
          <ResultInfoRow
            icon="business"
            label="SITE"
            value={target.name}
            detail={target.municipality || undefined}
          />
        </ResultPanel>
      )}

      <ResultNote icon="information-circle-outline">
        The QR code on a partner site&apos;s screen changes every 2 minutes, so photos and
        screenshots of it stop working.
      </ResultNote>
    </ResultSheet>
  );
}
