import { Suspense } from 'react';
import BrowsePage from '../../views/BrowsePage';
import { PageLoader } from '../../components/ui/Spinner';

export default function BrowseRoute() {
  return (
    <Suspense fallback={<PageLoader />}>
      <BrowsePage />
    </Suspense>
  );
}
