import { Button } from '@omnigraph/component';
import { SettingRow } from '@omnigraph/component/setting-components';
import { getUpgradeQuestionnaireLink } from '@omnigraph/core/components/hooks/affine/use-subscription-notify';
import {
  AuthService,
  WorkspaceSubscriptionService,
} from '@omnigraph/core/modules/cloud';
import { SubscriptionPlan, SubscriptionRecurring } from '@omnigraph/graphql';
import { useI18n } from '@omnigraph/i18n';
import { useLiveData, useService } from '@omnigraph/infra';

import * as styles from './styles.css';

export const TypeformLink = () => {
  const t = useI18n();
  const workspaceSubscriptionService = useService(WorkspaceSubscriptionService);
  const authService = useService(AuthService);

  const workspaceSubscription = useLiveData(
    workspaceSubscriptionService.subscription.subscription$
  );
  const account = useLiveData(authService.session.account$);

  if (!account) return null;

  const link = getUpgradeQuestionnaireLink({
    name: account.info?.name,
    id: account.id,
    email: account.email,
    recurring: workspaceSubscription?.recurring ?? SubscriptionRecurring.Yearly,
    plan: SubscriptionPlan.Team,
  });

  return (
    <SettingRow
      className={styles.paymentMethod}
      name={t['com.affine.payment.billing-type-form.title']()}
      desc={t['com.affine.payment.billing-type-form.description']()}
    >
      <a target="_blank" href={link} rel="noreferrer">
        <Button>{t['com.affine.payment.billing-type-form.go']()}</Button>
      </a>
    </SettingRow>
  );
};
