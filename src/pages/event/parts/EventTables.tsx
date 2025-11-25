import React from 'react';
import RecentTransactionsTable from '../../dashboard/parts/RecentTransactionsTable';
import LastWeekPerformanceTable from '../../dashboard/parts/LastWeekPerformanceTable';
import { EventDetailData } from '../../../types';

interface Props {
  data: EventDetailData;
}

const EventTables: React.FC<Props> = ({ data }) => {
  return (
    <>
      <div className="mb-8 break-inside-avoid">
        <LastWeekPerformanceTable
          data={data.salesHistory}
          title="Recent Performance (Last 7 Active Days)"
        />
      </div>
      <div className="grid grid-cols-1 gap-6 break-inside-avoid">
        <RecentTransactionsTable data={data.recentTransactions} />
      </div>
    </>
  );
};

export default EventTables;
