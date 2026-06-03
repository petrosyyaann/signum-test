import { AppProviders } from '@app/providers';
import { HomeConfiguratorPage } from '@pages/home-configurator/ui/HomeConfiguratorPage';

export function App() {
  return (
    <AppProviders>
      <HomeConfiguratorPage />
    </AppProviders>
  );
}
