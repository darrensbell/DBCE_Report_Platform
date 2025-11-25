
import { supabase } from '../../supabaseClient/client';
import { ShowDefinition } from '../../types';

export const saveShow = async (show: Partial<ShowDefinition>) => {
  // Prepare payload
  const payload: any = {
    event_name: show.event_name,
    show_time: show.show_time,
    venue_name: show.venue_name,
    venue_total_capacity: show.venue_total_capacity,
    ticket_qty_available: show.ticket_qty_available,
    revenue_target: show.revenue_target,
    ticket_target: show.ticket_target,
    is_favorite: show.is_favorite
  };

  // DECISION: UPDATE or INSERT?
  // If we have a valid show_id, we MUST try to UPDATE first.
  // Upsert can sometimes fail with RLS if permissions are split, or if it attempts insert on conflict failure.
  
  if (show.show_id && show.show_id.trim() !== '') {
    // --- UPDATE PATH ---
    const { data, error } = await supabase
      .from('shows')
      .update(payload)
      .eq('show_id', show.show_id)
      .select()
      .single();

    if (error) throw error;
    return data;
  } else {
    // --- INSERT PATH ---
    // Let Postgres generate the UUID
    const { data, error } = await supabase
      .from('shows')
      .insert(payload)
      .select()
      .single();

    if (error) throw error;
    return data;
  }
};

export const deleteShow = async (showId: string) => {
  const { error } = await supabase
    .from('shows')
    .delete()
    .eq('show_id', showId);

  if (error) throw error;
};
