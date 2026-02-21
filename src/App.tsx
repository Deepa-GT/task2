/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { DataTable, DataTableStateEvent } from 'primereact/datatable';
import { Column } from 'primereact/column';
import { OverlayPanel } from 'primereact/overlaypanel';
import { Button } from 'primereact/button';
import { InputNumber } from 'primereact/inputnumber';
import { ChevronDown } from 'lucide-react';
import { Artwork, ApiResponse } from './types';

export default function App() {
  const [artworks, setArtworks] = useState<Artwork[]>([]);
  const [totalRecords, setTotalRecords] = useState(0);
  const [loading, setLoading] = useState(false);
  const [lazyState, setLazyState] = useState<DataTableStateEvent>({
    first: 0,
    rows: 12,
    page: 0,
    sortField: undefined,
    sortOrder: undefined,
    multiSortMeta: undefined,
    filters: {},
  });

  // Persistent selection: Store selected row IDs
  const [selectedRowIds, setSelectedRowIds] = useState<Set<number>>(new Set());
  
  // Custom selection logic: Number of rows to select automatically
  const [customSelectCount, setCustomSelectCount] = useState<number | null>(null);
  const op = useRef<OverlayPanel>(null);

  const fetchArtworks = async (page: number) => {
    setLoading(true);
    try {
      const response = await fetch(`https://api.artic.edu/api/v1/artworks?page=${page + 1}&limit=${lazyState.rows}`);
      const data: ApiResponse = await response.json();
      setArtworks(data.data);
      setTotalRecords(data.pagination.total);

      // Handle custom selection strategy:
      // If we have a pending custom selection count, we select rows from this newly loaded page
      if (customSelectCount !== null && customSelectCount > 0) {
        const newSelection = new Set(selectedRowIds);
        let remaining = customSelectCount;
        
        // We select rows from the current page that are NOT already selected
        for (const artwork of data.data) {
          if (remaining <= 0) break;
          if (!newSelection.has(artwork.id)) {
            newSelection.add(artwork.id);
            remaining--;
          }
        }
        
        setSelectedRowIds(newSelection);
        setCustomSelectCount(remaining > 0 ? remaining : null);
      }
    } catch (error) {
      console.error('Error fetching artworks:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchArtworks(lazyState.page || 0);
  }, [lazyState]);

  const onPage = (event: DataTableStateEvent) => {
    setLazyState(event);
  };

  const onSelectionChange = (e: { value: Artwork[] }) => {
    const currentPageIds = new Set(artworks.map(a => a.id));
    const newSelection = new Set(selectedRowIds);

    // 1. Remove all items from current page from the persistent selection
    currentPageIds.forEach(id => newSelection.delete(id));

    // 2. Add the items that are currently selected in the UI
    e.value.forEach(item => {
      newSelection.add(item.id);
    });

    setSelectedRowIds(newSelection);
  };

  const handleCustomSelect = () => {
    if (customSelectCount === null || customSelectCount <= 0) return;

    const newSelection = new Set(selectedRowIds);
    let remaining = customSelectCount;

    // Select from current page first
    for (const artwork of artworks) {
      if (remaining <= 0) break;
      if (!newSelection.has(artwork.id)) {
        newSelection.add(artwork.id);
        remaining--;
      }
    }

    setSelectedRowIds(newSelection);
    setCustomSelectCount(remaining > 0 ? remaining : null);
    op.current?.hide();
  };

  const clearSelection = () => {
    setSelectedRowIds(new Set());
    setCustomSelectCount(null);
  };

  // Convert our Set back to Array for PrimeReact DataTable selection prop
  const currentSelection = artworks.filter(a => selectedRowIds.has(a.id));

  return (
    <div className="min-h-screen p-4 md:p-8 bg-slate-50">
      <div className="max-w-7xl mx-auto">
        <header className="mb-8 flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <h1 className="text-4xl font-bold tracking-tight text-slate-900 mb-2">Art Institute Gallery</h1>
            <p className="text-slate-500 max-w-2xl">
              Explore the vast collection of the Art Institute of Chicago. 
              Select artworks to curate your own virtual exhibition.
            </p>
          </div>
          <div className="flex items-center gap-3">
            <div className="px-3 py-1.5 bg-white border border-slate-200 rounded-lg shadow-sm text-sm font-semibold text-slate-700">
              {selectedRowIds.size} Selected
            </div>
            {selectedRowIds.size > 0 && (
              <button 
                onClick={clearSelection}
                className="text-sm font-medium text-red-600 hover:text-red-700 transition-colors"
              >
                Clear All
              </button>
            )}
          </div>
        </header>

        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
          <DataTable
            value={artworks}
            lazy
            paginator
            first={lazyState.first}
            rows={lazyState.rows}
            totalRecords={totalRecords}
            onPage={onPage}
            loading={loading}
            selection={currentSelection}
            onSelectionChange={onSelectionChange}
            selectionMode="multiple"
            dataKey="id"
            tableStyle={{ minWidth: '60rem' }}
            className="p-datatable-sm"
            paginatorTemplate="FirstPageLink PrevPageLink PageLinks NextPageLink LastPageLink CurrentPageReport RowsPerPageDropdown"
            currentPageReportTemplate="Showing {first} to {last} of {totalRecords} artworks"
          >
            <Column 
              selectionMode="multiple" 
              headerStyle={{ width: '3rem' }}
              header={
                <div className="flex items-center justify-center">
                  <button 
                    onClick={(e) => op.current?.toggle(e)}
                    className="flex items-center justify-center w-6 h-6 hover:bg-slate-100 rounded transition-colors"
                    title="Custom Selection"
                  >
                    <ChevronDown size={16} className="text-slate-500" />
                  </button>
                </div>
              }
            />
            <Column field="title" header="Title" sortable style={{ width: '25%' }} />
            <Column field="place_of_origin" header="Origin" style={{ width: '15%' }} />
            <Column field="artist_display" header="Artist" style={{ width: '25%' }} />
            <Column field="inscriptions" header="Inscriptions" style={{ width: '15%' }} />
            <Column field="date_start" header="Start Date" style={{ width: '10%' }} />
            <Column field="date_end" header="End Date" style={{ width: '10%' }} />
          </DataTable>
        </div>

        <OverlayPanel ref={op} className="shadow-xl border border-slate-200 rounded-xl p-2">
          <div className="flex flex-col gap-3 p-2 min-w-[200px]">
            <label className="text-sm font-semibold text-slate-700">Select Rows</label>
            <InputNumber 
              value={customSelectCount} 
              onValueChange={(e) => setCustomSelectCount(e.value)} 
              placeholder="Enter number..."
              min={0}
              className="w-full"
              inputClassName="p-2 border border-slate-200 rounded-md"
            />
            <Button 
              label="Apply" 
              onClick={handleCustomSelect}
              className="bg-indigo-600 hover:bg-indigo-700 text-white font-medium py-2 rounded-md transition-colors"
            />
          </div>
        </OverlayPanel>
      </div>
    </div>
  );
}
