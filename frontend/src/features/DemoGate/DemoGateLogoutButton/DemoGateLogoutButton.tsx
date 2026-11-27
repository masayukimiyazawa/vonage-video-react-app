import type { ComponentProps, ReactElement } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import Button from '@mui/material/Button';
import { twMerge } from 'tailwind-merge';
import VividIcon from '@ui/components/VividIcon';
import signOutFromDemoGate from '../helpers/signOutFromDemoGate';

const GATE_PATH = '/demo-gate';

type DemoGateLogoutButtonProps = ComponentProps<typeof Button>;

const DemoGateLogoutButton = ({ className, ...props }: DemoGateLogoutButtonProps): ReactElement => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const label = t('banner.logout');

  const handleLogout = () => {
    void signOutFromDemoGate().finally(() => navigate(GATE_PATH));
  };

  return (
    <Button
      variant="text"
      onClick={handleLogout}
      aria-label={label}
      data-testid="demo-gate-logout"
      startIcon={<VividIcon name="exit-line" customSize={-5} />}
      className={twMerge('normal-case! text-vera-text-secondary! text-vera-body-base', className)}
      {...props}
    >
      {label}
    </Button>
  );
};

export default DemoGateLogoutButton;
