import React from 'react';
import { CheckSquare, Square, Trash2, Check, X } from 'lucide-react';

interface BulkActionsProps {
  selectedTodos: number[];
  totalTodos: number;
  onSelectAll: () => void;
  onDeselectAll: () => void;
  onBulkComplete: () => void;
  onBulkIncomplete: () => void;
  onBulkDelete: () => void;
}

const BulkActions: React.FC<BulkActionsProps> = ({
  selectedTodos,
  totalTodos,
  onSelectAll,
  onDeselectAll,
  onBulkComplete,
  onBulkIncomplete,
  onBulkDelete
}) => {
  const selectedCount = selectedTodos.length;
  const allSelected = selectedCount === totalTodos && totalTodos > 0;

  if (totalTodos === 0) {
    return null;
  }

  return (
    <div className="bulk-actions">
      <div className="bulk-selection">
        <button
          onClick={allSelected ? onDeselectAll : onSelectAll}
          className="btn btn-secondary btn-sm"
          title={allSelected ? 'Deselect All' : 'Select All'}
        >
          {allSelected ? <Square size={16} /> : <CheckSquare size={16} />}
          {allSelected ? 'Deselect All' : 'Select All'}
        </button>
        
        {selectedCount > 0 && (
          <span className="bulk-actions-text">
            {selectedCount} of {totalTodos} selected
          </span>
        )}
      </div>

      {selectedCount > 0 && (
        <div className="bulk-operations">
          <button
            onClick={onBulkComplete}
            className="btn btn-success btn-sm"
            title="Mark selected as complete"
          >
            <Check size={16} />
            Complete ({selectedCount})
          </button>

          <button
            onClick={onBulkIncomplete}
            className="btn btn-secondary btn-sm"
            title="Mark selected as incomplete"
          >
            <X size={16} />
            Incomplete ({selectedCount})
          </button>

          <button
            onClick={onBulkDelete}
            className="btn btn-danger btn-sm"
            title="Delete selected todos"
          >
            <Trash2 size={16} />
            Delete ({selectedCount})
          </button>
        </div>
      )}
    </div>
  );
};

export default BulkActions;