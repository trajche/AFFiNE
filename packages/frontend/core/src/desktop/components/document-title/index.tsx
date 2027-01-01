import { NotificationCountService } from '@affine/core/modules/notification';
import { WorkbenchService } from '@affine/core/modules/workbench';
import { getBrandName } from '@affine/i18n';
import { useLiveData, useService } from '@toeverything/infra';
import { useEffect } from 'react';

export const DocumentTitle = () => {
  const notificationCountService = useService(NotificationCountService);
  const notificationCount = useLiveData(notificationCountService.count$);
  const workbenchService = useService(WorkbenchService);
  const workbenchView = useLiveData(workbenchService.workbench.activeView$);
  const viewTitle = useLiveData(workbenchView.title$);

  useEffect(() => {
    const brandName = getBrandName();
    const prefix = notificationCount > 0 ? `(${notificationCount}) ` : '';
    document.title =
      prefix + (viewTitle ? `${viewTitle} · ${brandName}` : brandName);

    return () => {
      document.title = brandName;
    };
  }, [notificationCount, viewTitle]);

  return null;
};
