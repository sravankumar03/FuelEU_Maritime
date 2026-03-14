import { TabsLayout } from '../layout/TabsLayout';
import { RoutesTable } from '../components/RoutesTable';
import { CompareTable } from '../components/CompareTable';
import { BankingPanel } from '../components/BankingPanel';
import { PoolingPanel } from '../components/PoolingPanel';
import { useRoutes } from '../hooks/useRoutes';
import { useComparison } from '../hooks/useComparison';

export function Dashboard() {
  const routesState = useRoutes();
  const comparisonState = useComparison();

  return (
    <TabsLayout>
      {(activeTab) => {
        switch (activeTab) {
          case 'routes':
            return (
              <RoutesTable
                routes={routesState.routes}
                loading={routesState.loading}
                error={routesState.error}
                onSetBaseline={routesState.setBaseline}
                onFilterChange={routesState.setFilters}
              />
            );
          case 'compare':
            return (
              <CompareTable
                comparison={comparisonState.comparison}
                loading={comparisonState.loading}
                error={comparisonState.error}
                onRefresh={() => {
                  comparisonState.refetch();
                  routesState.refetch();
                }}
              />
            );
          case 'banking':
            return <BankingPanel />;
          case 'pooling':
            return <PoolingPanel />;
          default:
            return null;
        }
      }}
    </TabsLayout>
  );
}
