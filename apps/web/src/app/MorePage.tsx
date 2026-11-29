import { GroupedList, ListRow } from '../ui/GroupedList';
import { PageHeader } from '../ui/PageHeader';
import { Section } from '../ui/Section';
import { messages } from './messages';
import { useModules } from './modules';
import { moreGroups, primaryTargets } from './nav';

/**
 * «Mehr» (ADR-0036): every area that is not one of the five targets, in its group, on every
 * device. Built from the navigation, so a new area or a switched function (ADR-0015) shows here
 * at once; empty groups drop out. Each area is two taps away: «Mehr», then its row. The settings
 * of the business live behind the gear, not here.
 */
export function MorePage() {
  const modules = useModules();
  const groups = moreGroups(modules, primaryTargets(modules));

  return (
    <div className="space-y-8">
      <PageHeader title={messages.nav.more} />
      <div className="grid items-start gap-6 md:grid-cols-2 lg:grid-cols-3">
        {groups.map((group) => (
          <Section key={group.id} title={group.label} titleStyle="group">
            <GroupedList>
              {group.items.map((item) => (
                <ListRow key={item.to} title={item.label} icon={item.icon} to={item.to} />
              ))}
            </GroupedList>
          </Section>
        ))}
      </div>
    </div>
  );
}
