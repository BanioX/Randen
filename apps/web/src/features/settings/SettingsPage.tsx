import {
  Building2,
  DatabaseBackup,
  FlaskConical,
  Info,
  Keyboard,
  SlidersHorizontal,
  SunMoon,
  UsersRound,
} from 'lucide-react';
import { businessKindLabel } from '@randen/core';
import { useBusiness, useQuery } from '../../app/hooks';
import { useShortcutsHelp } from '../../app/Shortcuts';
import { needsSetup, useModule } from '../../app/modules';
import { paths } from '../../app/paths';
import { useDetailed, writeDetailed } from '../../app/view';
import { GroupedList, ListRow } from '../../ui/GroupedList';
import { PageHeader } from '../../ui/PageHeader';
import { Section } from '../../ui/Section';
import { Switch } from '../../ui/Switch';
import { messages } from '../../app/messages';
import { settingsMessages } from './messages';

const t = settingsMessages.settings;

/**
 * «Einstellungen» behind the gear at the top right (ADR-0036): who works now, the business with
 * its functions and team, the data, and the view of this device. «Mehr» stays pure navigation.
 * The team (a function of its own) shows only while the business uses it.
 */
export function SettingsPage() {
  const business = useBusiness();
  const teamOn = useModule('team');
  const staff = useQuery('staff.list', {}, { enabled: teamOn });
  const acting = staff?.staff.find((row) => row.acting);
  const detailed = useDetailed();
  const shortcuts = useShortcutsHelp();

  return (
    <div className="max-w-2xl space-y-8">
      <PageHeader title={t.title} />
      {teamOn && acting !== undefined ? (
        <GroupedList>
          <ListRow
            title={t.actingAs(acting.name)}
            subtitle={t.actingAsDetail}
            icon={UsersRound}
            to={paths.team()}
          />
        </GroupedList>
      ) : null}

      <Section title={t.sectionBusiness} titleStyle="group">
        <GroupedList>
          <ListRow
            title={t.business}
            subtitle={businessKindLabel(business.kind)}
            icon={Building2}
            to={paths.business()}
          />
          <ListRow
            title={t.features}
            subtitle={needsSetup(business) ? t.featuresSetup : businessKindLabel(business.kind)}
            icon={SlidersHorizontal}
            to={paths.features()}
          />
          {teamOn ? (
            <ListRow
              title={t.team}
              subtitle={t.teamCount(staff?.staff.filter((row) => row.active).length ?? 0)}
              icon={UsersRound}
              to={paths.team()}
            />
          ) : null}
        </GroupedList>
      </Section>

      <Section title={t.sectionData} titleStyle="group">
        <GroupedList>
          <ListRow title={t.data} subtitle={t.dataDetail} icon={DatabaseBackup} to={paths.data()} />
          <ListRow title={t.demo} subtitle={t.demoDetail} icon={FlaskConical} to={paths.demo()} />
        </GroupedList>
      </Section>

      <Section title={t.sectionDevice} titleStyle="group">
        <GroupedList>
          <li className="relative px-4 py-2">
            <Switch
              label={t.detailed}
              description={t.detailedHint}
              checked={detailed}
              onChange={writeDetailed}
            />
          </li>
          {/* No switch: the app follows the device in light and dark (regeln C11, TD-64). */}
          <ListRow title={t.appearance} subtitle={t.appearanceDetail} icon={SunMoon} />
          {/* Only where there is a keyboard to press: not on a phone or a tablet without one. */}
          {shortcuts.available ? (
            <ListRow
              title={messages.shortcuts.title}
              subtitle={messages.shortcuts.rowDetail}
              icon={Keyboard}
              onClick={shortcuts.open}
            />
          ) : null}
        </GroupedList>
      </Section>

      <GroupedList>
        <ListRow title={t.about} subtitle={t.aboutDetail} icon={Info} to={paths.about()} />
      </GroupedList>
    </div>
  );
}
