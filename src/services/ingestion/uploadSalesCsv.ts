import { supabase } from '../../supabaseClient/client';
import Papa from 'papaparse';

// Helper to parse multiple date formats:
// 1. UK: "DD/MM/YYYY HH:mm"
// 2. ISO/SQL: "YYYY-MM-DD HH:mm:ss"
const parseDateTime = (dateStr: string) => {
  if (!dateStr) return null;
  try {
    const cleanStr = dateStr.trim();

    // Split Date and Time
    const parts = cleanStr.split(' ');
    const datePart = parts[0];
    const timePart = parts[1] || '00:00:00';

    let day, month, year;

    if (datePart.includes('/')) {
      // Assume DD/MM/YYYY
      const dParts = datePart.split('/');
      if (dParts.length !== 3) return null;
      day = parseInt(dParts[0], 10);
      month = parseInt(dParts[1], 10) - 1; // JS months are 0-indexed
      year = parseInt(dParts[2], 10);
    } else if (datePart.includes('-')) {
      // Assume YYYY-MM-DD
      const dParts = datePart.split('-');
      if (dParts.length !== 3) return null;
      year = parseInt(dParts[0], 10);
      month = parseInt(dParts[1], 10) - 1;
      day = parseInt(dParts[2], 10);
    } else {
      return null;
    }

    const timeParts = timePart.split(':');
    const hour = parseInt(timeParts[0] || '0', 10);
    const minute = parseInt(timeParts[1] || '0', 10);
    const second = parseInt(timeParts[2] || '0', 10);

    const dateObj = new Date(Date.UTC(year, month, day, hour, minute, second));

    if (isNaN(dateObj.getTime())) return null;

    return {
      isoTimestamp: dateObj.toISOString(),
      dateOnly: `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`, // YYYY-MM-DD
      dayOfWeek: [
        'SUNDAY',
        'MONDAY',
        'TUESDAY',
        'WEDNESDAY',
        'THURSDAY',
        'FRIDAY',
        'SATURDAY',
      ][dateObj.getUTCDay()],
    };
  } catch (e) {
    return null;
  }
};

const generateSalesId = () => {
  return 'SD_' + Math.random().toString(16).substring(2, 10).toUpperCase();
};

export interface MissingShowDefinition {
  event_name: string;
  show_time: string;
}

export interface IngestionResult {
  success: boolean;
  message: string;
  details?: {
    totalRows: number;
    inserted: number;
    skipped: number;
    errors: string[];
    sampleId?: string;
  };
  missingDefinitions?: MissingShowDefinition[];
}

export const uploadSalesCsv = async (file: File): Promise<IngestionResult> => {
  return new Promise((resolve, reject) => {
    Papa.parse(file, {
      header: true,
      skipEmptyLines: 'greedy',
      transformHeader: (header) => header.trim(), // Sanitize headers (remove spaces/BOM)
      complete: async (results) => {
        try {
          const rows = results.data as any[];
          const fields = results.meta.fields || [];

          // 1. Header Validation
          const requiredHeaders = [
            'Event Name',
            'Transaction Completed Date Time',
            'Sold Tickets',
            'Sold Gross Value',
          ];
          const missingHeaders = requiredHeaders.filter(
            (h) => !fields.includes(h)
          );

          if (missingHeaders.length > 0) {
            throw new Error(
              `Invalid CSV format. Missing columns: ${missingHeaders.join(', ')}`
            );
          }

          if (rows.length === 0) {
            throw new Error('The CSV file appears to be empty.');
          }

          const transformedData = [];
          const errors: string[] = [];
          let skippedCount = 0;

          // Set to track unique combinations in this CSV
          const csvShowConfigs = new Set<string>();

          // 2. Row Transformation & Validation
          for (let i = 0; i < rows.length; i++) {
            const row = rows[i];

            // Basic data check
            if (!row['Event Name']) {
              skippedCount++;
              continue;
            }

            // Date Validation
            const transDT = parseDateTime(
              row['Transaction Completed Date Time']
            );
            if (!transDT) {
              skippedCount++;
              if (errors.length < 5)
                errors.push(
                  `Row ${i + 2}: Invalid Transaction Date '${row['Transaction Completed Date Time']}'`
                );
              continue;
            }

            const perfDT = parseDateTime(row['Performance Date Time']);
            const transCompletedAt = parseDateTime(
              row['Transaction Completed At']
            );

            let show_time = 'Evening'; // Default
            const rawStartTime = row['Performance Start Time'];
            if (rawStartTime) {
              const hour = parseInt(rawStartTime.split(':')[0], 10);
              if (!isNaN(hour)) {
                if (hour >= 13 && hour <= 16) show_time = 'Matinee';
                else if (hour > 16 && hour < 24) show_time = 'Evening';
                else show_time = 'Morning';
              }
            }

            // Track config for gap analysis
            const eventName = row['Event Name'];
            if (eventName) {
              csvShowConfigs.add(`${eventName}|${show_time}`);
            }

            const sold_gross_value = parseFloat(row['Sold Gross Value'] || '0');
            const sold_tickets = parseInt(row['Sold Tickets'] || '0', 10);
            const comp_tickets = parseInt(row['Comp Tickets'] || '0', 10);
            const atp = sold_tickets > 0 ? sold_gross_value / sold_tickets : 0;
            const sales_id = generateSalesId();

            transformedData.push({
              transaction_completed_date_time: transDT.isoTimestamp,
              event_name: eventName,
              channel_name: row['Channel Name'] || null,
              price_band_name: row['Price Band Name'] || null,
              performance_date_time: perfDT?.isoTimestamp || null,
              performance_start_time: rawStartTime || null,
              transaction_completed_at: transCompletedAt?.isoTimestamp || null,
              sold_tickets,
              comp_tickets,
              sold_gross_value,
              sales_id,
              transaction_date: transDT.dateOnly,
              performance_date: perfDT?.dateOnly || null,
              show_time,
              atp,
              transaction_dow: transDT.dayOfWeek,
            });
          }

          if (transformedData.length === 0) {
            throw new Error(
              `No valid rows found. Checked ${rows.length} rows. Errors: ${errors.join('; ')}`
            );
          }

          // 3. Gap Analysis (Check if shows exist in registry)
          const missingDefinitions: MissingShowDefinition[] = [];
          try {
            const { data: existingShows } = await supabase
              .from('shows')
              .select('event_name, show_time');

            const registrySet = new Set(
              (existingShows || []).map((s) => `${s.event_name}|${s.show_time}`)
            );

            csvShowConfigs.forEach((configStr) => {
              if (!registrySet.has(configStr)) {
                const [evt, time] = configStr.split('|');
                missingDefinitions.push({ event_name: evt, show_time: time });
              }
            });
          } catch (gapErr) {
            console.warn('Gap analysis failed, skipping check.', gapErr);
          }

          // 4. Batch Insert with Verification
          const BATCH_SIZE = 100;
          let totalInserted = 0;
          const insertedIds: number[] = [];

          for (let i = 0; i < transformedData.length; i += BATCH_SIZE) {
            const batch = transformedData.slice(i, i + BATCH_SIZE);

            const { data, error } = await supabase
              .from('sales')
              .insert(batch)
              .select('id');

            if (error) {
              console.error('Supabase Insert Error:', error);
              throw new Error(`Database Insert Failed: ${error.message}`);
            }

            if (!data || data.length === 0) {
              throw new Error(
                'Database reported success but returned 0 inserted rows. Check permissions.'
              );
            }

            data.forEach((d) => insertedIds.push(d.id));
            totalInserted += data.length;
          }

          // 5. Final Integrity Check: Read-After-Write
          if (insertedIds.length > 0) {
            const checkId = insertedIds[0];
            const { data: checkData, error: checkError } = await supabase
              .from('sales')
              .select('id')
              .eq('id', checkId)
              .single();

            if (checkError || !checkData) {
              throw new Error(
                `Integrity Check Failed: Records were sent but could not be found immediately after. This usually means a Row Level Security (RLS) policy blocked the write.`
              );
            }
          }

          // 6. Log Import
          await supabase.from('import_logs').insert({
            file_name: file.name,
            row_count: totalInserted,
            status: 'SUCCESS',
          });

          // 7. Refresh Analytics - DEPRECATED (Views are now real-time)
          // The database uses Standard Views now, so no manual refresh RPC is required.
          // Data is live immediately upon insert.

          resolve({
            success: true,
            message: `Successfully ingested ${totalInserted} records. Analytics updated immediately.`,
            details: {
              totalRows: rows.length,
              inserted: totalInserted,
              skipped: skippedCount,
              errors: errors,
              sampleId:
                insertedIds.length > 0 ? String(insertedIds[0]) : undefined,
            },
            missingDefinitions,
          });
        } catch (err: any) {
          console.error('Ingestion Logic Error:', err);
          reject(err);
        }
      },
      error: (err) => {
        reject(new Error(`CSV Parsing Failed: ${err.message}`));
      },
    });
  });
};
