import { useState } from 'react';
import { useQueryResult } from '../../app/hooks';
import { paths } from '../../app/paths';
import { ButtonLink } from '../../ui/Button';
import { Notice } from '../../ui/Notice';
import { readLastBackup } from '../settings/last-backup';
import { cockpitMessages } from './messages';

const t = cockpitMessages.backup;

/**
 * One calm line while a business with data of its own has never been backed up (SE-12). The
 * demo business does not count: it can be loaded again at any time. The reminder after
 * fourteen days is part of «Daten und Sicherung»; this one only asks for the first file.
 */
export function BackupReminder() {
  const demo = useQueryResult('demo.status', {});
  const [never] = useState(() => readLastBackup() === null);
  if (!never || demo.data === undefined || demo.data.demo || demo.data.empty) {
    return null;
  }
  return (
    <Notice
      variant="row"
      tone="soon"
      title={t.title}
      action={
        <ButtonLink to={paths.data()} size="sm" variant="secondary">
          {t.action}
        </ButtonLink>
      }
    >
      {t.text}
    </Notice>
  );
}
