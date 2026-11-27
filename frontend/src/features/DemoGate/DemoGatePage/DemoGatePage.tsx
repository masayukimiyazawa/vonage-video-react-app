import type { ReactElement } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import Button from '@mui/material/Button';
import TextField from '@mui/material/TextField';
import { PageLayout } from '@ui';
import Card from '@ui/components/Card';
import Banner from '@components/Banner';

const LOGIN_PATH = '/demo-gate/login';
const DEFAULT_RETURN_TO = '/';

const DemoGatePage = (): ReactElement => {
  const { t } = useTranslation();
  const [searchParams] = useSearchParams();
  const returnTo = searchParams.get('returnTo') ?? DEFAULT_RETURN_TO;
  const hasInvalidCredentials = searchParams.get('error') === 'invalid';

  return (
    <PageLayout>
      <PageLayout.Banner>
        <Banner />
      </PageLayout.Banner>
      <PageLayout.Right>
        <Card component="form" method="post" action={LOGIN_PATH} className="gap-4 lg:max-w-125">
          <h6 className="font-vera-plain text-vera-heading-4 text-vera-text-secondary">
            {t('demoGate.title')}
          </h6>

          {hasInvalidCredentials && (
            <p role="alert" className="text-vera-body-base text-vera-error">
              {t('demoGate.error.invalidCredentials')}
            </p>
          )}

          <TextField
            id="demo-gate-user-name"
            name="userName"
            label={t('demoGate.userName')}
            autoComplete="username"
            required
            fullWidth
            size="small"
            slotProps={{ htmlInput: { maxLength: 200 } }}
          />
          <TextField
            id="demo-gate-password"
            name="password"
            label={t('demoGate.password')}
            type="password"
            autoComplete="current-password"
            required
            fullWidth
            size="small"
            slotProps={{ htmlInput: { maxLength: 200 } }}
          />

          <input type="hidden" name="returnTo" value={returnTo} />

          <Button type="submit" variant="contained">
            {t('demoGate.signIn')}
          </Button>
        </Card>
      </PageLayout.Right>
    </PageLayout>
  );
};

export default DemoGatePage;
