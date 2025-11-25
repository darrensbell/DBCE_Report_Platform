import React from 'react';
import EventSalesChart from './EventSalesChart';
import CumulativePacingChart from './CumulativePacingChart';
import { EventDetailData } from '../../../types';

interface Props {
  data: EventDetailData;
}

const EventCharts: React.FC<Props> = ({ data }) => {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8 break-inside-avoid">
      <div className="lg:col-span-1">
        <EventSalesChart data={data.salesHistory} />
      </div>
      <div className="lg:col-span-1">
        <CumulativePacingChart data={data.cumulative} />
      </div>
    </div>
  );
};

export default EventCharts;
